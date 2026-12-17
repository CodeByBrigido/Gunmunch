import type { SaveData } from '../persistence/SaveRepository';
import { GEAR_SLOTS, RARITY_RULES, type GearSlot } from './gear';

/** What the hero wears: per slot the kind index and rarity colour, or null when empty. */
export type HeroLook = Record<GearSlot, { kind: number; rim: string } | null>;

export function heroLook(save: Readonly<SaveData>): HeroLook {
  const out = {} as HeroLook;
  for (const slot of GEAR_SLOTS) {
    const uid = save.gear.equipped[slot];
    const item = save.gear.items.find((i) => i.uid === uid);
    out[slot] = item ? { kind: item.kind, rim: RARITY_RULES[item.rarity].color } : null;
  }
  return out;
}

/** Main colour of each kind, by slot (index = kind). Shared by icons, portrait and sprite. */
export const KIND_COLORS: Record<GearSlot, readonly string[]> = {
  weapon: ['#8fa3ad', '#6f8a5a', '#a0703f', '#5aa8e6', '#ff6a8a', '#7a6a8a'],
  armor: ['#5f8a6a', '#8fa3ad', '#8a6040', '#4f7fa8', '#6a4f8a', '#a8893f'],
  helmet: ['#d95f54', '#2c4652', '#8fa3ad', '#4f6a4a', '#ffd45e', '#e8eef0'],
  gloves: ['#a0703f', '#4a5a62', '#8fa3ad', '#6a4f8a', '#d9c39a', '#c9655a'],
  boots: ['#e8eef0', '#4a5a62', '#5aa8e6', '#8a6040', '#ff8a3d', '#8fa3ad'],
  charm: ['#ffd45e', '#ff5d6c', '#72c4a0', '#9dd36a', '#7fe3ff', '#b57bff'],
};

export function kindColor(slot: GearSlot, kind: number): string {
  const list = KIND_COLORS[slot];
  return list[kind] ?? list[0]!;
}
