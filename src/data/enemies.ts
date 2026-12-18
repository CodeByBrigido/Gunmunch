/**
 * Enemy archetypes (MVP roster): Basic, Runner, Brute, Swarm, plus the boss.
 * Any non-boss archetype can spawn as an Elite (see ELITE_RULES).
 * Drawing lives in src/rendering/sprites.ts.
 */
export type EnemyId = 'husk' | 'skitter' | 'crusher' | 'mite' | 'gorgemaw';

export type EnemyArchetype = 'basic' | 'runner' | 'brute' | 'swarm' | 'boss';

export interface EnemyDef {
  id: EnemyId;
  /** Display name (English). */
  name: string;
  archetype: EnemyArchetype;
  maxHp: number;
  /** World units per second. */
  speed: number;
  radius: number;
  /** Damage dealt to the player on contact. */
  contactDamage: number;
  /** XP value dropped on death. */
  xp: number;
  /** Knockback taken per hit is divided by this. */
  mass: number;
  /** Spawned in groups of this size (Swarm). Default 1. */
  pack?: number;
}

export const ENEMIES: Record<EnemyId, EnemyDef> = {
  husk: { id: 'husk', name: 'Husk', archetype: 'basic', maxHp: 10, speed: 62, radius: 15, contactDamage: 8, xp: 1, mass: 1 },
  /** Runner: fast and fragile, arrives first. */
  skitter: { id: 'skitter', name: 'Skitter', archetype: 'runner', maxHp: 6, speed: 118, radius: 12, contactDamage: 6, xp: 0.5, mass: 0.7 },
  /** Brute: slow, tanky, hits hard, barely moved by knockback. */
  crusher: { id: 'crusher', name: 'Crusher', archetype: 'brute', maxHp: 70, speed: 42, radius: 25, contactDamage: 16, xp: 5, mass: 4 },
  /** Swarm: weak units that arrive in packs; worth half the XP of others. */
  mite: { id: 'mite', name: 'Mite', archetype: 'swarm', maxHp: 3, speed: 88, radius: 9, contactDamage: 3, xp: 0.5, mass: 0.5, pack: 6 },
  /** Mission 1 boss. Behaviour in src/game/systems/bossAI.ts, tuning in src/data/bosses.ts. */
  gorgemaw: { id: 'gorgemaw', name: 'Gorgemaw', archetype: 'boss', maxHp: 4400, speed: 58, radius: 46, contactDamage: 20, xp: 0, mass: 60 },
};

/** Elite: an enhanced version of any non-boss enemy, with a gold aura. */
export const ELITE_RULES = {
  hpMul: 7,
  radiusMul: 1.3,
  damageMul: 1.5,
  speedMul: 1.08,
  xpMul: 12,
  massMul: 3,
} as const;

/** Elite ranged attacks (owner request: elites shoot too). */
export const ELITE_ATTACK = {
  /** Seconds between shots (± 0.4 random). */
  cooldown: 3,
  /** Red glow before firing. */
  windup: 0.6,
  /** First shot comes this long after the elite appears on screen. */
  firstDelay: 1.6,
  damage: 8,
  radius: 7,
  life: 3.5,
  speed: 170,
  fastSpeed: 260,
  ringSpeed: 120,
  ringCount: 10,
  fanSpread: 0.22,
} as const;

/** Largest enemy radius (elites and boss included): sizes broad-phase queries. */
export const MAX_ENEMY_RADIUS = Math.max(
  ...Object.values(ENEMIES).map((e) => (e.archetype === 'boss' ? e.radius : e.radius * ELITE_RULES.radiusMul)),
);
