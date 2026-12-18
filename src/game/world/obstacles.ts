import type { PropId } from '../../data/biomes';
import type { Rect, Vec2 } from '../types';

/**
 * A static collider placed by the world generator. Boxes are axis-aligned
 * (centre + half extents); circles use `r`. Unused fields are 0.
 */
export interface Obstacle {
  shape: 'circle' | 'box';
  x: number;
  y: number;
  r: number;
  hw: number;
  hh: number;
  prop: PropId;
  variant: number;
}

/** Bounding box of an obstacle, grown by `pad` on every side. */
export function obstacleBounds(o: Obstacle, pad: number, out: Rect): Rect {
  const ex = (o.shape === 'circle' ? o.r : o.hw) + pad;
  const ey = (o.shape === 'circle' ? o.r : o.hh) + pad;
  out.minX = o.x - ex;
  out.maxX = o.x + ex;
  out.minY = o.y - ey;
  out.maxY = o.y + ey;
  return out;
}

export function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.minX < b.maxX && a.maxX > b.minX && a.minY < b.maxY && a.maxY > b.minY;
}

/** True if a circle at (x, y) with radius r overlaps the obstacle. */
export function circleOverlaps(x: number, y: number, r: number, o: Obstacle): boolean {
  if (o.shape === 'circle') {
    const rr = r + o.r;
    const dx = x - o.x;
    const dy = y - o.y;
    return dx * dx + dy * dy < rr * rr;
  }
  const cx = Math.max(o.x - o.hw, Math.min(x, o.x + o.hw));
  const cy = Math.max(o.y - o.hh, Math.min(y, o.y + o.hh));
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy < r * r;
}

/**
 * Pushes a moving circle out of an obstacle along the shortest path.
 * Because only the penetrating component is removed, movement along the
 * obstacle's surface is kept: the circle slides instead of sticking.
 * Returns true if a push happened.
 */
export function pushCircleOut(pos: Vec2, r: number, o: Obstacle): boolean {
  if (o.shape === 'circle') {
    const dx = pos.x - o.x;
    const dy = pos.y - o.y;
    const rr = r + o.r;
    const d2 = dx * dx + dy * dy;
    if (d2 >= rr * rr) return false;
    const d = Math.sqrt(d2);
    if (d > 1e-6) {
      const k = (rr - d) / d;
      pos.x += dx * k;
      pos.y += dy * k;
    } else {
      pos.x += rr;
    }
    return true;
  }

  const minX = o.x - o.hw;
  const maxX = o.x + o.hw;
  const minY = o.y - o.hh;
  const maxY = o.y + o.hh;
  const cx = Math.max(minX, Math.min(pos.x, maxX));
  const cy = Math.max(minY, Math.min(pos.y, maxY));
  const dx = pos.x - cx;
  const dy = pos.y - cy;
  const d2 = dx * dx + dy * dy;
  if (d2 >= r * r) return false;

  if (d2 > 1e-12) {
    // Centre outside the box: push away from the closest point.
    const d = Math.sqrt(d2);
    const k = (r - d) / d;
    pos.x += dx * k;
    pos.y += dy * k;
    return true;
  }

  // Centre inside the box: leave through the nearest face.
  const left = pos.x - minX;
  const right = maxX - pos.x;
  const top = pos.y - minY;
  const bottom = maxY - pos.y;
  const m = Math.min(left, right, top, bottom);
  if (m === left) pos.x = minX - r;
  else if (m === right) pos.x = maxX + r;
  else if (m === top) pos.y = minY - r;
  else pos.y = maxY + r;
  return true;
}
