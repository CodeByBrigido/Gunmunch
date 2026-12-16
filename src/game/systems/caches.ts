import { damageEnemy } from '../../combat/damage';
import { CACHE_RULES, PICKUP_RULES } from '../../data/pickups';
import type { Enemy } from '../entities/Enemy';
import type { RunState } from '../RunState';
import { CACHE_RADIUS, type SupplyCache } from '../world/chunkGenerator';
import { spawnPuff, spawnShockwave } from './effects';

const near: SupplyCache[] = [];
type Drop = 'medkit' | 'magnet' | 'bomb';

/** Walking into a supply cache opens it once; its drop pops out next to it. */
export function updateCaches(state: RunState): void {
  const p = state.player;
  const reach = p.radius + CACHE_RADIUS;
  state.world.cachesNear(p.x, p.y, reach, near);
  for (const c of near) {
    if (state.openedCaches.has(c.id)) continue;
    state.openedCaches.add(c.id);
    const drop = rollDrop(state);
    // Pops out on the far side so it visibly flies back into the player.
    const dx = c.x - p.x;
    const dy = c.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    state.pickups.acquire()?.reset(c.x + (dx / d) * 22, c.y + (dy / d) * 22, drop === 'medkit' ? PICKUP_RULES.medkitHeal : 0, 0, drop);
    spawnPuff(state, c.x, c.y, CACHE_RADIUS * 1.4);
    state.events.emit('cacheOpened', { drop });
  }
}

function rollDrop(state: RunState): Drop {
  const w = CACHE_RULES.drops;
  const allowMedkit = state.player.hp < state.player.maxHp * CACHE_RULES.medkitBelowHp;
  const medkit = allowMedkit ? w.medkit : 0;
  const roll = state.rng.combat.next() * (medkit + w.magnet + w.bomb);
  if (roll < medkit) return 'medkit';
  return roll < medkit + w.magnet ? 'magnet' : 'bomb';
}

/** Magnet: every XP crystal in the world starts flying to the player. */
export function triggerMagnet(state: RunState): void {
  for (const c of state.pickups.active) {
    if (!c.alive || c.kind !== 'xp' || c.magnetized) continue;
    c.magnetized = true;
    c.speed = 0;
  }
}

/** Bomb: damages and pushes back every enemy on screen. */
export function triggerBomb(state: RunState): void {
  const p = state.player;
  const v = state.view;
  const dmg = CACHE_RULES.bombDamage + CACHE_RULES.bombDamagePerLevel * state.progress.level;
  for (const e of state.enemies.active as Enemy[]) {
    if (!e.alive || e.x < v.minX || e.x > v.maxX || e.y < v.minY || e.y > v.maxY) continue;
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    damageEnemy(state, e, dmg, dx / d, dy / d, CACHE_RULES.bombKnockback);
  }
  spawnShockwave(state, p.x, p.y, Math.hypot(v.maxX - v.minX, v.maxY - v.minY) / 2);
  state.events.emit('bombUsed', { x: p.x, y: p.y });
}
