import type { StatId } from '../combat/stats/StatBlock';

/**
 * Passive skills offered on level-up. Each level adds the same modifier.
 * Passives will also satisfy weapon evolution recipes (post-MVP).
 */
export type PassiveId = 'powerCore' | 'rapidTrigger' | 'armorPlating' | 'sprintBoots' | 'magnetCoil' | 'nanoRepair';

export interface PassiveDef {
  id: PassiveId;
  name: string;
  /** Short effect text per level, shown on the card. */
  effect: string;
  stat: StatId;
  op: 'flat' | 'pct';
  valuePerLevel: number;
  maxLevel: number;
  /** Relative chance to be offered. */
  weight: number;
}

export const PASSIVES: Record<PassiveId, PassiveDef> = {
  powerCore: { id: 'powerCore', name: 'Power Core', effect: '+12% damage', stat: 'damage', op: 'pct', valuePerLevel: 0.12, maxLevel: 5, weight: 10 },
  rapidTrigger: { id: 'rapidTrigger', name: 'Rapid Trigger', effect: '+10% attack speed', stat: 'attackSpeed', op: 'pct', valuePerLevel: 0.1, maxLevel: 5, weight: 10 },
  armorPlating: { id: 'armorPlating', name: 'Armor Plating', effect: '+20 max HP', stat: 'maxHp', op: 'flat', valuePerLevel: 20, maxLevel: 5, weight: 9 },
  sprintBoots: { id: 'sprintBoots', name: 'Sprint Boots', effect: '+7% move speed', stat: 'moveSpeed', op: 'pct', valuePerLevel: 0.07, maxLevel: 5, weight: 8 },
  magnetCoil: { id: 'magnetCoil', name: 'Magnet Coil', effect: '+25% pickup radius', stat: 'pickupRadius', op: 'pct', valuePerLevel: 0.25, maxLevel: 5, weight: 7 },
  nanoRepair: { id: 'nanoRepair', name: 'Nano Repair', effect: '+0.4 HP per second', stat: 'regen', op: 'flat', valuePerLevel: 0.4, maxLevel: 5, weight: 7 },
};

export const PASSIVE_IDS = Object.keys(PASSIVES) as PassiveId[];
