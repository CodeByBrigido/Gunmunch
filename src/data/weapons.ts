/**
 * Automatic weapons. Each references a behaviour in src/combat/weapons/behaviors.
 * Per-level changes are data. A maxed weapon plus its paired passive can
 * evolve into a stronger form (one card, offered as soon as the recipe is met).
 */
import type { PassiveId } from './passives';

export type BaseWeaponId = 'seekerDart' | 'scattergun' | 'orbitOrbs';
export type EvolvedWeaponId = 'hunterSwarm' | 'novaBlaster' | 'gravityRing';
export type WeaponId = BaseWeaponId | EvolvedWeaponId;
export type WeaponBehavior = 'homingProjectile' | 'spreadShot' | 'orbit';

/** Every number a weapon behaviour may read. Unused fields stay 0. */
export interface WeaponStats {
  damage: number;
  /** Seconds between shots (projectile weapons). */
  cooldown: number;
  /** Max distance to acquire a target. */
  range: number;
  /** Projectiles per shot, or orbs for orbit weapons. */
  count: number;
  projectileSpeed: number;
  projectileRadius: number;
  /** Seconds before a projectile expires. */
  lifetime: number;
  /** Enemies a projectile can hit before it is spent. */
  pierce: number;
  /** Homing turn rate (rad/s). */
  turnRate: number;
  /** Total cone angle for spread weapons (rad). */
  spread: number;
  knockback: number;
  /** Orbit radius around the player and angular speed (rad/s). */
  orbitRadius: number;
  orbitSpeed: number;
  /** Seconds before the same orb weapon can hit the same enemy again. */
  hitInterval: number;
}

export interface WeaponLevel {
  /** Card text for reaching this level. */
  text: string;
  /** Added to the stats (cooldownMul multiplies the cooldown instead). */
  add?: Partial<WeaponStats>;
  cooldownMul?: number;
}

export interface WeaponDef {
  id: WeaponId;
  name: string;
  /** One-line description for the "new weapon" card. */
  description: string;
  behavior: WeaponBehavior;
  base: WeaponStats;
  /** levels[0] is reached at level 2, and so on. maxLevel = levels.length + 1. */
  levels: readonly WeaponLevel[];
  weight: number;
  /** Recipe: at max level, owning `passive` lets this weapon evolve into `into`. */
  evolution?: { passive: PassiveId; into: EvolvedWeaponId };
  /** Evolved forms are never offered as new weapons. */
  evolved?: boolean;
}

const ZERO: WeaponStats = {
  damage: 0, cooldown: 0, range: 0, count: 0, projectileSpeed: 0, projectileRadius: 0, lifetime: 0,
  pierce: 0, turnRate: 0, spread: 0, knockback: 0, orbitRadius: 0, orbitSpeed: 0, hitInterval: 0,
};

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  seekerDart: {
    id: 'seekerDart',
    name: 'Seeker Dart',
    description: 'Homing darts fly to the nearest enemies.',
    behavior: 'homingProjectile',
    base: { ...ZERO, damage: 12, cooldown: 0.75, range: 380, count: 1, projectileSpeed: 430, projectileRadius: 6, lifetime: 1.4, pierce: 1, turnRate: 9, knockback: 120 },
    levels: [
      { text: '+1 dart', add: { count: 1 } },
      { text: '+6 damage', add: { damage: 6 } },
      { text: '20% faster firing', cooldownMul: 0.8 },
      { text: '+1 dart, darts pierce 1 more enemy', add: { count: 1, pierce: 1 } },
    ],
    weight: 10,
    evolution: { passive: 'powerCore', into: 'hunterSwarm' },
  },
  scattergun: {
    id: 'scattergun',
    name: 'Scattergun',
    description: 'Blasts a cone of pellets at close range.',
    behavior: 'spreadShot',
    base: { ...ZERO, damage: 8, cooldown: 1.2, range: 260, count: 4, projectileSpeed: 540, projectileRadius: 5, lifetime: 0.45, pierce: 1, spread: 0.7, knockback: 170 },
    levels: [
      { text: '+2 pellets', add: { count: 2 } },
      { text: '+4 damage', add: { damage: 4 } },
      { text: '20% faster firing', cooldownMul: 0.8 },
      { text: '+2 pellets, pellets pierce 1 more enemy', add: { count: 2, pierce: 1 } },
    ],
    weight: 8,
    evolution: { passive: 'rapidTrigger', into: 'novaBlaster' },
  },
  orbitOrbs: {
    id: 'orbitOrbs',
    name: 'Orbit Orbs',
    description: 'Energy orbs circle you and hit anything they touch.',
    behavior: 'orbit',
    base: { ...ZERO, damage: 9, count: 2, projectileRadius: 11, orbitRadius: 72, orbitSpeed: 3.2, hitInterval: 0.5, knockback: 90 },
    levels: [
      { text: '+1 orb', add: { count: 1 } },
      { text: '+5 damage', add: { damage: 5 } },
      { text: 'Wider and faster orbit', add: { orbitRadius: 16, orbitSpeed: 0.8 } },
      { text: '+1 orb, +5 damage', add: { count: 1, damage: 5 } },
    ],
    weight: 8,
    evolution: { passive: 'magnetCoil', into: 'gravityRing' },
  },
  hunterSwarm: {
    id: 'hunterSwarm',
    name: 'Hunter Swarm',
    description: 'A swarm of golden darts that tear through lines of foes.',
    behavior: 'homingProjectile',
    base: { ...ZERO, damage: 30, cooldown: 0.42, range: 440, count: 5, projectileSpeed: 560, projectileRadius: 8, lifetime: 1.6, pierce: 4, turnRate: 12, knockback: 150 },
    levels: [],
    weight: 0,
    evolved: true,
  },
  novaBlaster: {
    id: 'novaBlaster',
    name: 'Nova Blaster',
    description: 'Blasts a full ring of pellets all around you.',
    behavior: 'spreadShot',
    base: { ...ZERO, damage: 16, cooldown: 0.62, range: 300, count: 18, projectileSpeed: 560, projectileRadius: 6, lifetime: 0.6, pierce: 3, spread: Math.PI * 2, knockback: 210 },
    levels: [],
    weight: 0,
    evolved: true,
  },
  gravityRing: {
    id: 'gravityRing',
    name: 'Gravity Ring',
    description: 'Six heavy orbs in a wide, fast ring.',
    behavior: 'orbit',
    base: { ...ZERO, damage: 26, count: 6, projectileRadius: 15, orbitRadius: 104, orbitSpeed: 4.4, hitInterval: 0.32, knockback: 170 },
    levels: [],
    weight: 0,
    evolved: true,
  },
};

export const WEAPON_IDS = Object.keys(WEAPONS) as WeaponId[];
/** Weapons that can be offered as new picks (evolved forms excluded). */
export const BASE_WEAPON_IDS = WEAPON_IDS.filter((id) => !WEAPONS[id].evolved);

/** The base weapon an evolved form comes from. */
export function evolvedFrom(id: WeaponId): WeaponId | undefined {
  return BASE_WEAPON_IDS.find((b) => WEAPONS[b].evolution?.into === id);
}

export function weaponMaxLevel(def: WeaponDef): number {
  return def.levels.length + 1;
}

/** Stats of a weapon at a given level (before global player modifiers). */
export function weaponStatsAt(def: WeaponDef, level: number): WeaponStats {
  const s: WeaponStats = { ...def.base };
  for (let i = 0; i < level - 1 && i < def.levels.length; i++) {
    const lv = def.levels[i]!;
    if (lv.add) for (const k of Object.keys(lv.add) as Array<keyof WeaponStats>) s[k] += lv.add[k] ?? 0;
    if (lv.cooldownMul) s.cooldown *= lv.cooldownMul;
  }
  return s;
}

/** Run-level slot limits: keeps choices meaningful and the screen readable. */
export const SLOT_LIMITS = { weapons: 4, passives: 4 } as const;
