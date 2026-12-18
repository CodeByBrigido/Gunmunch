import type { Enemy } from '../game/entities/Enemy';
import type { Projectile } from '../game/entities/Projectile';
import type { RunState } from '../game/RunState';
import { damageEnemy } from './damage';
import { explode } from './explode';

/** Mines wait this long before they can go off. */
const MINE_ARM = 0.35;

const candidates = new Int32Array(64);

/** Moves projectiles (with homing), resolves hits, expires them. */
export function updateProjectiles(state: RunState, dt: number): void {
  const list = state.enemies.active;
  for (const shot of state.projectiles.active) {
    if (!shot.alive) continue;
    shot.prevX = shot.x;
    shot.prevY = shot.y;
    shot.lifetime -= dt;
    shot.age += dt;
    if (shot.lifetime <= 0) {
      shot.alive = false;
      continue;
    }

    if (shot.mode === 'mine') {
      if (shot.age >= MINE_ARM && enemyNear(state, shot.x, shot.y, shot.radius + 16)) {
        explode(state, shot.x, shot.y, shot.explodeRadius, shot.damage, shot.knockback, 'blast', 0, shot.evo);
        shot.alive = false;
      }
      continue;
    }
    if (shot.mode === 'boomerang') {
      if (!shot.returning && shot.age >= shot.turnAt) {
        shot.returning = true;
        shot.lastHitUid = 0;
      }
      if (shot.returning) {
        const p = state.player;
        const dx = p.x - shot.x;
        const dy = p.y - shot.y;
        const d = Math.hypot(dx, dy);
        if (d < p.radius + shot.radius) {
          shot.alive = false;
          continue;
        }
        shot.vx = (dx / d) * shot.speed;
        shot.vy = (dy / d) * shot.speed;
      }
    } else steer(shot, dt);
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    // Shots never pass through obstacles (cars, walls, trunks...).
    if (state.world.blocksCircle(shot.x, shot.y, shot.radius * 0.6)) {
      if (shot.mode === 'missile') explode(state, shot.x, shot.y, shot.explodeRadius, shot.damage, shot.knockback, 'blast', 0, shot.evo);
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
      if (shot.mode === 'missile') {
        explode(state, shot.x, shot.y, shot.explodeRadius, shot.damage, shot.knockback, 'blast', 0, shot.evo);
        shot.alive = false;
        break;
      }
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

function enemyNear(state: RunState, x: number, y: number, r: number): boolean {
  const list = state.enemies.active;
  const n = state.enemyGrid.query(x, y, r + state.maxEnemyRadius, candidates);
  for (let k = 0; k < n; k++) {
    const e = list[candidates[k]!] as Enemy;
    const reach = r + e.radius;
    if (e.alive && (e.x - x) ** 2 + (e.y - y) ** 2 <= reach * reach) return true;
  }
  return false;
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
