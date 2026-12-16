import { CITY_LOOK, type BiomeLook } from '../data/biomes';
import type { Chunk } from '../game/world/chunkGenerator';
import type { Rect } from '../game/types';
import { createGroundTile } from './sprites';

const CURB = 10;
const DASH = 28;
const DASH_PERIOD = 64;

/** Ground texture and roads. Everything is aligned to world space, so it never swims. */
export class GroundLayer {
  private pattern: CanvasPattern | null = null;
  private look: BiomeLook = CITY_LOOK;

  constructor(private readonly ctx: CanvasRenderingContext2D) {
    this.setLook(CITY_LOOK);
  }

  setLook(look: BiomeLook): void {
    this.look = look;
    this.pattern = this.ctx.createPattern(createGroundTile(look), 'repeat');
  }

  draw(ctx: CanvasRenderingContext2D, view: Rect, chunks: readonly Chunk[], px: number): void {
    ctx.fillStyle = this.pattern ?? this.look.ground;
    ctx.fillRect(view.minX, view.minY, view.maxX - view.minX, view.maxY - view.minY);

    // Curbs first, then asphalt, then lane marks, so crossings stay clean.
    const look = this.look;
    ctx.fillStyle = look.curb;
    for (const c of chunks) {
      if (c.roadH) ctx.fillRect(c.roadH.minX, c.roadH.minY - CURB, c.roadH.maxX - c.roadH.minX, c.roadH.maxY - c.roadH.minY + CURB * 2);
      if (c.roadV) ctx.fillRect(c.roadV.minX - CURB, c.roadV.minY, c.roadV.maxX - c.roadV.minX + CURB * 2, c.roadV.maxY - c.roadV.minY);
    }
    ctx.fillStyle = look.road;
    for (const c of chunks) {
      if (c.roadH) ctx.fillRect(c.roadH.minX, c.roadH.minY, c.roadH.maxX - c.roadH.minX, c.roadH.maxY - c.roadH.minY);
      if (c.roadV) ctx.fillRect(c.roadV.minX, c.roadV.minY, c.roadV.maxX - c.roadV.minX, c.roadV.maxY - c.roadV.minY);
    }

    if (!look.lane) return;
    ctx.fillStyle = look.lane;
    const thick = Math.max(3, px * 2);
    for (const c of chunks) {
      if (c.roadH) {
        const y = (c.roadH.minY + c.roadH.maxY) / 2 - thick / 2;
        for (let x = c.bounds.minX; x < c.bounds.maxX; x += DASH_PERIOD) {
          if (c.roadV && x + DASH > c.roadV.minX - CURB && x < c.roadV.maxX + CURB) continue;
          ctx.fillRect(x, y, DASH, thick);
        }
      }
      if (c.roadV) {
        const x = (c.roadV.minX + c.roadV.maxX) / 2 - thick / 2;
        for (let y = c.bounds.minY; y < c.bounds.maxY; y += DASH_PERIOD) {
          if (c.roadH && y + DASH > c.roadH.minY - CURB && y < c.roadH.maxY + CURB) continue;
          ctx.fillRect(x, y, thick, DASH);
        }
      }
    }
  }
}
