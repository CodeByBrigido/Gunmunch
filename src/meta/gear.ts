import { STAT_LABEL, type StatId, type StatModifier } from '../combat/stats/StatBlock';
import type { Random } from '../core/Random';

export type GearSlot = 'weapon' | 'armor' | 'helmet' | 'gloves' | 'boots' | 'charm';
export const GEAR_SLOTS: readonly GearSlot[] = ['weapon', 'armor', 'helmet', 'gloves', 'boots', 'charm'];

export type GearRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
export const RARITIES: readonly GearRarity[] = ['common', 'rare', 'epic', 'legendary', 'mythic'];

export interface GearItem {
  uid: number;
  slot: GearSlot;
  rarity: GearRarity;
  level: number;
  /** Which of the slot's six kinds (0–5): name, look and bonus stat. */
  kind: number;
}

/** One of six models per slot. Each adds a small fixed bonus that grows with rarity. */
export interface GearKind {
  name: string;
  /** Icon / look id, unique across all slots. */
  look: string;
  bonus: { stat: StatId; op: 'flat' | 'pct'; value: number };
}

export const GEAR_KINDS: Record<GearSlot, readonly GearKind[]> = {
  weapon: [
    { name: 'Blaster', look: 'blaster', bonus: { stat: 'attack', op: 'flat', value: 1 } },
    { name: 'Carbine', look: 'carbine', bonus: { stat: 'attackSpeed', op: 'pct', value: 0.02 } },
    { name: 'Shotgun', look: 'shotgun', bonus: { stat: 'critDamage', op: 'flat', value: 0.06 } },
    { name: 'Railgun', look: 'railgun', bonus: { stat: 'critChance', op: 'flat', value: 0.015 } },
    { name: 'Saber', look: 'saber', bonus: { stat: 'damage', op: 'pct', value: 0.02 } },
    { name: 'Cannon', look: 'cannon', bonus: { stat: 'attack', op: 'flat', value: 1.5 } },
  ],
  armor: [
    { name: 'Vest', look: 'vest', bonus: { stat: 'defense', op: 'flat', value: 0.01 } },
    { name: 'Plate', look: 'plate', bonus: { stat: 'maxHp', op: 'flat', value: 4 } },
    { name: 'Coat', look: 'coat', bonus: { stat: 'regen', op: 'flat', value: 0.05 } },
    { name: 'Exosuit', look: 'exosuit', bonus: { stat: 'damage', op: 'pct', value: 0.015 } },
    { name: 'Cloak', look: 'cloak', bonus: { stat: 'moveSpeed', op: 'pct', value: 0.01 } },
    { name: 'Hull', look: 'hull', bonus: { stat: 'defense', op: 'flat', value: 0.015 } },
  ],
  helmet: [
    { name: 'Cap', look: 'cap', bonus: { stat: 'xpGain', op: 'pct', value: 0.02 } },
    { name: 'Visor', look: 'visor', bonus: { stat: 'critChance', op: 'flat', value: 0.01 } },
    { name: 'Helm', look: 'helm', bonus: { stat: 'defense', op: 'flat', value: 0.01 } },
    { name: 'Hood', look: 'hood', bonus: { stat: 'pickupRadius', op: 'pct', value: 0.04 } },
    { name: 'Crown', look: 'crown', bonus: { stat: 'xpGain', op: 'pct', value: 0.03 } },
    { name: 'Mask', look: 'mask', bonus: { stat: 'regen', op: 'flat', value: 0.05 } },
  ],
  gloves: [
    { name: 'Gloves', look: 'gloves', bonus: { stat: 'attack', op: 'flat', value: 0.8 } },
    { name: 'Grips', look: 'grips', bonus: { stat: 'critChance', op: 'flat', value: 0.01 } },
    { name: 'Gauntlets', look: 'gauntlets', bonus: { stat: 'defense', op: 'flat', value: 0.008 } },
    { name: 'Claws', look: 'claws', bonus: { stat: 'critDamage', op: 'flat', value: 0.06 } },
    { name: 'Wraps', look: 'wraps', bonus: { stat: 'moveSpeed', op: 'pct', value: 0.01 } },
    { name: 'Fists', look: 'fists', bonus: { stat: 'damage', op: 'pct', value: 0.02 } },
  ],
  boots: [
    { name: 'Sneakers', look: 'sneakers', bonus: { stat: 'pickupRadius', op: 'pct', value: 0.04 } },
    { name: 'Treads', look: 'treads', bonus: { stat: 'defense', op: 'flat', value: 0.008 } },
    { name: 'Jets', look: 'jets', bonus: { stat: 'attackSpeed', op: 'pct', value: 0.015 } },
    { name: 'Striders', look: 'striders', bonus: { stat: 'maxHp', op: 'flat', value: 3 } },
    { name: 'Skates', look: 'skates', bonus: { stat: 'moveSpeed', op: 'pct', value: 0.015 } },
    { name: 'Greaves', look: 'greaves', bonus: { stat: 'regen', op: 'flat', value: 0.04 } },
  ],
  charm: [
    { name: 'Bolt', look: 'bolt', bonus: { stat: 'attackSpeed', op: 'pct', value: 0.015 } },
    { name: 'Heart', look: 'heart', bonus: { stat: 'maxHp', op: 'pct', value: 0.02 } },
    { name: 'Core', look: 'core', bonus: { stat: 'damage', op: 'pct', value: 0.02 } },
    { name: 'Seed', look: 'seed', bonus: { stat: 'xpGain', op: 'pct', value: 0.03 } },
    { name: 'Eye', look: 'eye', bonus: { stat: 'critChance', op: 'flat', value: 0.012 } },
    { name: 'Totem', look: 'totem', bonus: { stat: 'defense', op: 'flat', value: 0.01 } },
  ],
};

/** Prefix that names the rarity tier. */
export const RARITY_TITLE: Record<GearRarity, string> = { common: 'Scrap', rare: 'Ion', epic: 'Plasma', legendary: 'Solar', mythic: 'Void' };

export function gearKind(item: Pick<GearItem, 'slot' | 'kind'>): GearKind {
  const list = GEAR_KINDS[item.slot];
  return list[item.kind] ?? list[0]!;
}

interface SlotDef {
  name: string;
  stat: StatId;
  op: 'flat' | 'pct';
  /** Value at level 1, common. */
  base: number;
}

export const SLOT_DEFS: Record<GearSlot, SlotDef> = {
  weapon: { name: 'Weapon', stat: 'damage', op: 'pct', base: 0.06 },
  armor: { name: 'Armor', stat: 'maxHp', op: 'flat', base: 10 },
  helmet: { name: 'Helmet', stat: 'maxHp', op: 'pct', base: 0.04 },
  gloves: { name: 'Gloves', stat: 'attackSpeed', op: 'pct', base: 0.04 },
  boots: { name: 'Boots', stat: 'moveSpeed', op: 'pct', base: 0.03 },
  charm: { name: 'Charm', stat: 'regen', op: 'flat', base: 0.12 },
};

export const RARITY_RULES: Record<GearRarity, { mul: number; maxLevel: number; color: string }> = {
  common: { mul: 1, maxLevel: 10, color: '#a9b4b0' },
  rare: { mul: 1.7, maxLevel: 20, color: '#5aa8e6' },
  epic: { mul: 2.8, maxLevel: 30, color: '#b071e8' },
  legendary: { mul: 4.5, maxLevel: 40, color: '#f0b440' },
  mythic: { mul: 7.5, maxLevel: 50, color: '#ff5d6c' },
};

/** Value grows 15% of the level-1 value per level. */
export function gearValue(item: Pick<GearItem, 'slot' | 'rarity' | 'level'>): number {
  const d = SLOT_DEFS[item.slot];
  return d.base * RARITY_RULES[item.rarity].mul * (1 + 0.15 * (item.level - 1));
}

export function gearName(item: Pick<GearItem, 'slot' | 'rarity' | 'kind'>): string {
  return `${RARITY_TITLE[item.rarity]} ${gearKind(item).name}`;
}

/** Kind bonus value: grows with rarity, not level. */
export function gearBonusValue(item: Pick<GearItem, 'slot' | 'rarity' | 'kind'>): number {
  return gearKind(item).bonus.value * RARITY_RULES[item.rarity].mul;
}

/** Formats a stat amount: "+12% DMG", "+25 HP", "+3% Crit". */
export function statText(stat: StatId, op: 'flat' | 'pct', v: number): string {
  const label = STAT_LABEL[stat];
  if (op === 'pct' || stat === 'critChance' || stat === 'defense' || stat === 'critDamage') return `+${Math.round(v * 100)}% ${label}`;
  if (stat === 'regen' || v < 10) return `+${(Math.round(v * 10) / 10).toString()} ${label}`;
  return `+${Math.round(v)} ${label}`;
}

export function gearBonusText(item: Pick<GearItem, 'slot' | 'rarity' | 'kind'>): string {
  const b = gearKind(item).bonus;
  return statText(b.stat, b.op, gearBonusValue(item));
}

/** "+12% damage", "+25 HP". */
export function gearStatText(item: Pick<GearItem, 'slot' | 'rarity' | 'level'>): string {
  const d = SLOT_DEFS[item.slot];
  return statText(d.stat, d.op, gearValue(item));
}

/** Upgrade cost from `level` to `level + 1`. */
export function gearUpgradeCost(item: Pick<GearItem, 'rarity' | 'level'>): { gold: number; runes: number } {
  const r = RARITIES.indexOf(item.rarity) + 1;
  return { gold: Math.round(40 * item.level * (1 + 0.5 * r)), runes: Math.ceil(item.level * r * 0.8) };
}

export function canUpgradeGear(item: GearItem): boolean {
  return item.level < RARITY_RULES[item.rarity].maxLevel;
}

/** Chest kinds and their rarity odds (weights in RARITIES order). */
export type ChestKind = 'basic' | 'elite' | 'legend';
/**
 * Odds are set so the price ladder makes sense: 5 Elite Crates give five
 * rare-or-better items but a legendary only ~1 time in 20; the Legend Crate
 * costs more and always gives a legendary. Mythic only comes from fusion.
 */
export const CHESTS: Record<ChestKind, { name: string; weights: readonly [number, number, number, number, number] }> = {
  basic: { name: 'Supply Crate', weights: [80, 18, 2, 0, 0] },
  elite: { name: 'Elite Crate', weights: [0, 84, 15, 1, 0] },
  legend: { name: 'Legend Crate', weights: [0, 0, 0, 100, 0] },
};

/** Drop odds per rarity: chance per crate and chance of at least one in `count` crates. */
export function chestOdds(kind: ChestKind, count = 1): { rarity: GearRarity; per: number; atLeast: number }[] {
  const w = CHESTS[kind].weights;
  const total = w.reduce((a, b) => a + b, 0);
  return RARITIES.map((rarity, i) => {
    const per = (w[i] ?? 0) / total;
    return { rarity, per, atLeast: 1 - (1 - per) ** count };
  });
}

/** Copies needed for a fusion: the item itself plus three more of the same slot and rarity. */
export const FUSE_COUNT = 4;

/** Rarity a fusion produces, or undefined at the top rarity. */
export function nextRarity(r: GearRarity): GearRarity | undefined {
  return RARITIES[RARITIES.indexOf(r) + 1];
}

/**
 * The other items that would be used up when fusing `target`: same slot and
 * rarity, unequipped first, then lowest level. Fewer than 3 means no fusion.
 */
export function fusePartners(items: readonly GearItem[], target: GearItem, equippedUids: readonly number[]): GearItem[] {
  return items
    .filter((i) => i.uid !== target.uid && i.slot === target.slot && i.rarity === target.rarity)
    .sort((a, b) => Number(equippedUids.includes(a.uid)) - Number(equippedUids.includes(b.uid)) || a.level - b.level || a.uid - b.uid)
    .slice(0, FUSE_COUNT - 1);
}

export function canFuse(items: readonly GearItem[], target: GearItem, equippedUids: readonly number[]): boolean {
  return nextRarity(target.rarity) !== undefined && fusePartners(items, target, equippedUids).length === FUSE_COUNT - 1;
}

export function rollGear(kind: ChestKind, rng: Random, uid: number): GearItem {
  const w = CHESTS[kind].weights;
  const total = w.reduce((a, b) => a + b, 0);
  let roll = rng.next() * total;
  let rarity: GearRarity = 'common';
  for (let i = 0; i < w.length; i++) {
    roll -= w[i]!;
    if (roll < 0) {
      rarity = RARITIES[i]!;
      break;
    }
  }
  const slot = GEAR_SLOTS[Math.floor(rng.next() * GEAR_SLOTS.length)]!;
  const model = Math.floor(rng.next() * GEAR_KINDS[slot].length);
  return { uid, slot, rarity, level: 1, kind: model };
}

/** Stat modifiers of the equipped items. */
export function gearModifiers(items: readonly GearItem[], equipped: Readonly<Partial<Record<GearSlot, number>>>): StatModifier[] {
  const out: StatModifier[] = [];
  for (const slot of GEAR_SLOTS) {
    const uid = equipped[slot];
    const item = items.find((i) => i.uid === uid);
    if (!item) continue;
    const d = SLOT_DEFS[slot];
    out.push({ stat: d.stat, op: d.op, value: gearValue(item), source: `gear:${slot}` });
    const b = gearKind(item).bonus;
    out.push({ stat: b.stat, op: b.op, value: gearBonusValue(item), source: `gear:${slot}:kind` });
  }
  return out;
}

/** Sort for the bag: rarity desc, then level desc. */
export function compareGear(a: GearItem, b: GearItem): number {
  return RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity) || b.level - a.level || a.uid - b.uid;
}
