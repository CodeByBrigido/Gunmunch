/** Owner request: every level costs 30% more XP than the previous curve. */
export const XP_CURVE_MUL = 1.3;

/** XP needed to go from `level` to `level + 1`. Tuned for fast early levels. */
export function xpToNextLevel(level: number): number {
  return Math.round((3 + 1.5 * level + level ** 1.3) * XP_CURVE_MUL);
}
