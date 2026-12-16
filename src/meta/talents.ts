import type { StatId, StatModifier } from '../combat/stats/StatBlock';

export type TalentBranch = 'offense' | 'defense' | 'utility';
export const TALENT_BRANCHES: readonly TalentBranch[] = ['offense', 'defense', 'utility'];

/** Talents that boost rewards instead of a run stat. */
export type MetaBonus = 'goldPct' | 'xpPct';

export interface TalentDef {
  id: string;
  branch: TalentBranch;
  /** 0-based row in the tree. */
  tier: number;
  name: string;
  icon: string;
  effect: { stat: StatId; op: 'flat' | 'pct' } | { meta: MetaBonus };
  perLevel: number;
  maxLevel: number;
}

/** Account level needed to open each tier. */
export const TIER_LEVELS = [1, 3, 6, 10] as const;

export const TALENTS: readonly TalentDef[] = [
  { id: 'sharpRounds', branch: 'offense', tier: 0, name: 'Sharp Rounds', icon: 'sword', effect: { stat: 'damage', op: 'pct' }, perLevel: 0.03, maxLevel: 5 },
  { id: 'quickHands', branch: 'offense', tier: 1, name: 'Quick Hands', icon: 'bolt', effect: { stat: 'attackSpeed', op: 'pct' }, perLevel: 0.03, maxLevel: 5 },
  { id: 'overcharge', branch: 'offense', tier: 2, name: 'Overcharge', icon: 'flame', effect: { stat: 'damage', op: 'pct' }, perLevel: 0.05, maxLevel: 5 },
  { id: 'rapidFire', branch: 'offense', tier: 3, name: 'Rapid Fire', icon: 'bolt', effect: { stat: 'attackSpeed', op: 'pct' }, perLevel: 0.05, maxLevel: 5 },
  { id: 'toughness', branch: 'defense', tier: 0, name: 'Toughness', icon: 'heart', effect: { stat: 'maxHp', op: 'flat' }, perLevel: 6, maxLevel: 5 },
  { id: 'vitality', branch: 'defense', tier: 1, name: 'Vitality', icon: 'plus', effect: { stat: 'regen', op: 'flat' }, perLevel: 0.1, maxLevel: 5 },
  { id: 'plating', branch: 'defense', tier: 2, name: 'Plating', icon: 'shield', effect: { stat: 'maxHp', op: 'pct' }, perLevel: 0.04, maxLevel: 5 },
  { id: 'bulwark', branch: 'defense', tier: 3, name: 'Bulwark', icon: 'heart', effect: { stat: 'maxHp', op: 'flat' }, perLevel: 12, maxLevel: 5 },
  { id: 'fleetFoot', branch: 'utility', tier: 0, name: 'Fleet Foot', icon: 'boot', effect: { stat: 'moveSpeed', op: 'pct' }, perLevel: 0.02, maxLevel: 5 },
  { id: 'scavenger', branch: 'utility', tier: 1, name: 'Scavenger', icon: 'coin', effect: { meta: 'goldPct' }, perLevel: 0.05, maxLevel: 5 },
  { id: 'veteran', branch: 'utility', tier: 2, name: 'Veteran', icon: 'star', effect: { meta: 'xpPct' }, perLevel: 0.05, maxLevel: 5 },
  { id: 'magnetism', branch: 'utility', tier: 3, name: 'Magnetism', icon: 'magnet', effect: { stat: 'pickupRadius', op: 'pct' }, perLevel: 0.04, maxLevel: 5 },
];

export function findTalent(id: string): TalentDef | undefined {
  return TALENTS.find((t) => t.id === id);
}

/** Gold to go from `level` to `level + 1`. */
export function talentCost(def: TalentDef, level: number): number {
  return Math.round(80 * (def.tier + 1) * (level + 1) ** 1.35);
}

export type TalentLevels = Readonly<Record<string, number>>;

export type TalentState = 'locked' | 'open' | 'maxed';

/** Open when the tier's account level is met and the node above (same branch) has a level. */
export function talentState(def: TalentDef, levels: TalentLevels, accountLevel: number): TalentState {
  const lv = levels[def.id] ?? 0;
  if (lv >= def.maxLevel) return 'maxed';
  if (accountLevel < TIER_LEVELS[def.tier]!) return 'locked';
  if (def.tier === 0) return 'open';
  const above = TALENTS.find((t) => t.branch === def.branch && t.tier === def.tier - 1);
  return above && (levels[above.id] ?? 0) > 0 ? 'open' : 'locked';
}

export function talentModifiers(levels: TalentLevels): StatModifier[] {
  const out: StatModifier[] = [];
  for (const t of TALENTS) {
    const lv = levels[t.id] ?? 0;
    if (lv <= 0 || !('stat' in t.effect)) continue;
    out.push({ stat: t.effect.stat, op: t.effect.op, value: t.perLevel * lv, source: `talent:${t.id}` });
  }
  return out;
}

export function talentMetaBonus(levels: TalentLevels, bonus: MetaBonus): number {
  let sum = 0;
  for (const t of TALENTS) if ('meta' in t.effect && t.effect.meta === bonus) sum += t.perLevel * (levels[t.id] ?? 0);
  return sum;
}

export function talentEffectText(def: TalentDef, level: number): string {
  const v = def.perLevel * Math.max(level, 1);
  if ('meta' in def.effect) return `+${Math.round(v * 100)}% ${def.effect.meta === 'goldPct' ? 'gold' : 'XP'}`;
  const label = { damage: 'DMG', maxHp: 'HP', attackSpeed: 'SPD', moveSpeed: 'MOVE', regen: 'REGEN', pickupRadius: 'PICKUP' }[def.effect.stat];
  if (def.effect.op === 'pct') return `+${Math.round(v * 100)}% ${label}`;
  return `+${def.effect.stat === 'regen' ? v.toFixed(1) : Math.round(v)} ${label}`;
}
