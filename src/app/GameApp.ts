import { ENGINE_CONFIG, type UrlOptions } from './config';
import { OrientationLock } from './OrientationLock';
import { GameLoop } from '../core/GameLoop';
import { hashString } from '../core/hash';
import { CHAPTER_1, MISSION_1, type MissionDef } from '../data/missions';
import { missionStatus, recordRun } from '../game/campaign';
import { missionRunConfig, Run } from '../game/Run';
import { buildRunReport, calculateRewards } from '../game/rewards';
import { SaveRepository } from '../persistence/SaveRepository';
import { CampaignScreen } from '../ui/CampaignScreen';
import type { MoveIntent } from '../game/types';
import { worldToChunk } from '../game/world/ChunkManager';
import { TouchJoystick } from '../input/TouchJoystick';
import { CanvasRenderer } from '../rendering/CanvasRenderer';
import { Viewport } from '../rendering/Viewport';
import { Banner } from '../ui/Banner';
import { DamageFlash } from '../ui/DamageFlash';
import { DebugOverlay } from '../ui/DebugOverlay';
import { Hud } from '../ui/Hud';
import { LevelUpScreen } from '../ui/LevelUpScreen';
import { MoveHint } from '../ui/MoveHint';
import { PauseScreen } from '../ui/PauseScreen';
import { ResultsScreen } from '../ui/ResultsScreen';

/**
 * Application shell: wires the viewport, input, simulation (Run), renderer and
 * UI, and owns the loop. Gameplay logic lives in src/game and src/combat.
 */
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
  private readonly damageFlash: DamageFlash;
  private readonly banner: Banner;
  private readonly campaign: CampaignScreen;
  private readonly save = new SaveRepository();
  private mission: MissionDef = MISSION_1;
  private challenge = false;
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

    this.damageFlash = new DamageFlash(uiRoot);
    this.banner = new Banner(uiRoot);
    this.hud = new Hud(
      uiRoot,
      () => this.pause(),
      () => this.debug.toggleUnlocked(),
    );
    this.levelUp = new LevelUpScreen(uiRoot);
    this.pauseScreen = new PauseScreen(
      uiRoot,
      () => this.resume(),
      () => this.restart(),
      () => this.showCampaign(),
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
    );
    this.results = new ResultsScreen(
      uiRoot,
      () => this.restart(),
      () => this.showCampaign(),
    );
    this.campaign = new CampaignScreen(uiRoot, CHAPTER_1, {
      onStart: (m, challenge) => this.startMission(m, challenge),
      onSecretTap: () => {
        this.debug.toggleUnlocked();
        this.campaign.show(this.save.data);
      },
      onUnlockAll: () => {
        this.save.update((d) => (d.unlockAll = true));
        this.campaign.show(this.save.data);
      },
      isDebug: () => this.debug.isUnlocked,
    });
    this.campaign.show(this.save.data);

    this.loop = new GameLoop(
      { update: (dt) => this.update(dt), render: (a, f) => this.render(a, f) },
      1 / ENGINE_CONFIG.simulationHz,
      ENGINE_CONFIG.maxFrameSeconds,
      ENGINE_CONFIG.maxStepsPerFrame,
    );

    document.addEventListener('visibilitychange', () => {
      // Never simulate in the background; coming back shows the pause screen
      // so the player isn't dropped straight into the action.
      if (document.hidden) {
        this.pause();
        this.loop.stop();
      } else if (!this.campaign.isOpen) {
        this.loop.start();
      }
    });
  }

  start(): void {
    // Draw one frame of the world behind the menu; the loop runs only in missions.
    this.render(1, 0);
  }

  /** Back to the mission list (from results or Quit). The world stops behind it. */
  private showCampaign(): void {
    this.levelUp.hide();
    this.pauseScreen.hide();
    this.results.hide();
    this.banner.clear();
    this.joystick.release();
    this.run.paused = true;
    this.loop.stop();
    this.campaign.show(this.save.data);
  }

  private startMission(mission: MissionDef, challenge: boolean): void {
    this.mission = mission;
    this.challenge = challenge;
    this.campaign.hide();
    this.restart();
    // The move hint appears on the first mission only, until the first touch.
    this.hint ??= new MoveHint(this.uiRoot);
    if (!document.hidden) this.loop.start();
  }

  private createRun(): Run {
    // Each retry gets a fresh world and spawn sequence derived from the seed.
    const seed = hashString(`${this.options.seed}#${this.runCount++}`);
    const run = new Run(missionRunConfig(seed, this.mission, this.challenge));
    const ev = run.state.events;
    ev.on('playerDamaged', ({ amount }) => {
      const severity = amount / run.state.player.maxHp;
      this.damageFlash.flash(severity * 5);
      this.renderer.shake(4 + Math.min(1, severity * 5) * 5);
    });
    ev.on('missionEvent', (e) => this.banner.show(e.banner, e.kind === 'boss' ? 'boss' : 'warning'));
    ev.on('bossPhase', () => this.banner.show('Gorgemaw is enraged!', 'boss'));
    ev.on('bossDefeated', () => this.banner.show('Boss defeated!', 'good'));
    ev.on('bombUsed', () => this.renderer.shake(12));
    this.viewRevision = -1;
    return run;
  }

  private restart(): void {
    this.levelUp.hide();
    this.pauseScreen.hide();
    this.results.hide();
    this.banner.clear();
    this.run = this.createRun();
    this.resultsShown = false;
    this.hud.reset();
    this.debug.resetStress();
    this.joystick.release();
  }

  /** Saves the finished run; returns notes for the results screen (unlocks, records). */
  private saveRun(report: ReturnType<typeof buildRunReport>, rewards: ReturnType<typeof calculateRewards>): string[] {
    const notes: string[] = [];
    const chapter = CHAPTER_1;
    const before = chapter.missions.map((_, i) => missionStatus(chapter, i, this.save.data));
    const prevBest = this.save.data.missions[report.missionId]?.bestTime ?? 0;
    const firstClear = (this.save.data.missions[report.missionId]?.clears ?? 0) === 0;
    this.save.update((d) => recordRun(d, report, rewards));
    if (report.outcome === 'victory') {
      if (firstClear) notes.push('First clear! Challenge mode unlocked.');
      else if (prevBest > 0 && report.time < prevBest) notes.push('New best time!');
      chapter.missions.forEach((m, i) => {
        if (before[i] === 'locked' && missionStatus(chapter, i, this.save.data) !== 'locked') notes.push(`${m.title} unlocked!`);
      });
    }
    return notes;
  }

  /** Opens the pause screen (only during live play; cards and results are already modal). */
  private pause(): void {
    this.joystick.release();
    const s = this.run.state;
    if (this.run.paused || s.outcome !== 'running' || s.offer) return;
    this.run.paused = true;
    this.pauseScreen.show(s);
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
    if (s.outcome !== 'running' && !this.resultsShown) {
      this.resultsShown = true;
      this.joystick.release();
      const report = buildRunReport(s);
      const rewards = calculateRewards(report);
      const notes = this.saveRun(report, rewards);
      // Let the final hit / boss death read for a moment before the panel.
      const run = this.run;
      window.setTimeout(() => {
        if (this.run === run) this.results.show(report, rewards, { missionName: s.config.mission?.name ?? 'Sandbox', notes });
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
