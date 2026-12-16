/**
 * Automatic weapons. Each references a behaviour in src/combat/weapons/behaviors.
 * Per-level changes are data; evolution recipes come after the MVP.
 */
export type WeaponId = 'seekerDart' | 'scattergun' | 'orbitOrbs';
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
  },
};

export const WEAPON_IDS = Object.keys(WEAPONS) as WeaponId[];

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
