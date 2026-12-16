import type { Enemy } from '../game/entities/Enemy';
import type { Projectile } from '../game/entities/Projectile';
import type { RunState } from '../game/RunState';
import { damageEnemy } from './damage';

const candidates = new Int32Array(64);

/** Moves projectiles (with homing), resolves hits, expires them. */
export function updateProjectiles(state: RunState, dt: number): void {
  const list = state.enemies.active;
  for (const shot of state.projectiles.active) {
    if (!shot.alive) continue;
    shot.prevX = shot.x;
    shot.prevY = shot.y;
    shot.lifetime -= dt;
    if (shot.lifetime <= 0) {
      shot.alive = false;
      continue;
    }

    steer(shot, dt);
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    // Shots never pass through obstacles (cars, walls, trunks...).
    if (state.world.blocksCircle(shot.x, shot.y, shot.radius * 0.6)) {
      shot.alive = false;
      continue;
    }

    const n = state.enemyGrid.query(shot.x, shot.y, shot.radius + state.maxEnemyRadius, candidates);
    for (let k = 0; k < n; k++) {
      const e = list[candidates[k]!] as Enemy;
      if (!e.alive || e.uid === shot.lastHitUid) continue;
      const reach = shot.radius + e.radius;
      const dx = e.x - shot.x;
      const dy = e.y - shot.y;
      if (dx * dx + dy * dy > reach * reach) continue;
      damageEnemy(state, e, shot.damage, shot.vx / shot.speed, shot.vy / shot.speed, shot.knockback);
      shot.lastHitUid = e.uid;
      shot.pierceLeft--;
      if (shot.pierceLeft <= 0) {
        shot.alive = false;
        break;
      }
    }
  }
}

/** Turns the projectile toward its target, limited by its turn rate. */
function steer(shot: Projectile, dt: number): void {
  const t = shot.target;
  if (!t || !t.alive || t.uid !== shot.targetUid) {
    shot.target = null;
    return;
  }
  const current = Math.atan2(shot.vy, shot.vx);
  const desired = Math.atan2(t.y - shot.y, t.x - shot.x);
  let delta = desired - current;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  const maxTurn = shot.turnRate * dt;
  const angle = current + Math.max(-maxTurn, Math.min(maxTurn, delta));
  shot.vx = Math.cos(angle) * shot.speed;
  shot.vy = Math.sin(angle) * shot.speed;
}
