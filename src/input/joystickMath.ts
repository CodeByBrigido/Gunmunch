import type { Vec2 } from '../game/types';

export interface StickTuning {
  /** Max knob travel from the base, in CSS pixels. */
  radius: number;
  /** Fraction of the radius ignored around the centre. */
  deadZone: number;
  /** Fraction of the radius at which full speed is reached. */
  fullAt: number;
}

export const DEFAULT_STICK: StickTuning = { radius: 56, deadZone: 0.12, fullAt: 0.55 };

/**
 * Converts a finger offset from the stick base (CSS px) into a move vector
 * with length in [0, 1]. Free 360° analog direction; speed ramps from the
 * dead zone up to `fullAt`, then stays at 1.
 */
export function stickVector(dx: number, dy: number, t: StickTuning, out: Vec2): Vec2 {
  const dist = Math.hypot(dx, dy);
  const dead = t.deadZone * t.radius;
  if (dist <= dead || dist === 0) {
    out.x = 0;
    out.y = 0;
    return out;
  }
  const full = t.fullAt * t.radius;
  const magnitude = Math.min(1, (dist - dead) / Math.max(1e-6, full - dead));
  out.x = (dx / dist) * magnitude;
  out.y = (dy / dist) * magnitude;
  return out;
}

/**
 * Floating stick: when the finger goes past the radius, the base is dragged
 * along behind it, so changing direction never needs a long swipe back.
 */
export function followBase(base: Vec2, fingerX: number, fingerY: number, radius: number): void {
  const dx = fingerX - base.x;
  const dy = fingerY - base.y;
  const dist = Math.hypot(dx, dy);
  if (dist > radius) {
    const k = (dist - radius) / dist;
    base.x += dx * k;
    base.y += dy * k;
  }
}
