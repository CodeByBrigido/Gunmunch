import type { Enemy } from '../game/entities/Enemy';
import type { RunState } from '../game/RunState';
import { spawnEffect } from '../game/systems/effects';
import { damageEnemy } from './damage';

const candidates = new Int32Array(256);
const hit: Enemy[] = [];

/**
 * Damages every enemy whose body touches the circle and knocks it outward.
 * Victims are collected first so kills during the loop can't skip anyone.
 */
export function explode(state: RunState, x: number, y: number, radius: number, damage: number, knockback: number, fx: 'blast' | 'frost' | 'strike' | null = 'blast', chill = 0, evo = false): number {
  const list = state.enemies.active;
  const n = state.enemyGrid.query(x, y, radius + state.maxEnemyRadius, candidates);
  hit.length = 0;
  for (let k = 0; k < n; k++) {
    const e = list[candidates[k]!] as Enemy;
    if (!e.alive) continue;
    const reach = radius + e.radius;
    if ((e.x - x) ** 2 + (e.y - y) ** 2 <= reach * reach) hit.push(e);
  }
  for (const e of hit) {
    const dx = e.x - x;
    const dy = e.y - y;
    const d = Math.hypot(dx, dy) || 1;
    if (chill > 0 && e.def.archetype !== 'boss') e.chill = Math.max(e.chill, chill);
    damageEnemy(state, e, damage, dx / d, dy / d, knockback);
  }
  if (fx) spawnEffect(state, fx, x, y, radius, fx === 'strike' ? 0.4 : 0.32, x, y, evo);
  return hit.length;
}
