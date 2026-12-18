import type { WeaponStats } from '../../../data/weapons';
import type { Projectile, ProjectileVisual } from '../../../game/entities/Projectile';
import type { RunState } from '../../../game/RunState';

/** Creates a projectile leaving the player's edge at `angle`. Null when the pool is full. */
export function spawnProjectile(
  state: RunState,
  angle: number,
  s: WeaponStats,
  damage: number,
  visual: ProjectileVisual,
  fromX?: number,
  fromY?: number,
): Projectile | null {
  const shot = state.projectiles.acquire();
  if (!shot) return null;
  shot.reset();
  const p = state.player;
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  shot.visual = visual;
  shot.x = shot.prevX = fromX ?? p.x + ux * p.radius;
  shot.y = shot.prevY = fromY ?? p.y + uy * p.radius;
  shot.speed = s.projectileSpeed;
  shot.vx = ux * s.projectileSpeed;
  shot.vy = uy * s.projectileSpeed;
  shot.radius = s.projectileRadius;
  shot.damage = damage;
  shot.knockback = s.knockback;
  shot.turnRate = s.turnRate;
  shot.lifetime = s.lifetime;
  shot.pierceLeft = s.pierce;
  return shot;
}
