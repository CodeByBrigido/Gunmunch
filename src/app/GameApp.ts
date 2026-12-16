import { ENGINE_CONFIG, type UrlOptions } from './config';
import { ABANDONED_CITY } from '../data/biomes';
import { GameLoop } from '../core/GameLoop';
import { hashString } from '../core/hash';
import { Run } from '../game/Run';
import type { MoveIntent } from '../game/types';
import { worldToChunk } from '../game/world/ChunkManager';
import { TouchJoystick } from '../input/TouchJoystick';
import { CanvasRenderer } from '../rendering/CanvasRenderer';
import { Viewport } from '../rendering/Viewport';
import { DebugOverlay } from '../ui/DebugOverlay';
import { MoveHint } from '../ui/MoveHint';
import { OrientationGuard } from '../ui/OrientationGuard';

type PauseReason = 'hidden' | 'orientation';

/**
 * Application shell: wires the viewport, input, simulation (Run), renderer and
 * UI, and owns the loop. Gameplay logic lives in src/game, not here.
 */
export class GameApp {
  private readonly viewport: Viewport;
  private readonly loop: GameLoop;
  private readonly joystick: TouchJoystick;
  private readonly renderer: CanvasRenderer;
  private readonly debug: DebugOverlay;
  private readonly run: Run;
  private readonly intent: MoveIntent = { x: 0, y: 0 };
  private readonly pauseReasons = new Set<PauseReason>();
  private viewRevision = -1;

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
    this.run = new Run({ seed: hashString(options.seed), biome: ABANDONED_CITY });
    this.renderer = new CanvasRenderer(ctx, this.viewport);

    const hint = new MoveHint(uiRoot);
    this.joystick = new TouchJoystick(surface, undefined, () => hint.dismiss());
    this.debug = new DebugOverlay(uiRoot, options.debug);

    this.loop = new GameLoop(
      { update: (dt) => this.update(dt), render: (a, f) => this.render(a, f) },
      1 / ENGINE_CONFIG.simulationHz,
      ENGINE_CONFIG.maxFrameSeconds,
      ENGINE_CONFIG.maxStepsPerFrame,
    );

    new OrientationGuard(uiRoot, (blocked) => this.setPaused('orientation', blocked));
    document.addEventListener('visibilitychange', () => this.setPaused('hidden', document.hidden));
  }

  start(): void {
    if (this.pauseReasons.size === 0) this.loop.start();
  }

  private setPaused(reason: PauseReason, paused: boolean): void {
    if (paused) this.pauseReasons.add(reason);
    else this.pauseReasons.delete(reason);

    if (this.pauseReasons.size > 0) {
      this.loop.stop();
      this.joystick.release();
    } else if (!this.loop.isRunning) {
      this.loop.start();
    }
  }

  private update(dt: number): void {
    const t0 = performance.now();
    this.syncViewSize();
    this.joystick.read(this.intent);
    this.run.tick(dt, this.intent);
    this.updateMs += (performance.now() - t0 - this.updateMs) * 0.05;
  }

  private render(alpha: number, frameSeconds: number): void {
    const t0 = performance.now();
    this.syncViewSize();
    this.renderer.render(this.run.state, alpha, this.joystick.view, this.debug.showWorld);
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
    const speed = Math.hypot(p.vx, p.vy);
    this.debug.setText(
      `fps ${this.fps.toFixed(0)}  update ${this.updateMs.toFixed(2)} ms  render ${this.renderMs.toFixed(2)} ms\n` +
        `player ${p.x.toFixed(0)}, ${p.y.toFixed(0)}  speed ${speed.toFixed(0)}  chunk ${worldToChunk(p.x)}, ${worldToChunk(p.y)}\n` +
        `camera ${s.camera.x.toFixed(0)}, ${s.camera.y.toFixed(0)}  view ${v.worldWidth.toFixed(0)}×${v.worldHeight.toFixed(0)} u\n` +
        `chunks ${s.world.loadedCount} loaded / ${s.world.generatedCount} generated  drawn ${r.chunksDrawn}\n` +
        `props ${r.propsDrawn}  decals ${r.decalsDrawn}  sprites ${r.spritesCached}\n` +
        `screen ${v.cssWidth.toFixed(0)}×${v.cssHeight.toFixed(0)}  dpr ${v.pixelRatio}  t ${s.time.toFixed(0)} s\n` +
        `seed ${this.options.seed}`,
    );
  }
}
