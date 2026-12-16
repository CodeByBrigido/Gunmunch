import type { Enemy } from '../../../game/entities/Enemy';
import type { RunState } from '../../../game/RunState';
import { nearestEnemies } from '../../targeting';
import type { WeaponInstance } from '../WeaponInstance';
import { spawnProjectile } from './spawnProjectile';

const targets: Enemy[] = [];

/** Fires `count` homing darts at the nearest enemies (spare darts double up). */
export function fireHomingProjectile(state: RunState, weapon: WeaponInstance): boolean {
  const s = weapon.stats;
  const p = state.player;
  nearestEnemies(state, p.x, p.y, s.range, s.count, targets);
  if (targets.length === 0) return false;
  const damage = s.damage * state.playerStats.get('damage');
  for (let i = 0; i < s.count; i++) {
    const target = targets[i % targets.length]!;
    const angle = Math.atan2(target.y - p.y, target.x - p.x) + (i >= targets.length ? (i - targets.length + 1) * 0.35 : 0);
    const shot = spawnProjectile(state, angle, s, damage, weapon.def.evolved ? 'hunterDart' : 'dart');
    if (!shot) break;
    shot.target = target;
    shot.targetUid = target.uid;
  }
  return true;
}
