/** XP crystal tiers: bigger crystals carry more XP (and appear when crystals merge). */
export const XP_TIERS = [
  { minValue: 1, radius: 6 },
  { minValue: 5, radius: 8 },
  { minValue: 20, radius: 10 },
] as const;

export const PICKUP_RULES = {
  /** Max XP crystals on the ground; beyond it, new XP merges into existing crystals. */
  maxXpCrystals: 300,
  /** When a crystal is first attracted it hops slightly away (units/s, negative = away)... */
  magnetStartSpeed: -110,
  /** ...then accelerates toward the player (units/s²)... */
  magnetAcceleration: 1500,
  /** ...up to this speed, always faster than the player can run. */
  magnetMaxSpeed: 700,
  /** Medkit heal, as a share of max HP. */
  medkitHeal: 0.3,
} as const;

/** Supply caches: what they drop, and the drop effects. */
export const CACHE_RULES = {
  /** Drop weights. Medkits are skipped while the player is above `medkitBelowHp`. */
  drops: { medkit: 35, magnet: 35, bomb: 30 },
  medkitBelowHp: 0.8,
  /** Bomb: damage to every enemy on screen = base + perLevel × player level. */
  bombDamage: 50,
  bombDamagePerLevel: 8,
  bombKnockback: 420,
} as const;

export function xpTier(value: number): number {
  let tier = 0;
  for (let i = 0; i < XP_TIERS.length; i++) if (value >= XP_TIERS[i]!.minValue) tier = i;
  return tier;
}
