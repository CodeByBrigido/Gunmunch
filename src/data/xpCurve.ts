/**
 * XP curve (owner request): every level costs 30% more than the one before.
 * Level 1→2 costs `XP_CURVE.base`; level L→L+1 costs base × growth^(L−1).
 */
export const XP_CURVE = { base: 7, growth: 1.3 } as const;

/** XP needed to go from `level` to `level + 1`. */
export function xpToNextLevel(level: number): number {
  return Math.round(XP_CURVE.base * XP_CURVE.growth ** (level - 1));
}
