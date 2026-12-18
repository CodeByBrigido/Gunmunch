import { STAT_LABEL, type StatId, type StatModifier } from '../combat/stats/StatBlock';

/**
 * One talent tree. Rows alternate in width (2-3-2-4-3-2-4-3-2-1) so the tree
 * splits and merges: a node opens once every parent has at least one level,
 * so converging nodes need both paths above them.
 */

/** Talents that boost rewards instead of a run stat. */
export type MetaBonus = 'goldPct' | 'xpPct';

export interface TalentDef {
  id: string;
  /** 0-based row in the tree. */
  row: number;
  /** Horizontal position, 0–1. */
  x: number;
  /** Nodes that must each have a level before this one opens. */
  parents: readonly string[];
  name: string;
  icon: string;
  effect: { stat: StatId; op: 'flat' | 'pct' } | { meta: MetaBonus };
  perLevel: number;
  maxLevel: number;
}

/** Account level needed to open each row. */
export const ROW_LEVELS = [1, 2, 3, 4, 6, 8, 10, 12, 15, 18] as const;

type Raw = [id: string, x: number, parents: string, name: string, icon: string, effect: TalentDef['effect'], perLevel: number, maxLevel?: number];
const s = (stat: StatId, op: 'flat' | 'pct' = 'flat'): TalentDef['effect'] => ({ stat, op });

const ROWS: readonly (readonly Raw[])[] = [
  [
    ['sharpRounds', 0.3, '', 'Sharp Rounds', 't_damage', s('damage', 'pct'), 0.02],
    ['toughness', 0.7, '', 'Toughness', 't_hp', s('maxHp'), 5],
  ],
  [
    ['quickHands', 0.12, 'sharpRounds', 'Quick Hands', 't_rate', s('attackSpeed', 'pct'), 0.02],
    ['keenEye', 0.5, 'sharpRounds toughness', 'Keen Eye', 't_crit', s('critChance'), 0.01],
    ['recovery', 0.88, 'toughness', 'Recovery', 't_regen', s('regen'), 0.08],
  ],
  [
    ['hardHitter', 0.3, 'quickHands keenEye', 'Hard Hitter', 't_atk', s('attack'), 1],
    ['plating', 0.7, 'keenEye recovery', 'Plating', 't_def', s('defense'), 0.015],
  ],
  [
    ['overcharge', 0.1, 'hardHitter', 'Overcharge', 't_damage', s('damage', 'pct'), 0.03],
    ['lethalEdge', 0.37, 'hardHitter', 'Lethal Edge', 't_critdmg', s('critDamage'), 0.08],
    ['vitality', 0.63, 'plating', 'Vitality', 't_hp', s('maxHp', 'pct'), 0.03],
    ['fleetFoot', 0.9, 'plating', 'Fleet Foot', 't_speed', s('moveSpeed', 'pct'), 0.02],
  ],
  [
    ['rapidFire', 0.2, 'overcharge lethalEdge', 'Rapid Fire', 't_rate', s('attackSpeed', 'pct'), 0.03],
    ['scholar', 0.5, 'lethalEdge vitality', 'Scholar', 't_xp', s('xpGain', 'pct'), 0.04],
    ['bulwark', 0.8, 'vitality fleetFoot', 'Bulwark', 't_hp', s('maxHp'), 10],
  ],
  [
    ['precision', 0.3, 'rapidFire scholar', 'Precision', 't_crit', s('critChance'), 0.015],
    ['ironSkin', 0.7, 'scholar bulwark', 'Iron Skin', 't_def', s('defense'), 0.02],
  ],
  [
    ['executioner', 0.1, 'precision', 'Executioner', 't_critdmg', s('critDamage'), 0.1],
    ['brutal', 0.37, 'precision', 'Brutal', 't_atk', s('attack'), 1.5],
    ['secondWind', 0.63, 'ironSkin', 'Second Wind', 't_regen', s('regen'), 0.12],
    ['magnetism', 0.9, 'ironSkin', 'Magnetism', 't_magnet', s('pickupRadius', 'pct'), 0.05],
  ],
  [
    ['overdrive', 0.2, 'executioner brutal', 'Overdrive', 't_damage', s('damage', 'pct'), 0.04],
    ['scavenger', 0.5, 'brutal secondWind', 'Scavenger', 't_gold', { meta: 'goldPct' }, 0.05],
    ['juggernaut', 0.8, 'secondWind magnetism', 'Juggernaut', 't_hp', s('maxHp', 'pct'), 0.04],
  ],
  [
    ['deadeye', 0.3, 'overdrive scavenger', 'Deadeye', 't_crit', s('critChance'), 0.02],
    ['fortress', 0.7, 'scavenger juggernaut', 'Fortress', 't_def', s('defense'), 0.02],
  ],
  [['apex', 0.5, 'deadeye fortress', 'Apex', 't_apex', s('damage', 'pct'), 0.05, 3]],
];

export const TALENTS: readonly TalentDef[] = ROWS.flatMap((row, r) =>
  row.map(([id, x, parents, name, icon, effect, perLevel, maxLevel]) => ({
    id,
    row: r,
    x,
    parents: parents ? parents.split(' ') : [],
    name,
    icon,
    effect,
    perLevel,
    maxLevel: maxLevel ?? 5,
  })),
);

export const TALENT_ROWS = ROWS.length;

export function findTalent(id: string): TalentDef | undefined {
  return TALENTS.find((t) => t.id === id);
}

/** Gold to go from `level` to `level + 1`. */
export function talentCost(def: TalentDef, level: number): number {
  return Math.round(60 * (def.row + 1) * (level + 1) ** 1.35);
}

export type TalentLevels = Readonly<Record<string, number>>;

export type TalentState = 'locked' | 'open' | 'maxed';

/** Open when the row's account level is met and every parent has a level. */
export function talentState(def: TalentDef, levels: TalentLevels, accountLevel: number): TalentState {
  const lv = levels[def.id] ?? 0;
  if (lv >= def.maxLevel) return 'maxed';
  if (accountLevel < ROW_LEVELS[def.row]!) return 'locked';
  return def.parents.every((p) => (levels[p] ?? 0) > 0) ? 'open' : 'locked';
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
  if ('meta' in def.effect) return `+${Math.round(v * 100)}% ${def.effect.meta === 'goldPct' ? 'Gold' : 'Account XP'}`;
  const { stat, op } = def.effect;
  const label = STAT_LABEL[stat];
  if (op === 'pct' || stat === 'critChance' || stat === 'critDamage' || stat === 'defense') return `+${(Math.round(v * 1000) / 10).toString()}% ${label}`;
  return `+${(Math.round(v * 10) / 10).toString()} ${label}`;
}

/** Talent tree before Phase 8 (12 nodes in 3 branches): used only to refund it. */
const OLD_TIERS: Readonly<Record<string, number>> = {
  sharpRounds: 0, quickHands: 1, overcharge: 2, rapidFire: 3,
  toughness: 0, vitality: 1, plating: 2, bulwark: 3,
  fleetFoot: 0, scavenger: 1, veteran: 2, magnetism: 3,
};

/** Gold spent on the old tree, refunded when it is reset. */
export function oldTreeRefund(levels: TalentLevels): number {
  let gold = 0;
  for (const [id, lv] of Object.entries(levels)) {
    const tier = OLD_TIERS[id];
    if (tier === undefined) continue;
    for (let l = 0; l < lv; l++) gold += Math.round(80 * (tier + 1) * (l + 1) ** 1.35);
  }
  return gold;
}

/** Current tree layout version, stored in the save. */
export const TALENT_TREE_VERSION = 2;
