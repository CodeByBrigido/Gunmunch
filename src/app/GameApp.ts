import { ENGINE_CONFIG, type UrlOptions } from './config';
import { OrientationLock } from './OrientationLock';
import { GameLoop } from '../core/GameLoop';
import { hashString } from '../core/hash';
import { defaultRunConfig, Run } from '../game/Run';
import type { MoveIntent } from '../game/types';
import { worldToChunk } from '../game/world/ChunkManager';
import { TouchJoystick } from '../input/TouchJoystick';
import { CanvasRenderer } from '../rendering/CanvasRenderer';
import { Viewport } from '../rendering/Viewport';
import { DebugOverlay } from '../ui/DebugOverlay';
import { GameOverScreen } from '../ui/GameOverScreen';
import { Hud } from '../ui/Hud';
import { MoveHint } from '../ui/MoveHint';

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
  private readonly gameOver: GameOverScreen;
  private readonly lock: OrientationLock;
  private run: Run;
  private runCount = 0;
  private readonly intent: MoveIntent = { x: 0, y: 0 };
  private viewRevision = -1;
  private gameOverShown = false;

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

    this.run = this.createRun();
    this.renderer = new CanvasRenderer(ctx, this.viewport);

    this.hud = new Hud(uiRoot);
    const hint = new MoveHint(uiRoot);
    this.joystick = new TouchJoystick(surface, undefined, () => hint.dismiss(), () => this.lock.rotationRad);
    this.debug = new DebugOverlay(uiRoot, options.debug, () => {
      this.run.setStress(!this.run.isStress);
      return this.run.isStress;
    });
    this.gameOver = new GameOverScreen(uiRoot, () => this.restart());

    this.loop = new GameLoop(
      { update: (dt) => this.update(dt), render: (a, f) => this.render(a, f) },
      1 / ENGINE_CONFIG.simulationHz,
      ENGINE_CONFIG.maxFrameSeconds,
      ENGINE_CONFIG.maxStepsPerFrame,
    );

    document.addEventListener('visibilitychange', () => {
      // Never simulate in the background. (Phase 4 opens the pause screen here.)
      if (document.hidden) {
        this.loop.stop();
        this.joystick.release();
      } else {
        this.loop.start();
      }
    });
  }

  start(): void {
    if (!document.hidden) this.loop.start();
  }

  private createRun(): Run {
    // Each retry gets a fresh world and spawn sequence derived from the seed.
    const seed = hashString(`${this.options.seed}#${this.runCount++}`);
    const run = new Run(defaultRunConfig(seed));
    this.viewRevision = -1;
    return run;
  }

  private restart(): void {
    this.run = this.createRun();
    this.gameOverShown = false;
    this.hud.reset();
    this.debug.resetStress();
    this.joystick.release();
  }

  private update(dt: number): void {
    const t0 = performance.now();
    this.syncViewSize();
    this.joystick.read(this.intent);
    this.run.tick(dt, this.intent);
    this.updateMs += (performance.now() - t0 - this.updateMs) * 0.05;

    const s = this.run.state;
    if (s.outcome === 'defeat' && !this.gameOverShown) {
      this.gameOverShown = true;
      this.joystick.release();
      this.gameOver.show({ time: s.time, kills: s.stats.kills, xp: s.stats.xp });
    }
  }

  private render(alpha: number, frameSeconds: number): void {
    const t0 = performance.now();
    this.syncViewSize();
    const s = this.run.state;
    this.renderer.render(s, alpha, this.joystick.view, this.debug.showWorld);
    this.hud.update(s.time, s.stats.kills, s.stats.xp);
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
        `spawned ${st.spawned}  rejected ${st.spawnRejected}  recycled ${st.recycled}${this.run.isStress ? '  STRESS' : ''}\n` +
        `hp ${p.hp}/${p.maxHp}  player ${p.x.toFixed(0)}, ${p.y.toFixed(0)}  chunk ${worldToChunk(p.x)}, ${worldToChunk(p.y)}\n` +
        `chunks ${s.world.loadedCount}  props ${r.propsDrawn}  sprites ${r.spritesCached}\n` +
        `screen ${v.cssWidth.toFixed(0)}×${v.cssHeight.toFixed(0)}  dpr ${v.pixelRatio}  lock ${this.lock.rotationDeg}°  seed ${this.options.seed}`,
    );
  }
}
