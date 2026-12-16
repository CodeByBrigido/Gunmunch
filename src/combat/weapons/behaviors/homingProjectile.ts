import type { RunState } from '../../../game/RunState';
import { nearestEnemy } from '../../targeting';
import type { WeaponInstance } from '../WeaponInstance';

/** Fires one homing projectile at the nearest enemy in range. Returns false if there is no target. */
export function fireHomingProjectile(state: RunState, weapon: WeaponInstance): boolean {
  const def = weapon.def;
  const p = state.player;
  const target = nearestEnemy(state, p.x, p.y, def.range);
  if (!target) return false;
  const shot = state.projectiles.acquire();
  if (!shot) return false;
  shot.reset();
  const dx = target.x - p.x;
  const dy = target.y - p.y;
  const d = Math.hypot(dx, dy) || 1;
  // Leave from the weapon side of the player, not its centre.
  shot.x = shot.prevX = p.x + (dx / d) * p.radius;
  shot.y = shot.prevY = p.y + (dy / d) * p.radius;
  shot.speed = def.projectileSpeed;
  shot.vx = (dx / d) * def.projectileSpeed;
  shot.vy = (dy / d) * def.projectileSpeed;
  shot.radius = def.projectileRadius;
  shot.damage = def.damage;
  shot.knockback = def.knockback;
  shot.turnRate = def.turnRate;
  shot.lifetime = def.lifetime;
  shot.pierceLeft = def.pierce;
  shot.target = target;
  shot.targetUid = target.uid;
  return true;
}
