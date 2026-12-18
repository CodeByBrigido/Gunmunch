/**
 * Automatic weapons. Each references a behaviour in src/combat/weapons/behaviors.
 * Per-level changes are data. A maxed weapon plus its paired passive can
 * evolve into a stronger form (one card, offered as soon as the recipe is met).
 */
import type { PassiveId } from './passives';

export type BaseWeaponId =
  | 'seekerDart'
  | 'scattergun'
  | 'orbitOrbs'
  | 'laserBeam'
  | 'volatileCore'
  | 'staticField'
  | 'attackDrones'
  | 'chainSpark'
  | 'boomerangDisc'
  | 'proximityMines'
  | 'frostNova'
  | 'missilePod'
  | 'thunderCall';
export type EvolvedWeaponId =
  | 'hunterSwarm'
  | 'novaBlaster'
  | 'gravityRing'
  | 'prismLance'
  | 'cataclysmCore'
  | 'stormShroud'
  | 'droneLegion'
  | 'stormWeb'
  | 'razorHalo'
  | 'carpetMines'
  | 'absoluteZero'
  | 'missileStorm'
  | 'skyfall';
export type WeaponId = BaseWeaponId | EvolvedWeaponId;
export type WeaponBehavior =
  | 'homingProjectile'
  | 'spreadShot'
  | 'orbit'
  | 'beam'
  | 'deathBlast'
  | 'aura'
  | 'drones'
  | 'chain'
  | 'boomerang'
  | 'mines'
  | 'nova'
  | 'missiles'
  | 'strike';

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
  /** Seconds before the same orb weapon can hit the same enemy again; aura tick. */
  hitInterval: number;
  /** Blast / aura / nova radius, or chain jump distance. */
  area: number;
  /** Extra enemies a chain jumps to. */
  chains: number;
  /** Seconds of chill (50% slow) a frost hit applies. */
  chill: number;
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

export const ZERO_STATS: WeaponStats = {
  damage: 0, cooldown: 0, range: 0, count: 0, projectileSpeed: 0, projectileRadius: 0, lifetime: 0,
  pierce: 0, turnRate: 0, spread: 0, knockback: 0, orbitRadius: 0, orbitSpeed: 0, hitInterval: 0,
  area: 0, chains: 0, chill: 0,
};

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  seekerDart: {
    id: 'seekerDart',
    name: 'Seeker Dart',
    description: 'Homing darts fly to the nearest enemies.',
    behavior: 'homingProjectile',
    base: { ...ZERO_STATS, damage: 12, cooldown: 0.75, range: 380, count: 1, projectileSpeed: 430, projectileRadius: 6, lifetime: 1.4, pierce: 1, turnRate: 9, knockback: 120 },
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
    base: { ...ZERO_STATS, damage: 8, cooldown: 1.2, range: 260, count: 4, projectileSpeed: 540, projectileRadius: 5, lifetime: 0.45, pierce: 1, spread: 0.7, knockback: 170 },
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
    base: { ...ZERO_STATS, damage: 9, count: 2, projectileRadius: 11, orbitRadius: 72, orbitSpeed: 3.2, hitInterval: 0.5, knockback: 90 },
    levels: [
      { text: '+1 orb', add: { count: 1 } },
      { text: '+5 damage', add: { damage: 5 } },
      { text: 'Wider and faster orbit', add: { orbitRadius: 16, orbitSpeed: 0.8 } },
      { text: '+1 orb, +5 damage', add: { count: 1, damage: 5 } },
    ],
    weight: 8,
    evolution: { passive: 'magnetCoil', into: 'gravityRing' },
  },
  laserBeam: {
    id: 'laserBeam',
    name: 'Laser Beam',
    description: 'A piercing beam burns every enemy in a line.',
    behavior: 'beam',
    base: { ...ZERO_STATS, damage: 18, cooldown: 1.6, range: 420, count: 1, projectileRadius: 9, knockback: 40 },
    levels: [
      { text: '+8 damage', add: { damage: 8 } },
      { text: '+1 beam', add: { count: 1 } },
      { text: '20% faster firing', cooldownMul: 0.8 },
      { text: '+1 beam, wider beams', add: { count: 1, projectileRadius: 5 } },
    ],
    weight: 7,
    evolution: { passive: 'powerCore', into: 'prismLance' },
  },
  volatileCore: {
    id: 'volatileCore',
    name: 'Volatile Core',
    description: 'Enemies you kill explode and hurt those nearby.',
    behavior: 'deathBlast',
    base: { ...ZERO_STATS, damage: 12, area: 56, knockback: 140 },
    levels: [
      { text: '+6 damage', add: { damage: 6 } },
      { text: 'Bigger blasts', add: { area: 16 } },
      { text: '+8 damage', add: { damage: 8 } },
      { text: 'Bigger blasts, +6 damage', add: { area: 16, damage: 6 } },
    ],
    weight: 6,
    evolution: { passive: 'armorPlating', into: 'cataclysmCore' },
  },
  staticField: {
    id: 'staticField',
    name: 'Static Field',
    description: 'A crackling field damages enemies around you.',
    behavior: 'aura',
    base: { ...ZERO_STATS, damage: 6, area: 90, hitInterval: 0.6, knockback: 30 },
    levels: [
      { text: 'Wider field', add: { area: 20 } },
      { text: '+4 damage', add: { damage: 4 } },
      { text: 'Faster pulses', add: { hitInterval: -0.15 } },
      { text: 'Wider field, +5 damage', add: { area: 24, damage: 5 } },
    ],
    weight: 7,
    evolution: { passive: 'nanoRepair', into: 'stormShroud' },
  },
  attackDrones: {
    id: 'attackDrones',
    name: 'Attack Drones',
    description: 'Drones circle you and shoot the nearest enemies.',
    behavior: 'drones',
    base: { ...ZERO_STATS, damage: 9, cooldown: 0.9, range: 360, count: 1, projectileSpeed: 520, projectileRadius: 4, lifetime: 1, pierce: 1, orbitRadius: 52, orbitSpeed: 1.6, knockback: 60 },
    levels: [
      { text: '+1 drone', add: { count: 1 } },
      { text: '+5 damage', add: { damage: 5 } },
      { text: '20% faster firing', cooldownMul: 0.8 },
      { text: '+1 drone', add: { count: 1 } },
    ],
    weight: 7,
    evolution: { passive: 'rapidTrigger', into: 'droneLegion' },
  },
  chainSpark: {
    id: 'chainSpark',
    name: 'Chain Spark',
    description: 'Lightning jumps from enemy to enemy.',
    behavior: 'chain',
    base: { ...ZERO_STATS, damage: 16, cooldown: 1.4, range: 380, chains: 3, area: 150, knockback: 50 },
    levels: [
      { text: '+2 jumps', add: { chains: 2 } },
      { text: '+7 damage', add: { damage: 7 } },
      { text: '20% faster firing', cooldownMul: 0.8 },
      { text: '+2 jumps, +6 damage', add: { chains: 2, damage: 6 } },
    ],
    weight: 7,
    evolution: { passive: 'magnetCoil', into: 'stormWeb' },
  },
  boomerangDisc: {
    id: 'boomerangDisc',
    name: 'Boomerang Disc',
    description: 'A spinning disc cuts through foes and comes back.',
    behavior: 'boomerang',
    base: { ...ZERO_STATS, damage: 14, cooldown: 1.8, range: 340, count: 1, projectileSpeed: 420, projectileRadius: 12, lifetime: 1.6, pierce: 999, knockback: 100 },
    levels: [
      { text: '+1 disc', add: { count: 1 } },
      { text: '+7 damage', add: { damage: 7 } },
      { text: 'Bigger discs, faster throws', add: { projectileRadius: 4 }, cooldownMul: 0.85 },
      { text: '+1 disc', add: { count: 1 } },
    ],
    weight: 7,
    evolution: { passive: 'sprintBoots', into: 'razorHalo' },
  },
  proximityMines: {
    id: 'proximityMines',
    name: 'Proximity Mines',
    description: 'Drops mines that blow up when enemies step close.',
    behavior: 'mines',
    base: { ...ZERO_STATS, damage: 30, cooldown: 2.2, range: 320, count: 1, projectileRadius: 9, lifetime: 7, area: 70, knockback: 200 },
    levels: [
      { text: '+1 mine', add: { count: 1 } },
      { text: '+12 damage', add: { damage: 12 } },
      { text: 'Bigger blasts', add: { area: 20 } },
      { text: '+1 mine, 25% faster drops', add: { count: 1 }, cooldownMul: 0.75 },
    ],
    weight: 6,
    evolution: { passive: 'armorPlating', into: 'carpetMines' },
  },
  frostNova: {
    id: 'frostNova',
    name: 'Frost Nova',
    description: 'A freezing burst damages and slows enemies around you.',
    behavior: 'nova',
    base: { ...ZERO_STATS, damage: 10, cooldown: 3, area: 130, chill: 2, knockback: 160 },
    levels: [
      { text: 'Wider burst', add: { area: 30 } },
      { text: '+6 damage', add: { damage: 6 } },
      { text: '20% faster bursts', cooldownMul: 0.8 },
      { text: 'Wider burst, longer chill', add: { area: 30, chill: 1 } },
    ],
    weight: 6,
    evolution: { passive: 'nanoRepair', into: 'absoluteZero' },
  },
  missilePod: {
    id: 'missilePod',
    name: 'Missile Pod',
    description: 'Homing missiles explode on impact.',
    behavior: 'missiles',
    base: { ...ZERO_STATS, damage: 20, cooldown: 2, range: 420, count: 2, projectileSpeed: 330, projectileRadius: 7, lifetime: 2.2, pierce: 1, turnRate: 5, area: 50, knockback: 140 },
    levels: [
      { text: '+1 missile', add: { count: 1 } },
      { text: '+10 damage', add: { damage: 10 } },
      { text: 'Bigger blasts', add: { area: 15 } },
      { text: '+2 missiles', add: { count: 2 } },
    ],
    weight: 6,
    evolution: { passive: 'powerCore', into: 'missileStorm' },
  },
  thunderCall: {
    id: 'thunderCall',
    name: 'Thunder Call',
    description: 'Lightning strikes random enemies on screen.',
    behavior: 'strike',
    base: { ...ZERO_STATS, damage: 26, cooldown: 2.2, range: 700, count: 2, area: 46, knockback: 120 },
    levels: [
      { text: '+1 strike', add: { count: 1 } },
      { text: '+10 damage', add: { damage: 10 } },
      { text: '20% faster strikes', cooldownMul: 0.8 },
      { text: '+2 strikes', add: { count: 2 } },
    ],
    weight: 6,
    evolution: { passive: 'sprintBoots', into: 'skyfall' },
  },
  hunterSwarm: {
    id: 'hunterSwarm',
    name: 'Hunter Swarm',
    description: 'A swarm of golden darts that tear through lines of foes.',
    behavior: 'homingProjectile',
    base: { ...ZERO_STATS, damage: 30, cooldown: 0.42, range: 440, count: 5, projectileSpeed: 560, projectileRadius: 8, lifetime: 1.6, pierce: 4, turnRate: 12, knockback: 150 },
    levels: [],
    weight: 0,
    evolved: true,
  },
  novaBlaster: {
    id: 'novaBlaster',
    name: 'Nova Blaster',
    description: 'Blasts a full ring of pellets all around you.',
    behavior: 'spreadShot',
    base: { ...ZERO_STATS, damage: 16, cooldown: 0.62, range: 300, count: 18, projectileSpeed: 560, projectileRadius: 6, lifetime: 0.6, pierce: 3, spread: Math.PI * 2, knockback: 210 },
    levels: [],
    weight: 0,
    evolved: true,
  },
  gravityRing: {
    id: 'gravityRing',
    name: 'Gravity Ring',
    description: 'Six heavy orbs in a wide, fast ring.',
    behavior: 'orbit',
    base: { ...ZERO_STATS, damage: 26, count: 6, projectileRadius: 15, orbitRadius: 104, orbitSpeed: 4.4, hitInterval: 0.32, knockback: 170 },
    levels: [],
    weight: 0,
    evolved: true,
  },
  prismLance: {
    id: 'prismLance',
    name: 'Prism Lance',
    description: 'Six prismatic lances that melt everything in their path.',
    behavior: 'beam',
    base: { ...ZERO_STATS, damage: 46, cooldown: 0.95, range: 500, count: 6, projectileRadius: 16, knockback: 70 },
    levels: [],
    weight: 0,
    evolved: true,
  },
  cataclysmCore: {
    id: 'cataclysmCore',
    name: 'Cataclysm Core',
    description: 'Every kill erupts in a huge violet blast.',
    behavior: 'deathBlast',
    base: { ...ZERO_STATS, damage: 40, area: 110, knockback: 220 },
    levels: [],
    weight: 0,
    evolved: true,
  },
  stormShroud: {
    id: 'stormShroud',
    name: 'Storm Shroud',
    description: 'A wide storm field that shreds anything close.',
    behavior: 'aura',
    base: { ...ZERO_STATS, damage: 18, area: 175, hitInterval: 0.32, knockback: 60 },
    levels: [],
    weight: 0,
    evolved: true,
  },
  droneLegion: {
    id: 'droneLegion',
    name: 'Drone Legion',
    description: 'Five golden drones fire piercing rounds.',
    behavior: 'drones',
    base: { ...ZERO_STATS, damage: 22, cooldown: 0.42, range: 420, count: 5, projectileSpeed: 640, projectileRadius: 5, lifetime: 1, pierce: 3, orbitRadius: 64, orbitSpeed: 2.2, knockback: 80 },
    levels: [],
    weight: 0,
    evolved: true,
  },
  stormWeb: {
    id: 'stormWeb',
    name: 'Storm Web',
    description: 'Three lightning webs jump across the whole horde.',
    behavior: 'chain',
    base: { ...ZERO_STATS, damage: 34, cooldown: 0.8, range: 420, count: 3, chains: 9, area: 190, knockback: 70 },
    levels: [],
    weight: 0,
    evolved: true,
  },
  razorHalo: {
    id: 'razorHalo',
    name: 'Razor Halo',
    description: 'Six razor discs fly out in a full circle and return.',
    behavior: 'boomerang',
    base: { ...ZERO_STATS, damage: 34, cooldown: 1.15, range: 380, count: 6, projectileSpeed: 470, projectileRadius: 18, lifetime: 1.7, pierce: 999, spread: Math.PI * 2, knockback: 130 },
    levels: [],
    weight: 0,
    evolved: true,
  },
  carpetMines: {
    id: 'carpetMines',
    name: 'Carpet Mines',
    description: 'Scatters a field of heavy mines around you.',
    behavior: 'mines',
    base: { ...ZERO_STATS, damage: 70, cooldown: 1.3, range: 360, count: 5, projectileRadius: 11, lifetime: 8, area: 110, knockback: 260 },
    levels: [],
    weight: 0,
    evolved: true,
  },
  absoluteZero: {
    id: 'absoluteZero',
    name: 'Absolute Zero',
    description: 'A huge freezing wave that nearly stops enemies.',
    behavior: 'nova',
    base: { ...ZERO_STATS, damage: 30, cooldown: 1.9, area: 270, chill: 4, knockback: 220 },
    levels: [],
    weight: 0,
    evolved: true,
  },
  missileStorm: {
    id: 'missileStorm',
    name: 'Missile Storm',
    description: 'Volleys of eight homing missiles with big blasts.',
    behavior: 'missiles',
    base: { ...ZERO_STATS, damage: 38, cooldown: 1.3, range: 480, count: 8, projectileSpeed: 380, projectileRadius: 8, lifetime: 2.4, pierce: 1, turnRate: 7, area: 80, knockback: 180 },
    levels: [],
    weight: 0,
    evolved: true,
  },
  skyfall: {
    id: 'skyfall',
    name: 'Skyfall',
    description: 'Violet thunder rains on every enemy on screen.',
    behavior: 'strike',
    base: { ...ZERO_STATS, damage: 60, cooldown: 1.3, range: 760, count: 8, area: 80, knockback: 170 },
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
