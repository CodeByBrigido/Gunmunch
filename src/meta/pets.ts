import type { StatModifier } from '../combat/stats/StatBlock';
import { PET_MAX_LEVEL, PETS, petUpgradeCost, type PetId } from '../data/pets';
import type { SaveData } from '../persistence/SaveRepository';
import { countQuest } from './quests';

/** Pets in the save: level per owned pet, and the one that follows the hero. */

export function petLevel(save: Readonly<SaveData>, id: PetId): number {
  return save.pets.levels[id] ?? 0;
}

/** The pet brought into runs, or null. */
export function activePet(save: Readonly<SaveData>): { id: PetId; level: number } | null {
  const id = save.pets.active;
  if (!id) return null;
  const level = petLevel(save, id);
  return level > 0 ? { id, level } : null;
}

export function unlockPet(save: SaveData, id: PetId): boolean {
  const def = PETS[id];
  if (petLevel(save, id) > 0 || save.wallet.gems < def.price) return false;
  save.wallet.gems -= def.price;
  save.pets.levels[id] = 1;
  save.pets.active = id;
  return true;
}

export function canUpgradePet(save: Readonly<SaveData>, id: PetId): boolean {
  const lv = petLevel(save, id);
  return lv > 0 && lv < PET_MAX_LEVEL && save.wallet.gold >= petUpgradeCost(lv);
}

export function upgradePet(save: SaveData, id: PetId): boolean {
  if (!canUpgradePet(save, id)) return false;
  const lv = petLevel(save, id);
  save.wallet.gold -= petUpgradeCost(lv);
  save.pets.levels[id] = lv + 1;
  countQuest(save.quests, 'upgrades', 1);
  return true;
}

export function setActivePet(save: SaveData, id: PetId): void {
  if (petLevel(save, id) > 0) save.pets.active = id;
}

/** The active pet's permanent bonus. */
export function petModifiers(save: Readonly<SaveData>): StatModifier[] {
  const p = activePet(save);
  if (!p) return [];
  const b = PETS[p.id].bonus;
  return [{ stat: b.stat, op: b.op, value: b.perLevel * p.level, source: `pet:${p.id}` }];
}
