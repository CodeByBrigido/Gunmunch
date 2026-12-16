/** XP crystal tiers: bigger crystals carry more XP (and appear when crystals merge). */
export const XP_TIERS = [
  { minValue: 1, radius: 6 },
  { minValue: 5, radius: 8 },
  { minValue: 20, radius: 10 },
] as const;

export const PICKUP_RULES = {
  /** Max XP crystals on the ground; beyond it, new XP merges into existing crystals. */
  maxXpCrystals: 300,
  /** Speed of a crystal flying to the player. */
  magnetSpeed: 520,
} as const;

export function xpTier(value: number): number {
  let tier = 0;
  for (let i = 0; i < XP_TIERS.length; i++) if (value >= XP_TIERS[i]!.minValue) tier = i;
  return tier;
}
