/**
 * Account level: fed by the Battle XP every run earns. Each level gives
 * gems and opens talent tiers.
 */
export const ACCOUNT_RULES = {
  baseXp: 120,
  xpPerLevel: 80,
  gemsPerLevel: 25,
  maxLevel: 60,
} as const;

export function accountXpToNext(level: number): number {
  return ACCOUNT_RULES.baseXp + ACCOUNT_RULES.xpPerLevel * (level - 1);
}

export interface AccountState {
  level: number;
  xp: number;
}

/** Adds XP, levels up as needed. Returns the levels gained. */
export function addAccountXp(acc: AccountState, amount: number): number {
  acc.xp += Math.max(0, Math.floor(amount));
  let gained = 0;
  while (acc.level < ACCOUNT_RULES.maxLevel && acc.xp >= accountXpToNext(acc.level)) {
    acc.xp -= accountXpToNext(acc.level);
    acc.level++;
    gained++;
  }
  if (acc.level >= ACCOUNT_RULES.maxLevel) acc.xp = 0;
  return gained;
}
