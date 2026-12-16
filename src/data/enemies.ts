/**
 * Enemy archetypes. Phase 2 has the Basic archetype only; Runner, Brute and
 * Swarm join in Phase 4. Drawing lives in src/rendering/sprites.ts.
 */
export type EnemyId = 'husk';

export interface EnemyDef {
  id: EnemyId;
  /** Display name (English). */
  name: string;
  archetype: 'basic' | 'runner' | 'brute' | 'swarm';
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
}

export const ENEMIES: Record<EnemyId, EnemyDef> = {
  husk: {
    id: 'husk',
    name: 'Husk',
    archetype: 'basic',
    maxHp: 10,
    speed: 62,
    radius: 15,
    contactDamage: 8,
    xp: 1,
    mass: 1,
  },
};

/** Largest enemy radius: used to size broad-phase queries. */
export const MAX_ENEMY_RADIUS = Math.max(...Object.values(ENEMIES).map((e) => e.radius));
