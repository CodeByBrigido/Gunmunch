import { ENGINE_CONFIG, type UrlOptions } from './config';
import { GameLoop } from '../core/GameLoop';
import { hashString } from '../core/hash';
import { lerp } from '../core/math';
import { Viewport } from '../rendering/Viewport';

const COLORS = {
  ground: '#1f3038',
  gridMinor: 'rgba(169, 195, 156, 0.08)',
  gridChunk: 'rgba(169, 195, 156, 0.22)',
  axis: 'rgba(217, 156, 67, 0.55)',
  probe: '#f4ead2',
  probeRing: '#72c4a0',
} as const;

/** World-unit sizes for the placeholder grid. Chunks in Phase 1 use the same 512 size. */
const GRID_CELL = 128;
const GRID_CHUNK = 512;

/**
 * Application shell: owns the canvas, viewport and loop.
 *
 * Phase 0 scene: a probe moves through world space on a fixed path, and the
 * view follows it over a world grid. It exists only to verify the fixed-step
 * loop, interpolation, resizing and DPR handling on real devices. Phase 1
 * replaces it with the player, camera and chunked world.
 */
export class GameApp {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly viewport: Viewport;
  private readonly loop: GameLoop;
  private readonly debugEl: HTMLPreElement | null;
  private readonly seed: number;

  // Simulation state (fixed step). prev* values let the renderer interpolate.
  private simTime = 0;
  private simSteps = 0;
  private probeX = 0;
  private probeY = 0;
  private prevProbeX = 0;
  private prevProbeY = 0;

  // Frame statistics for the debug readout.
  private fpsSmoothed = 60;
  private frameMsSmoothed = 16.7;
  private debugTimer = 0;
  private stepsAtLastReadout = 0;
  private renderX = 0;
  private renderY = 0;

  constructor(
    canvas: HTMLCanvasElement,
    private readonly uiRoot: HTMLElement,
    private readonly options: UrlOptions,
  ) {
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas 2D is not supported on this device.');
    this.ctx = ctx;
    this.seed = hashString(options.seed);
    this.viewport = new Viewport(canvas, {
      maxDevicePixelRatio: ENGINE_CONFIG.maxDevicePixelRatio,
      ...ENGINE_CONFIG.view,
    });
    this.loop = new GameLoop(
      { update: (dt) => this.update(dt), render: (a, f) => this.render(a, f) },
      1 / ENGINE_CONFIG.simulationHz,
      ENGINE_CONFIG.maxFrameSeconds,
      ENGINE_CONFIG.maxStepsPerFrame,
    );
    this.debugEl = options.debug ? this.createDebugReadout() : null;
    document.addEventListener('visibilitychange', this.onVisibilityChange);
  }

  start(): void {
    this.loop.start();
  }

  private readonly onVisibilityChange = (): void => {
    // Never simulate in the background. Later phases also open the pause screen here.
    if (document.hidden) this.loop.stop();
    else this.loop.start();
  };

  private update(dt: number): void {
    this.simTime += dt;
    this.simSteps++;
    this.prevProbeX = this.probeX;
    this.prevProbeY = this.probeY;
    // A slow figure-eight that travels across several chunks.
    const t = this.simTime * 0.25;
    this.probeX = Math.sin(t) * 1400;
    this.probeY = Math.sin(t * 2) * 700;
  }

  private render(alpha: number, frameSeconds: number): void {
    const { ctx, viewport } = this;
    const x = lerp(this.prevProbeX, this.probeX, alpha);
    const y = lerp(this.prevProbeY, this.probeY, alpha);
    this.renderX = x;
    this.renderY = y;

    // Screen-space clear.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    // World transform: the view is centred on (x, y).
    const s = viewport.renderScale;
    ctx.setTransform(s, 0, 0, s, ctx.canvas.width / 2 - x * s, ctx.canvas.height / 2 - y * s);

    const halfW = viewport.worldWidth / 2;
    const halfH = viewport.worldHeight / 2;
    this.drawGrid(x - halfW, y - halfH, x + halfW, y + halfH, 1 / s);

    ctx.fillStyle = COLORS.probe;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.probeRing;
    ctx.lineWidth = 3;
    ctx.stroke();

    this.updateDebug(frameSeconds);
  }

  /** Draws only the grid lines inside the visible world rectangle (culling). */
  private drawGrid(minX: number, minY: number, maxX: number, maxY: number, px: number): void {
    const { ctx } = this;
    const startX = Math.floor(minX / GRID_CELL) * GRID_CELL;
    const startY = Math.floor(minY / GRID_CELL) * GRID_CELL;

    ctx.lineWidth = px;
    ctx.strokeStyle = COLORS.gridMinor;
    ctx.beginPath();
    for (let gx = startX; gx <= maxX; gx += GRID_CELL) {
      if (gx % GRID_CHUNK === 0) continue;
      ctx.moveTo(gx, minY);
      ctx.lineTo(gx, maxY);
    }
    for (let gy = startY; gy <= maxY; gy += GRID_CELL) {
      if (gy % GRID_CHUNK === 0) continue;
      ctx.moveTo(minX, gy);
      ctx.lineTo(maxX, gy);
    }
    ctx.stroke();

    ctx.lineWidth = 2 * px;
    ctx.strokeStyle = COLORS.gridChunk;
    ctx.beginPath();
    const chunkX = Math.floor(minX / GRID_CHUNK) * GRID_CHUNK;
    const chunkY = Math.floor(minY / GRID_CHUNK) * GRID_CHUNK;
    for (let gx = chunkX; gx <= maxX; gx += GRID_CHUNK) {
      ctx.moveTo(gx, minY);
      ctx.lineTo(gx, maxY);
    }
    for (let gy = chunkY; gy <= maxY; gy += GRID_CHUNK) {
      ctx.moveTo(minX, gy);
      ctx.lineTo(maxX, gy);
    }
    ctx.stroke();

    ctx.lineWidth = 2 * px;
    ctx.strokeStyle = COLORS.axis;
    ctx.beginPath();
    ctx.moveTo(0, minY);
    ctx.lineTo(0, maxY);
    ctx.moveTo(minX, 0);
    ctx.lineTo(maxX, 0);
    ctx.stroke();
  }

  private createDebugReadout(): HTMLPreElement {
    const el = document.createElement('pre');
    el.className = 'debug-readout';
    this.uiRoot.appendChild(el);
    return el;
  }

  private updateDebug(frameSeconds: number): void {
    if (!this.debugEl || frameSeconds <= 0) return;
    const k = 0.1;
    this.fpsSmoothed += (1 / frameSeconds - this.fpsSmoothed) * k;
    this.frameMsSmoothed += (frameSeconds * 1000 - this.frameMsSmoothed) * k;

    this.debugTimer += frameSeconds;
    if (this.debugTimer < 0.25) return;
    const stepsPerSecond = (this.simSteps - this.stepsAtLastReadout) / this.debugTimer;
    this.stepsAtLastReadout = this.simSteps;
    this.debugTimer = 0;

    const v = this.viewport;
    const chunkX = Math.floor(this.renderX / GRID_CHUNK);
    const chunkY = Math.floor(this.renderY / GRID_CHUNK);
    this.debugEl.textContent =
      `GUNMUNCH · phase 0 shell\n` +
      `fps ${this.fpsSmoothed.toFixed(0)}  frame ${this.frameMsSmoothed.toFixed(1)} ms\n` +
      `sim ${stepsPerSecond.toFixed(0)} steps/s  t ${this.simTime.toFixed(1)} s\n` +
      `screen ${v.cssWidth.toFixed(0)}×${v.cssHeight.toFixed(0)} css  dpr ${v.pixelRatio}\n` +
      `world view ${v.worldWidth.toFixed(0)}×${v.worldHeight.toFixed(0)} u  zoom ${v.worldScale.toFixed(2)}\n` +
      `pos ${this.renderX.toFixed(0)}, ${this.renderY.toFixed(0)}  chunk ${chunkX}, ${chunkY}\n` +
      `seed ${this.options.seed} (${this.seed})`;
  }
}
