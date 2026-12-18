import type { RunState } from '../../../game/RunState';
import { nearestEnemy } from '../../targeting';
import type { WeaponInstance } from '../WeaponInstance';
import { spawnProjectile } from './spawnProjectile';

/** Fires `count` pellets spread evenly over a cone aimed at the nearest enemy in range. */
export function fireSpreadShot(state: RunState, weapon: WeaponInstance): boolean {
  const s = weapon.stats;
  const p = state.player;
  const target = nearestEnemy(state, p.x, p.y, s.range);
  if (!target) return false;
  const aim = Math.atan2(target.y - p.y, target.x - p.x);
  const damage = s.damage * state.playerStats.get('damage');
  const n = Math.max(1, Math.round(s.count));
  // A full-circle spread (Nova Blaster) spaces pellets evenly with no overlap.
  const ring = s.spread >= Math.PI * 2 - 1e-6;
  for (let i = 0; i < n; i++) {
    const t = ring ? i / n : n === 1 ? 0 : i / (n - 1) - 0.5;
    // Tiny deterministic jitter so dense volleys don't look like a perfect fan.
    const jitter = (state.rng.combat.next() - 0.5) * 0.08;
    if (!spawnProjectile(state, aim + t * s.spread + jitter, s, damage, weapon.def.evolved ? 'novaPellet' : 'pellet')) break;
  }
  return true;
}
