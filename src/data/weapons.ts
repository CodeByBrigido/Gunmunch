/**
 * Automatic weapons. Each references a behaviour implemented in
 * src/combat/weapons/behaviors. Levels and evolutions arrive in Phase 3.
 */
export type WeaponId = 'seekerDart';
export type WeaponBehavior = 'homingProjectile';

export interface WeaponDef {
  id: WeaponId;
  name: string;
  behavior: WeaponBehavior;
  /** Seconds between shots. */
  cooldown: number;
  damage: number;
  /** Max distance to acquire a target. */
  range: number;
  projectileSpeed: number;
  projectileRadius: number;
  /** Seconds before a projectile expires. */
  lifetime: number;
  /** Enemies a projectile can hit before it is spent. */
  pierce: number;
  /** Homing turn rate (radians per second). */
  turnRate: number;
  /** Knockback impulse applied on hit (world units per second). */
  knockback: number;
}

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  seekerDart: {
    id: 'seekerDart',
    name: 'Seeker Dart',
    behavior: 'homingProjectile',
    cooldown: 0.75,
    damage: 12,
    range: 380,
    projectileSpeed: 430,
    projectileRadius: 6,
    lifetime: 1.4,
    pierce: 1,
    turnRate: 9,
    knockback: 120,
  },
};
