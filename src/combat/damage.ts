import type { Enemy } from '../game/entities/Enemy';
import type { RunState } from '../game/RunState';
import { spawnPuff } from '../game/systems/effects';
import { dropMedkit, dropXp } from '../game/systems/pickups';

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
  const st = state.playerStats;
  let dmg = amount + st.get('attack');
  const crit = state.rng.combat.next() < st.get('critChance');
  if (crit) dmg *= st.get('critDamage');
  state.events.emit('enemyHit', { crit });
  enemy.hp -= dmg;
  enemy.flash = 0.1;
  const kb = knockback / enemy.mass;
  enemy.kx += dirX * kb;
  enemy.ky += dirY * kb;
  if (enemy.hp <= 0) killEnemy(state, enemy);
}

function killEnemy(state: RunState, enemy: Enemy): void {
  enemy.alive = false;
  // Death-blast weapons read this queue (cleared every tick).
  if (state.killQueue.length < 32) state.killQueue.push(enemy.x, enemy.y);
  state.stats.kills++;
  if (enemy.elite) {
    state.stats.elitesKilled++;
    dropMedkit(state, enemy.x, enemy.y);
  }
  dropXpBurst(state, enemy.x, enemy.y, enemy.xp, enemy.radius);
  spawnPuff(state, enemy.x, enemy.y, enemy.radius);
  state.events.emit('enemyKilled', enemy);
  if (enemy.def.archetype === 'boss') {
    state.stats.bossesKilled++;
    state.events.emit('bossDefeated', { time: state.time });
  }
}

/** Small XP stays one crystal; big XP (elites) scatters into several so it reads as a reward. */
function dropXpBurst(state: RunState, x: number, y: number, xp: number, radius: number): void {
  if (xp <= 0) return;
  const pieces = xp >= 10 ? Math.min(8, Math.floor(xp / 5)) : 1;
  const each = Math.floor(xp / pieces);
  let rest = xp - each * pieces;
  for (let i = 0; i < pieces; i++) {
    const a = (i / pieces) * Math.PI * 2;
    const r = pieces === 1 ? 0 : radius * 0.9;
    const v = each + (rest > 0 ? 1 : 0);
    if (rest > 0) rest--;
    dropXp(state, x + Math.cos(a) * r, y + Math.sin(a) * r, v);
  }
}
