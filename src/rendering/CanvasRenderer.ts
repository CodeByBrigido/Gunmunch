import { lerp } from '../core/math';
import type { RunState } from '../game/RunState';
import type { Rect } from '../game/types';
import type { Chunk } from '../game/world/chunkGenerator';
import { CHUNK_SIZE } from '../game/world/constants';
import type { JoystickView } from '../input/TouchJoystick';
import { GroundLayer } from './GroundLayer';
import { PALETTE } from './palette';
import { SpriteCache } from './SpriteCache';
import { DECAL_SPRITES, PLAYER_SPRITE, PROP_OVERLAYS, PROP_SPRITES } from './sprites';
import type { Viewport } from './Viewport';

/** Largest half-size of any prop or overlay sprite; culling margin so nothing pops at edges. */
const CULL_MARGIN = 80;

export interface RenderStats {
  chunksDrawn: number;
  propsDrawn: number;
  decalsDrawn: number;
  spritesCached: number;
}

/**
 * Draws a RunState. Read-only with respect to the simulation.
 * Layer order: ground → roads → decals → props → player → overlays → debug → screen UI.
 */
export class CanvasRenderer {
  private readonly sprites = new SpriteCache();
  private readonly ground: GroundLayer;
  private readonly view: Rect = { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  private readonly cull: Rect = { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  private readonly chunks: Chunk[] = [];
  readonly stats: RenderStats = { chunksDrawn: 0, propsDrawn: 0, decalsDrawn: 0, spritesCached: 0 };

  constructor(
    private readonly ctx: CanvasRenderingContext2D,
    private readonly viewport: Viewport,
  ) {
    this.ground = new GroundLayer(ctx);
  }

  render(state: RunState, alpha: number, joystick: JoystickView, debugWorld: boolean): void {
    const { ctx, viewport, view, cull } = this;
    const cam = state.camera;
    const player = state.player;
    const camX = lerp(cam.prevX, cam.x, alpha);
    const camY = lerp(cam.prevY, cam.y, alpha);
    const s = viewport.renderScale;
    this.sprites.setScale(s);

    const hw = viewport.worldWidth / 2;
    const hh = viewport.worldHeight / 2;
    view.minX = camX - hw;
    view.maxX = camX + hw;
    view.minY = camY - hh;
    view.maxY = camY + hh;
    cull.minX = view.minX - CULL_MARGIN;
    cull.maxX = view.maxX + CULL_MARGIN;
    cull.minY = view.minY - CULL_MARGIN;
    cull.maxY = view.maxY + CULL_MARGIN;

    ctx.setTransform(s, 0, 0, s, ctx.canvas.width / 2 - camX * s, ctx.canvas.height / 2 - camY * s);
    ctx.imageSmoothingEnabled = true;

    const chunks = state.world.visibleChunks(cull, this.chunks);
    this.ground.draw(ctx, view, chunks, 1 / s);

    let decals = 0;
    for (const c of chunks) {
      for (const d of c.decals) {
        if (d.x < cull.minX || d.x > cull.maxX || d.y < cull.minY || d.y > cull.maxY) continue;
        this.sprites.draw(ctx, DECAL_SPRITES[d.id], d.variant, d.x, d.y);
        decals++;
      }
    }

    let props = 0;
    for (const c of chunks) {
      for (const o of c.obstacles) {
        if (o.x < cull.minX || o.x > cull.maxX || o.y < cull.minY || o.y > cull.maxY) continue;
        this.sprites.draw(ctx, PROP_SPRITES[o.prop], o.variant, o.x, o.y);
        props++;
      }
    }

    // Player (rotated to face its movement direction)
    const px = lerp(player.prevX, player.x, alpha);
    const py = lerp(player.prevY, player.y, alpha);
    const sprite = this.sprites.get(PLAYER_SPRITE, 0);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(player.facing);
    ctx.drawImage(sprite, -PLAYER_SPRITE.w / 2, -PLAYER_SPRITE.h / 2, PLAYER_SPRITE.w, PLAYER_SPRITE.h);
    ctx.restore();

    // Overlays above entities (tree canopies)
    ctx.globalAlpha = 0.92;
    for (const c of chunks) {
      for (const o of c.obstacles) {
        const overlay = PROP_OVERLAYS[o.prop];
        if (!overlay) continue;
        if (o.x < cull.minX || o.x > cull.maxX || o.y < cull.minY || o.y > cull.maxY) continue;
        this.sprites.draw(ctx, overlay, o.variant, o.x, o.y);
      }
    }
    ctx.globalAlpha = 1;

    if (debugWorld) this.drawDebugWorld(chunks, px, py, player.radius, 1 / s);

    this.drawJoystick(joystick);

    this.stats.chunksDrawn = chunks.length;
    this.stats.propsDrawn = props;
    this.stats.decalsDrawn = decals;
    this.stats.spritesCached = this.sprites.size;
  }

  private drawDebugWorld(chunks: readonly Chunk[], px: number, py: number, pr: number, unit: number): void {
    const { ctx } = this;
    ctx.lineWidth = 2 * unit;
    ctx.strokeStyle = 'rgba(244, 234, 210, 0.35)';
    for (const c of chunks) ctx.strokeRect(c.bounds.minX, c.bounds.minY, CHUNK_SIZE, CHUNK_SIZE);

    ctx.strokeStyle = 'rgba(217, 95, 84, 0.9)';
    ctx.beginPath();
    for (const c of chunks) {
      for (const o of c.obstacles) {
        if (o.shape === 'circle') {
          ctx.moveTo(o.x + o.r, o.y);
          ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        } else {
          ctx.rect(o.x - o.hw, o.y - o.hh, o.hw * 2, o.hh * 2);
        }
      }
    }
    ctx.stroke();

    ctx.strokeStyle = PALETTE.xp;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.stroke();
  }

  private drawJoystick(j: JoystickView): void {
    if (!j.active) return;
    const { ctx } = this;
    const dpr = this.viewport.pixelRatio;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Clamp the knob to the ring for display.
    let kx = j.knobX - j.baseX;
    let ky = j.knobY - j.baseY;
    const d = Math.hypot(kx, ky);
    if (d > j.radius) {
      kx = (kx / d) * j.radius;
      ky = (ky / d) * j.radius;
    }

    ctx.beginPath();
    ctx.arc(j.baseX, j.baseY, j.radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(23, 37, 46, 0.35)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(244, 234, 210, 0.45)';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(j.baseX + kx, j.baseY + ky, j.radius * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(244, 234, 210, 0.7)';
    ctx.fill();
  }
}
