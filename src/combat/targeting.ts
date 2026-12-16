import type { Enemy } from '../game/entities/Enemy';
import type { RunState } from '../game/RunState';

const candidates = new Int32Array(512);

/** Nearest living enemy within `range` of (x, y), or null. Uses the enemy grid. */
export function nearestEnemy(state: RunState, x: number, y: number, range: number): Enemy | null {
  const list = state.enemies.active;
  const n = state.enemyGrid.query(x, y, range, candidates);
  let best: Enemy | null = null;
  let bestD = range * range;
  for (let k = 0; k < n; k++) {
    const e = list[candidates[k]!] as Enemy;
    if (!e.alive) continue;
    const d = (e.x - x) ** 2 + (e.y - y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = e;
    }
  }
  return best;
}
