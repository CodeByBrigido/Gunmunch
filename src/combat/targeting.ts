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

/**
 * Up to `k` nearest distinct living enemies within `range`, nearest first,
 * written into `out` (cleared). k is small (a few darts), so a selection pass is enough.
 */
export function nearestEnemies(state: RunState, x: number, y: number, range: number, k: number, out: Enemy[]): Enemy[] {
  out.length = 0;
  const list = state.enemies.active;
  const n = state.enemyGrid.query(x, y, range, candidates);
  const r2 = range * range;
  for (let pick = 0; pick < k; pick++) {
    let best: Enemy | null = null;
    let bestD = r2;
    for (let i = 0; i < n; i++) {
      const e = list[candidates[i]!] as Enemy;
      if (!e.alive || out.includes(e)) continue;
      const d = (e.x - x) ** 2 + (e.y - y) ** 2;
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    if (!best) break;
    out.push(best);
  }
  return out;
}
