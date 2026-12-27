import { buzz, exitApp, initNative, isNative, setHaptics } from '../platform/native';
import { NativeAds } from '../platform/ads';
import { PlayStore } from '../platform/store';
import { PRODUCT_IDS } from '../meta/shop';
import { pgsAvailable, pgsFlush, pgsLoad, pgsQueueSave, pgsSignIn, pgsStatus } from '../platform/playGames';
import { setLang, t } from '../i18n';
import { ENGINE_CONFIG, type UrlOptions } from './config';
import { OrientationLock } from './OrientationLock';
import { GameLoop } from '../core/GameLoop';
import { hashString } from '../core/hash';
import { applyUpgrade, buildSnapshot } from '../combat/upgrades/applyUpgrade';
import { buildCandidates } from '../combat/upgrades/upgradePool';
import { MISSION_1, missionCode, type MissionDef } from '../data/missions';
import { mapOf } from '../game/campaign';
import { missionRunConfig, Run } from '../game/Run';
import { buildRunReport, type RunReport } from '../game/rewards';
import { dungeonMission } from '../meta/dungeons';
import { applyRun, countAd, dungeonKeysLeft, grant, grantProduct, playerModifiers, refreshProfile, runRewards, type RunContext, type RunRewards } from '../meta/profile';
import { SaveRepository } from '../persistence/SaveRepository';
import type { MoveIntent } from '../game/types';
import { worldToChunk } from '../game/world/ChunkManager';
import { TouchJoystick } from '../input/TouchJoystick';
import { CanvasRenderer } from '../rendering/CanvasRenderer';
import { Viewport } from '../rendering/Viewport';
import { SimulatedAds, type AdService } from '../ui/AdPlayer';
import { Banner } from '../ui/Banner';
import { DamageFlash } from '../ui/DamageFlash';
import { DebugOverlay } from '../ui/DebugOverlay';
import { Hub, type StartRequest } from '../ui/hub/Hub';
import { Hud } from '../ui/Hud';
import { ico } from '../ui/icons';
import { LevelUpScreen } from '../ui/LevelUpScreen';
import { MoveHint } from '../ui/MoveHint';
import { PauseScreen } from '../ui/PauseScreen';
import { ResultsScreen, type ResultsInfo } from '../ui/ResultsScreen';
import { RouletteScreen } from '../ui/RouletteScreen';
import { heroLook } from '../meta/heroLook';
import { activePet } from '../meta/pets';
import { AudioService } from '../audio/AudioService';
import { measureEnd } from '../platform/measure';

/** What the last finished run paid, kept so the ×2 video can add it again. */
interface Payout {
  report: RunReport;
  rewards: RunRewards;
  doubled: boolean;
}

/**
 * Application shell: wires the viewport, input, simulation (Run), renderer,
 * the hub and in-run UI, and owns the loop. Gameplay logic lives in
 * src/game and src/combat; meta progression in src/meta.
 */
/** Seconds of play before the start wheel opens. */
const ROULETTE_DELAY = 3;

export class GameApp {
  private readonly viewport: Viewport;
  private readonly loop: GameLoop;
  private readonly joystick: TouchJoystick;
  private readonly renderer: CanvasRenderer;
  private readonly debug: DebugOverlay;
  private readonly hud: Hud;
  private readonly results: ResultsScreen;
  private readonly pauseScreen: PauseScreen;
  private readonly levelUp: LevelUpScreen;
  private readonly roulette: RouletteScreen;
  readonly audio: AudioService;
  /** True until the start wheel has opened for the current run. */
  private rouletteDue = false;
  private readonly damageFlash: DamageFlash;
  private readonly banner: Banner;
  private readonly hub: Hub;
  private readonly ads: AdService;
  private adShowing = false;
  private readonly save = new SaveRepository();
  private request: StartRequest = { kind: 'mission', mission: MISSION_1, challenge: false };
  private payout: Payout | null = null;
  private hint: MoveHint | null = null;
  private readonly uiRoot: HTMLElement;
  private readonly lock: OrientationLock;
  private run: Run;
  private runCount = 0;
  private readonly intent: MoveIntent = { x: 0, y: 0 };
  private viewRevision = -1;
  private resultsShown = false;

  // Debug metrics
  private fps = 60;
  private updateMs = 0;
  private renderMs = 0;
  private debugTimer = 0;

  constructor(
    canvas: HTMLCanvasElement,
    surface: HTMLElement,
    uiRoot: HTMLElement,
    private readonly options: UrlOptions,
  ) {
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas 2D is not supported on this device.');

    this.viewport = new Viewport(canvas, {
      maxDevicePixelRatio: ENGINE_CONFIG.maxDevicePixelRatio,
      ...ENGINE_CONFIG.view,
    });
    // Portrait lock: counter-rotates the game root when the phone turns.
    this.lock = new OrientationLock(surface, () => this.viewport.resize());

    this.renderer = new CanvasRenderer(ctx, this.viewport);
    this.uiRoot = uiRoot;
    setLang(this.save.data.settings.lang);
    this.audio = new AudioService(this.save.data.settings);
    setHaptics(this.save.data.settings.haptics);
    const watched = (): void => this.save.update((d) => countAd(d));
    if (isNative()) {
      const ads = new NativeAds({
        watched,
        showing: (on) => {
          this.adShowing = on;
          this.audio.setMuted(on);
        },
        unavailable: () => this.hub.toast(`${ico('video')} ${ico('close')}`, 'bad'),
      });
      this.ads = ads;
      void ads.init();
    } else {
      this.ads = new SimulatedAds(uiRoot, watched);
    }

    this.damageFlash = new DamageFlash(uiRoot);
    this.banner = new Banner(uiRoot);
    this.hud = new Hud(
      uiRoot,
      () => this.pause(),
      () => this.debug.toggleUnlocked(),
    );
    this.levelUp = new LevelUpScreen(uiRoot);
    this.roulette = new RouletteScreen(uiRoot, this.ads);
    this.pauseScreen = new PauseScreen(
      uiRoot,
      () => this.resume(),
      () => this.restart(true),
      () => this.showHub(),
      {
        get: () => this.save.data.settings,
        toggle: (key) => {
          this.save.update((d) => (d.settings[key] = !d.settings[key]));
          this.audio.apply(this.save.data.settings);
        },
      },
    );
    this.run = this.createRun();
    this.run.paused = true;
    this.joystick = new TouchJoystick(surface, undefined, () => this.hint?.dismiss(), () => this.lock.rotationRad);
    this.debug = new DebugOverlay(
      uiRoot,
      options.debug,
      () => {
        this.run.setStress(!this.run.isStress);
        return this.run.isStress;
      },
      () => this.run.debugSkip(30),
      () => this.run.debugEvolve(),
      () => this.run.debugAddWeapon(),
    );
    this.results = new ResultsScreen(
      uiRoot,
      () => this.showHub(),
      () => this.doublePayout(),
    );
    const store = new PlayStore(PRODUCT_IDS, (p) => {
      for (const id of p.products) {
        let res = null as ReturnType<typeof grantProduct>;
        this.save.update((d) => (res = grantProduct(d, id, p.quantity, this.hub.rng)));
        const paid = res as ReturnType<typeof grantProduct>;
        if (!paid || !this.hub.isOpen) continue;
        this.hub.refresh();
        this.hub.showRewards(paid.bundle, paid.grant);
      }
    });
    this.hub = new Hub(uiRoot, this.save, this.ads, store, {
      onStart: (req) => this.startRun(req),
      onSecretTap: () => this.debug.toggleUnlocked(),
      isDebug: () => this.debug.isUnlocked,
      onAudio: () => {
        this.audio.apply(this.save.data.settings);
        setHaptics(this.save.data.settings.haptics);
      },
      signIn: () => this.signIn(),
    });
    const notice = this.refreshProfile();
    this.hub.show('battle');
    this.audio.music('lobby');
    // A soft click on every button in menus and overlays.
    uiRoot.addEventListener('pointerdown', (e) => {
      if ((e.target as Element | null)?.closest('button:not(:disabled), [role="button"]')) this.audio.sfx('ui');
    });
    if (notice.rank) this.hub.toast(`${ico('trophy')} #${notice.rank.position} → ${ico('gem')}${notice.rank.gems}`, 'good');

    this.loop = new GameLoop(
      { update: (dt) => this.update(dt), render: (a, f) => this.render(a, f) },
      1 / ENGINE_CONFIG.simulationHz,
      ENGINE_CONFIG.maxFrameSeconds,
      ENGINE_CONFIG.maxStepsPerFrame,
    );

    // Android back button: keep one history entry to swallow it. In the hub it
    // closes any sheet and returns to Battle; during a run it pauses.
    history.pushState({ gunmunch: true }, '');
    window.addEventListener('popstate', () => {
      history.pushState({ gunmunch: true }, '');
      this.onBack();
    });

    document.addEventListener('visibilitychange', () => this.setHidden(document.hidden));
    // Android app: hardware back, app switched away / back, splash hidden.
    initNative({ back: () => this.onBack(), hidden: (h) => this.setHidden(h) });
    void this.initPlayGames();
    // Play's prices, and packs paid for but not delivered yet.
    void store.init().then(() => this.hub.isOpen && this.hub.refresh());
  }

  /** Google Play sign-in: Play Games in the app, a short simulated wait on the web. */
  private async signIn(): Promise<boolean> {
    if (!pgsAvailable()) {
      await new Promise((r) => window.setTimeout(r, 1200));
      return true;
    }
    const p = await pgsSignIn();
    if (p.authenticated && p.displayName && this.save.data.profile.name === 'Player') {
      const name = p.displayName.slice(0, 16);
      this.save.update((d) => (d.profile.name = name));
    }
    return p.authenticated;
  }

  /**
   * Android app: the save is mirrored to a Play Games Saved Game. At launch the
   * SDK signs the player in on its own; then a fresh device loads the cloud
   * progress, a linked device takes the cloud copy only when it has played
   * more, and an unlinked device with its own progress waits for the player
   * to choose in the profile (Load / Keep).
   */
  private async initPlayGames(): Promise<void> {
    if (!pgsAvailable()) return;
    this.save.setCloud({
      write: (json, d) => pgsQueueSave(json, `Lv ${d.account.level} · ${d.stats.runs} runs`),
      read: pgsLoad,
    });
    const p = await pgsStatus();
    const local = this.save.data;
    if (!p.authenticated) {
      if (local.profile.linked) this.save.update((d) => (d.profile.linked = false));
      this.hub.refresh();
      return;
    }
    if (p.displayName && local.profile.name === 'Player') {
      const name = p.displayName.slice(0, 16);
      this.save.update((d) => (d.profile.name = name));
    }
    const cloud = await this.save.loadCloud();
    const cloudRuns = cloud?.stats.runs ?? 0;
    if (cloud && cloudRuns > local.stats.runs && (local.profile.linked || local.stats.runs === 0)) {
      if (!this.hub.isOpen) return; // never swap the save under a running mission
      this.hub.restore({ ...cloud, profile: { ...cloud.profile, linked: true } });
      this.hub.toast(`${ico('cloud')} ${ico('check')}`, 'good');
    } else if (!local.profile.linked && (cloudRuns === 0 || local.stats.runs === 0)) {
      this.save.update((d) => (d.profile.linked = true));
    } else if (local.profile.linked) {
      this.save.update(() => undefined); // push this device's progress
    }
    this.hub.refresh();
  }

  /** Never simulate in the background; coming back shows the pause screen so the player isn't dropped straight into the action. */
  private setHidden(hidden: boolean): void {
    if (hidden) {
      void pgsFlush();
      // A video ad covers the app: don't drop a pause screen over the roulette or results.
      if (this.adShowing) return;
      this.pause();
      this.loop.stop();
    } else if (!this.hub.isOpen) {
      this.loop.start();
    } else {
      this.refreshProfile();
      this.hub.refresh();
    }
  }

  /** Last back press on the hub home (app: a second press within 2 s exits). */
  private backAt = 0;

  private onBack(): void {
    if (this.hub.isOpen) {
      if (isNative() && this.hub.atHome()) {
        if (performance.now() - this.backAt < 2000) exitApp();
        else this.hub.toast(t('Press back again to exit'));
        this.backAt = performance.now();
        return;
      }
      this.hub.closeSheet();
      this.hub.go('battle');
      return;
    }
    if (this.levelUp.isOpen || this.roulette.isOpen || this.resultsShown) return;
    if (this.pauseScreen.isOpen) this.resume();
    else this.pause();
  }

  start(): void {
    // Draw one frame of the world behind the menu; the loop runs only in runs.
    this.render(1, 0);
  }

  private refreshProfile(): ReturnType<typeof refreshProfile> {
    let notice: ReturnType<typeof refreshProfile> = {};
    this.save.update((d) => (notice = refreshProfile(d, new Date())));
    return notice;
  }

  /** Back to the hub (from results or Quit). The world stops behind it. */
  private showHub(): void {
    this.levelUp.hide();
    this.pauseScreen.hide();
    this.results.hide();
    this.roulette.hide();
    this.banner.clear();
    this.joystick.release();
    this.run.paused = true;
    this.loop.stop();
    this.refreshProfile();
    this.hub.show();
    this.audio.music('lobby');
  }

  private startRun(req: StartRequest): void {
    this.request = req;
    this.hub.hide();
    this.restart(false);
  }

  private get mission(): MissionDef {
    const r = this.request;
    return r.kind === 'mission' ? r.mission : dungeonMission(r.dungeon, r.stage);
  }

  private get runContext(): RunContext {
    const r = this.request;
    return r.kind === 'dungeon' ? { dungeon: { def: r.dungeon, stage: r.stage } } : {};
  }

  private createRun(): Run {
    // Each retry gets a fresh world and spawn sequence derived from the seed.
    const seed = hashString(`${this.options.seed}#${this.runCount++}`);
    const challenge = this.request.kind === 'mission' && this.request.challenge;
    const run = new Run(missionRunConfig(seed, this.mission, challenge, playerModifiers(this.save.data), activePet(this.save.data)));
    this.renderer.setHeroLook(heroLook(this.save.data));
    const ev = run.state.events;
    const a = this.audio;
    ev.on('weaponFired', (e) => a.sfx(e.evolved ? `evo:${e.behavior}` : `shot:${e.behavior}`));
    ev.on('enemyHit', (e) => a.sfx(e.crit ? 'crit' : 'hit'));
    ev.on('petAbility', (e) => a.sfx(`pet:${e.ability}`));
    ev.on('enemyKilled', (e) => a.sfx(e.elite ? 'eliteKill' : 'kill'));
    ev.on('xpCollected', () => a.sfx('pickup'));
    ev.on('levelUp', () => {
      a.sfx('levelUp');
      buzz('medium');
    });
    ev.on('cacheOpened', () => a.sfx('chest'));
    ev.on('bombUsed', () => {
      a.sfx('boom');
      buzz('heavy');
    });
    ev.on('obstacleSmashed', () => {
      a.sfx('smash');
      buzz('medium');
      this.renderer.shake(7);
    });
    ev.on('weaponEvolved', () => {
      a.sfx('evolve');
      buzz('heavy');
    });
    ev.on('bossPhase', () => a.sfx('bossHorn'));
    ev.on('bossDefeated', () => {
      a.sfx('bossDown');
      buzz('success');
      a.intensity(0);
    });
    ev.on('missionEvent', (e) => {
      a.sfx(e.kind === 'boss' ? 'bossHorn' : 'warning');
      if (e.kind === 'boss') a.intensity(1);
    });
    ev.on('playerDamaged', ({ amount }) => {
      a.sfx('hurt');
      buzz(amount / run.state.player.maxHp > 0.12 ? 'medium' : 'light');
      const severity = amount / run.state.player.maxHp;
      this.damageFlash.flash(severity * 5);
      this.renderer.shake(4 + Math.min(1, severity * 5) * 5);
    });
    ev.on('missionEvent', (e) => this.banner.show(bannerText(e.banner), e.kind === 'boss' ? 'boss' : 'warning'));
    ev.on('bossPhase', () => this.banner.show(t('Enraged!'), 'boss'));
    ev.on('bossDefeated', () => this.banner.show(t('Boss down!'), 'good'));
    ev.on('weaponEvolved', (e) => this.banner.show(`${e.name}!`, 'good'));
    ev.on('bombUsed', () => this.renderer.shake(12));
    this.viewRevision = -1;
    return run;
  }

  /**
   * New run, paused behind the starting-skill wheel. A dungeon run uses a
   * key each time it starts (a retry from results or pause too).
   */
  private restart(fromRun: boolean): void {
    this.levelUp.hide();
    this.pauseScreen.hide();
    this.results.hide();
    this.banner.clear();
    const r = this.request;
    if (r.kind === 'dungeon') {
      if (fromRun && dungeonKeysLeft(this.save.data, r.dungeon) <= 0) {
        this.showHub();
        this.hub.toast(`${ico('key')} 0`, 'bad');
        return;
      }
      this.save.update((d) => (d.dungeons.used[r.dungeon.id] = (d.dungeons.used[r.dungeon.id] ?? 0) + 1));
    }
    this.run = this.createRun();
    this.run.paused = false;
    this.audio.music(`music:${r.kind === 'dungeon' ? r.dungeon.theme : mapOf(r.mission).theme.id}`);
    this.audio.intensity(0);
    this.rouletteDue = true;
    this.resultsShown = false;
    this.payout = null;
    this.hud.reset();
    this.debug.resetStress();
    this.joystick.release();
    this.syncViewSize();
    if (!document.hidden) this.loop.start();
    // The move hint appears on the first run only, until the first touch.
    this.hint ??= new MoveHint(this.uiRoot);
  }

  /** Start-of-run wheel, 3 s into the run: 8 random new weapons or passives. */
  private openRoulette(): void {
    this.rouletteDue = false;
    const run = this.run;
    const rng = run.state.rng.upgrades;
    const pool = buildCandidates(buildSnapshot(run.state)).filter((o) => o.kind === 'weaponNew' || o.kind === 'passiveNew');
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng.next() * (i + 1));
      [pool[i], pool[j]] = [pool[j]!, pool[i]!];
    }
    const options = pool.slice(0, 12);
    if (options.length === 0) return;
    this.joystick.release();
    run.paused = true;
    this.roulette.show(options, rng, (pick) => {
      if (this.run !== run) return;
      applyUpgrade(run.state, pick);
      run.paused = false;
    });
  }

  /** Saves the finished run right away (closing the app keeps the rewards). */
  private finishRun(): { rewards: RunRewards; info: ResultsInfo; report: RunReport } {
    const report = buildRunReport(this.run.state);
    measureEnd(this.request.kind, report.level, report.outcome === 'victory');
    const ctx = this.runContext;
    const rewards = runRewards(this.save.data, report, new Date(), ctx);
    let res: ReturnType<typeof applyRun> | null = null;
    this.save.update((d) => (res = applyRun(d, report, rewards, 1, this.hub.rng, ctx)));
    this.payout = { report, rewards, doubled: false };
    const r = this.request;
    const badges: ResultsInfo['badges'][number][] = [];
    const out = res as ReturnType<typeof applyRun> | null;
    if (out?.firstClear) badges.push('first');
    else if (out?.newBest) badges.push('best');
    if (out?.grant.levelsGained) badges.push('level');
    if (r.kind === 'mission' && r.challenge) badges.push('challenge');
    const tag =
      r.kind === 'mission' ? `${missionCode(r.mission)} ${r.mission.title}` : `${r.dungeon.name} · Lv ${r.stage}`;
    return { rewards, info: { tag, badges }, report };
  }

  /** ×2 video on the results screen: pays the same rewards once more. */
  private async doublePayout(): Promise<boolean> {
    const p = this.payout;
    if (!p || p.doubled) return false;
    if (!(await this.ads.play())) return false;
    p.doubled = true;
    const e = p.rewards.extra;
    this.save.update((d) => {
      grant(d, { gold: p.rewards.gold, gems: p.rewards.gems, accountXp: p.rewards.accountXp }, this.hub.rng);
      if (e) grant(d, e, this.hub.rng);
    });
    return true;
  }

  /** Opens the pause screen (only during live play; cards and results are already modal). */
  private pause(): void {
    this.joystick.release();
    const s = this.run.state;
    if (this.run.paused || s.outcome !== 'running' || s.offer) return;
    this.run.paused = true;
    this.pauseScreen.show();
  }

  private resume(): void {
    this.pauseScreen.hide();
    this.run.paused = false;
  }

  private update(dt: number): void {
    const t0 = performance.now();
    this.syncViewSize();
    this.joystick.read(this.intent);
    this.run.tick(dt, this.intent);
    this.updateMs += (performance.now() - t0 - this.updateMs) * 0.05;

    const s = this.run.state;
    if (this.rouletteDue && s.time >= ROULETTE_DELAY && s.outcome === 'running' && !s.offer && !this.run.paused) this.openRoulette();
    if (s.outcome !== 'running' && !this.resultsShown) {
      this.resultsShown = true;
      this.joystick.release();
      const outcome = s.outcome;
      window.setTimeout(() => this.audio.sfx(outcome === 'victory' ? 'victory' : 'defeat'), outcome === 'victory' ? 900 : 250);
      const done = this.finishRun();
      // Let the final hit / boss death read for a moment before the panel.
      const run = this.run;
      window.setTimeout(() => {
        if (this.run === run) this.results.show(done.report, done.rewards, done.info);
      }, s.outcome === 'victory' ? 1400 : 600);
    }
    if (s.offer && this.run.isStress) {
      // Debug flood: keep the benchmark running instead of pausing for cards.
      this.run.chooseUpgrade(0);
    } else if (s.offer && !this.levelUp.isOpen) {
      this.joystick.release();
      const run = this.run;
      this.levelUp.show(s.offer, s.progress.level - s.progress.pendingLevelUps + 1, (index) => run.chooseUpgrade(index));
    }
  }

  private render(alpha: number, frameSeconds: number): void {
    const t0 = performance.now();
    this.syncViewSize();
    const s = this.run.state;
    this.renderer.render(s, alpha, this.joystick.view, this.debug.showWorld);
    this.hud.update(s, this.run.mission.upcoming);
    this.renderMs += (performance.now() - t0 - this.renderMs) * 0.05;
    this.updateDebug(frameSeconds);
  }

  /** Tells the simulation how much world is visible, after any resize. */
  private syncViewSize(): void {
    if (this.viewRevision === this.viewport.revision) return;
    this.viewRevision = this.viewport.revision;
    this.run.setViewSize(this.viewport.worldWidth, this.viewport.worldHeight);
  }

  private updateDebug(frameSeconds: number): void {
    if (!this.debug.showReadout || frameSeconds <= 0) return;
    this.fps += (1 / frameSeconds - this.fps) * 0.1;
    this.debugTimer += frameSeconds;
    if (this.debugTimer < 0.25) return;
    this.debugTimer = 0;

    const s = this.run.state;
    const p = s.player;
    const v = this.viewport;
    const r = this.renderer.stats;
    const st = s.stats;
    this.debug.setText(
      `fps ${this.fps.toFixed(0)}  update ${this.updateMs.toFixed(2)} ms  render ${this.renderMs.toFixed(2)} ms\n` +
        `enemies ${s.enemies.count}/${s.enemies.capacity} (drawn ${r.enemiesDrawn})  shots ${s.projectiles.count}  xp gems ${s.pickups.count}  fx ${s.effects.count}\n` +
        `spawned ${st.spawned}  rejected ${st.spawnRejected}  recycled ${st.recycled}  elites ${st.elitesKilled}${this.run.isStress ? '  STRESS' : ''}\n` +
        (s.boss?.alive ? `boss ${s.boss.action} ${Math.ceil(s.boss.enemy.hp)}/${s.boss.enemy.maxHp} p${s.boss.phase}  shots ${s.hostileShots.count}\n` : '') +
        `hp ${Math.round(p.hp)}/${p.maxHp}  lv ${s.progress.level}  xp ${s.progress.xp}/${s.progress.xpToNext}  player ${p.x.toFixed(0)}, ${p.y.toFixed(0)}  chunk ${worldToChunk(p.x)}, ${worldToChunk(p.y)}\n` +
        `chunks ${s.world.loadedCount}  props ${r.propsDrawn}  sprites ${r.spritesCached}\n` +
        `screen ${v.cssWidth.toFixed(0)}×${v.cssHeight.toFixed(0)}  dpr ${v.pixelRatio}  lock ${this.lock.rotationDeg}°  seed ${this.options.seed}`,
    );
  }
}

/** Mission banners are English keys; 'BOSS — name' keeps the boss name. */
function bannerText(text: string): string {
  const boss = /^BOSS — (.+)$/.exec(text);
  return boss ? `${t('Boss').toUpperCase()} — ${boss[1]}` : t(text);
}
