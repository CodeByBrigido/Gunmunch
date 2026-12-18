/**
 * Companion pets (Phase 11). One pet follows the hero in every run and uses
 * its ability on its own; it also gives a small permanent stat bonus that
 * grows with its level. Pets are unlocked with gems and levelled with gold
 * in the hub (src/meta/pets.ts). All names and art are original.
 */
import type { StatId } from '../combat/stats/StatBlock';

export type PetId = 'sparky' | 'mossy' | 'magpie' | 'ember' | 'frosty' | 'brutus';
/** zap: lightning at the nearest enemy · heal: restores HP · fetch: pulls crystals · fireball: exploding shot · chill: freezing burst · charge: dashes through enemies. */
export type PetAbility = 'zap' | 'heal' | 'fetch' | 'fireball' | 'chill' | 'charge';

export interface PetDef {
  id: PetId;
  name: string;
  ability: PetAbility;
  /** Ability line for the hub, `{v}` is the level-dependent value. */
  text: string;
  /** Main colour (portrait ring, effects). */
  color: string;
  /** Gems to unlock (0 = owned from the start). */
  price: number;
  /** Permanent bonus while this pet is the active one: value per level. */
  bonus: { stat: StatId; op: 'flat' | 'pct'; perLevel: number };
}

export const PET_MAX_LEVEL = 10;

export const PETS: Record<PetId, PetDef> = {
  sparky: {
    id: 'sparky',
    name: 'Sparky',
    ability: 'zap',
    text: 'Zaps the nearest enemy for {v} damage.',
    color: '#7fd3ff',
    price: 0,
    bonus: { stat: 'attackSpeed', op: 'pct', perLevel: 0.01 },
  },
  mossy: {
    id: 'mossy',
    name: 'Mossy',
    ability: 'heal',
    text: 'Heals {v} of your HP every few seconds.',
    color: '#7ddc7a',
    price: 250,
    bonus: { stat: 'maxHp', op: 'flat', perLevel: 4 },
  },
  magpie: {
    id: 'magpie',
    name: 'Pip',
    ability: 'fetch',
    text: 'Fetches every crystal within {v} range.',
    color: '#c9a0ff',
    price: 400,
    bonus: { stat: 'pickupRadius', op: 'pct', perLevel: 0.02 },
  },
  ember: {
    id: 'ember',
    name: 'Ember',
    ability: 'fireball',
    text: 'Spits fireballs that explode for {v} damage.',
    color: '#ff8a3d',
    price: 600,
    bonus: { stat: 'damage', op: 'pct', perLevel: 0.01 },
  },
  frosty: {
    id: 'frosty',
    name: 'Frosty',
    ability: 'chill',
    text: 'Freezing bursts deal {v} damage and slow enemies.',
    color: '#bfefff',
    price: 800,
    bonus: { stat: 'defense', op: 'flat', perLevel: 0.01 },
  },
  brutus: {
    id: 'brutus',
    name: 'Brutus',
    ability: 'charge',
    text: 'Charges through enemies for {v} damage.',
    color: '#ffc23d',
    price: 1100,
    bonus: { stat: 'critChance', op: 'flat', perLevel: 0.01 },
  },
};

export const PET_IDS = Object.keys(PETS) as PetId[];

/** Ability numbers at a level (1..PET_MAX_LEVEL). Damage is scaled by the player's damage stat in the run. */
export interface PetStats {
  cooldown: number;
  damage: number;
  /** Blast / burst / fetch radius, or zap range. */
  area: number;
  /** Heal: share of max HP restored. */
  heal: number;
  /** Seconds of chill. */
  chill: number;
}

export function petStats(id: PetId, level: number): PetStats {
  const k = Math.max(0, Math.min(PET_MAX_LEVEL, level) - 1);
  const s: PetStats = { cooldown: 1, damage: 0, area: 0, heal: 0, chill: 0 };
  switch (PETS[id].ability) {
    case 'zap':
      return { ...s, cooldown: 1.4 - k * 0.03, damage: 14 + k * 5, area: 280 };
    case 'heal':
      return { ...s, cooldown: 10 - k * 0.3, heal: 0.06 + k * 0.008 };
    case 'fetch':
      return { ...s, cooldown: 9 - k * 0.35, area: 260 + k * 25 };
    case 'fireball':
      return { ...s, cooldown: 2.2 - k * 0.07, damage: 20 + k * 7, area: 48 + k * 2 };
    case 'chill':
      return { ...s, cooldown: 5 - k * 0.15, damage: 10 + k * 3, area: 110 + k * 6, chill: 1.5 + k * 0.1 };
    case 'charge':
      return { ...s, cooldown: 4 - k * 0.13, damage: 30 + k * 10, area: 56 };
  }
}

/** The number shown in the ability line. */
export function petValue(id: PetId, level: number): number {
  const s = petStats(id, level);
  switch (PETS[id].ability) {
    case 'heal':
      return Math.round(s.heal * 100);
    case 'fetch':
      return s.area;
    default:
      return s.damage;
  }
}

/** Ability line with its value (heal is a share of max HP). */
export function petText(id: PetId, level: number): string {
  const v = petValue(id, level);
  return PETS[id].text.replace('{v}', PETS[id].ability === 'heal' ? `${v}%` : String(v));
}

/** Gold to go from `level` to `level + 1`. */
export function petUpgradeCost(level: number): number {
  return Math.round(200 * level ** 1.45);
}
