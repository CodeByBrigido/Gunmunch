import type { Enemy } from '../game/entities/Enemy';
import type { RunState } from '../game/RunState';
import { spawnPuff } from '../game/systems/effects';
import { dropXp } from '../game/systems/pickups';

/**
 * Single entry point for damaging enemies. Crits, armour and on-hit effects
 * (Tech Parts, pets, passives) hook in here in later phases.
 * `dirX/dirY` is the normalised hit direction used for knockback.
 */
export function damageEnemy(
  state: RunState,
  enemy: Enemy,
  amount: number,
  dirX: number,
  dirY: number,
  knockback: number,
): void {
  if (!enemy.alive) return;
  enemy.hp -= amount;
  enemy.flash = 0.1;
  const kb = knockback / enemy.def.mass;
  enemy.kx += dirX * kb;
  enemy.ky += dirY * kb;
  if (enemy.hp <= 0) killEnemy(state, enemy);
}

function killEnemy(state: RunState, enemy: Enemy): void {
  enemy.alive = false;
  state.stats.kills++;
  dropXp(state, enemy.x, enemy.y, enemy.def.xp);
  spawnPuff(state, enemy.x, enemy.y, enemy.radius);
  state.events.emit('enemyKilled', enemy);
}
