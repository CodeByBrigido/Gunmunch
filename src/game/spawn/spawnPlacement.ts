import type { Random } from '../../core/Random';
import type { Rect, Vec2 } from '../types';

export interface PlacementParams {
  /** Visible world rectangle. Spawns never land inside it. */
  view: Rect;
  /** Distance outside the view where the spawn band starts, and its depth. */
  margin: number;
  band: number;
  /** Radius of the thing being placed. */
  radius: number;
  /** Normalised player movement direction (0, 0 when standing still). */
  dirX: number;
  dirY: number;
  /** Chance to place ahead of the player's movement when moving. */
  aheadBias: number;
  attempts: number;
}

/**
 * Picks a point in a band just outside the visible rectangle, by casting a
 * ray from the view centre and taking where it crosses the band. Rejects
 * blocked points (obstacles) and retries. Returns false if every attempt failed.
 *
 * Guarantee: the point is at least `margin + radius` outside the view on its
 * crossing axis, so the whole body starts off-screen.
 */
export function findSpawnPoint(
  p: PlacementParams,
  rng: Random,
  blocked: (x: number, y: number, r: number) => boolean,
  out: Vec2,
): boolean {
  const cx = (p.view.minX + p.view.maxX) / 2;
  const cy = (p.view.minY + p.view.maxY) / 2;
  const halfW = (p.view.maxX - p.view.minX) / 2;
  const halfH = (p.view.maxY - p.view.minY) / 2;
  const moving = p.dirX !== 0 || p.dirY !== 0;
  const heading = Math.atan2(p.dirY, p.dirX);

  for (let i = 0; i < p.attempts; i++) {
    const angle = moving && rng.chance(p.aheadBias) ? heading + rng.range(-0.9, 0.9) : rng.range(0, Math.PI * 2);
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    const extra = p.margin + p.radius + rng.range(0, p.band);
    const hx = halfW + extra;
    const hy = halfH + extra;
    const tx = Math.abs(ux) > 1e-9 ? hx / Math.abs(ux) : Infinity;
    const ty = Math.abs(uy) > 1e-9 ? hy / Math.abs(uy) : Infinity;
    const t = Math.min(tx, ty);
    const x = cx + ux * t;
    const y = cy + uy * t;
    if (blocked(x, y, p.radius)) continue;
    out.x = x;
    out.y = y;
    return true;
  }
  return false;
}
