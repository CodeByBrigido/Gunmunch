import type { StatId, StatModifier } from '../combat/stats/StatBlock';
import type { Random } from '../core/Random';

export type GearSlot = 'weapon' | 'armor' | 'helmet' | 'gloves' | 'boots' | 'charm';
export const GEAR_SLOTS: readonly GearSlot[] = ['weapon', 'armor', 'helmet', 'gloves', 'boots', 'charm'];

export type GearRarity = 'common' | 'rare' | 'epic' | 'legendary';
export const RARITIES: readonly GearRarity[] = ['common', 'rare', 'epic', 'legendary'];

export interface GearItem {
  uid: number;
  slot: GearSlot;
  rarity: GearRarity;
  level: number;
}

interface SlotDef {
  name: string;
  /** One name per rarity. */
  names: readonly [string, string, string, string];
  stat: StatId;
  op: 'flat' | 'pct';
  /** Value at level 1, common. */
  base: number;
}

export const SLOT_DEFS: Record<GearSlot, SlotDef> = {
  weapon: { name: 'Weapon', names: ['Scrap Blaster', 'Ion Carbine', 'Plasma Lance', 'Sunbreaker'], stat: 'damage', op: 'pct', base: 0.06 },
  armor: { name: 'Armor', names: ['Padded Vest', 'Kevlar Rig', 'Aegis Plate', 'Titan Shell'], stat: 'maxHp', op: 'flat', base: 10 },
  helmet: { name: 'Helmet', names: ['Hard Hat', 'Visor Helm', 'Recon Crown', 'Halo of Dawn'], stat: 'maxHp', op: 'pct', base: 0.04 },
  gloves: { name: 'Gloves', names: ['Work Gloves', 'Grip Gauntlets', 'Pulse Grips', 'Hands of Haste'], stat: 'attackSpeed', op: 'pct', base: 0.04 },
  boots: { name: 'Boots', names: ['Old Sneakers', 'Trail Boots', 'Jet Treads', 'Stormstriders'], stat: 'moveSpeed', op: 'pct', base: 0.03 },
  charm: { name: 'Charm', names: ['Lucky Bolt', 'Heart Chip', 'Vital Core', 'Phoenix Seed'], stat: 'regen', op: 'flat', base: 0.12 },
};

export const RARITY_RULES: Record<GearRarity, { mul: number; maxLevel: number; color: string }> = {
  common: { mul: 1, maxLevel: 10, color: '#a9b4b0' },
  rare: { mul: 1.7, maxLevel: 20, color: '#5aa8e6' },
  epic: { mul: 2.8, maxLevel: 30, color: '#b071e8' },
  legendary: { mul: 4.5, maxLevel: 40, color: '#f0b440' },
};

/** Value grows 15% of the level-1 value per level. */
export function gearValue(item: Pick<GearItem, 'slot' | 'rarity' | 'level'>): number {
  const d = SLOT_DEFS[item.slot];
  return d.base * RARITY_RULES[item.rarity].mul * (1 + 0.15 * (item.level - 1));
}

export function gearName(item: Pick<GearItem, 'slot' | 'rarity'>): string {
  return SLOT_DEFS[item.slot].names[RARITIES.indexOf(item.rarity)]!;
}

/** "+12% damage", "+25 HP". */
export function gearStatText(item: Pick<GearItem, 'slot' | 'rarity' | 'level'>): string {
  const d = SLOT_DEFS[item.slot];
  const v = gearValue(item);
  const label = { damage: 'DMG', maxHp: 'HP', attackSpeed: 'SPD', moveSpeed: 'MOVE', regen: 'REGEN', pickupRadius: 'PICKUP' }[d.stat];
  return d.op === 'pct' ? `+${Math.round(v * 100)}% ${label}` : `+${d.stat === 'regen' ? v.toFixed(1) : Math.round(v)} ${label}`;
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
export const CHESTS: Record<ChestKind, { name: string; weights: readonly [number, number, number, number] }> = {
  basic: { name: 'Supply Crate', weights: [78, 19, 3, 0] },
  elite: { name: 'Elite Crate', weights: [0, 68, 28, 4] },
  legend: { name: 'Mythic Crate', weights: [0, 0, 70, 30] },
};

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
  return { uid, slot, rarity, level: 1 };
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
  }
  return out;
}

/** Sort for the bag: rarity desc, then level desc. */
export function compareGear(a: GearItem, b: GearItem): number {
  return RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity) || b.level - a.level || a.uid - b.uid;
}
