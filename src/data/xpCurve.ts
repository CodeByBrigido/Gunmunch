/** XP needed to go from `level` to `level + 1`. Tuned for fast early levels. */
export function xpToNextLevel(level: number): number {
  return Math.round(3 + 2 * level + Math.pow(level, 1.45));
}
