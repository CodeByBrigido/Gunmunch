import type { Enemy } from '../../../game/entities/Enemy';
import type { RunState } from '../../../game/RunState';
import { damageEnemy } from '../../damage';
import type { WeaponInstance } from '../WeaponInstance';

const candidates = new Int32Array(64);
const TAU = Math.PI * 2;

/** Orb positions are derived from the angle, so the renderer can draw them too. */
export function orbPosition(weapon: WeaponInstance, angle: number, index: number, cx: number, cy: number, out: { x: number; y: number }): void {
  const n = Math.max(1, Math.round(weapon.stats.count));
  const a = angle + (index / n) * TAU;
  out.x = cx + Math.cos(a) * weapon.stats.orbitRadius;
  out.y = cy + Math.sin(a) * weapon.stats.orbitRadius;
}

const pos = { x: 0, y: 0 };

/** Rotates the orbs and damages enemies they touch (each enemy at most once per hit interval). */
export function updateOrbit(state: RunState, weapon: WeaponInstance, dt: number): void {
  const s = weapon.stats;
  const p = state.player;
  weapon.prevOrbitAngle = weapon.orbitAngle;
  weapon.orbitAngle += s.orbitSpeed * state.playerStats.get('attackSpeed') * dt;
  if (weapon.orbitAngle > TAU * 1000) {
    weapon.orbitAngle -= TAU * 1000;
    weapon.prevOrbitAngle -= TAU * 1000;
  }
  const damage = s.damage * state.playerStats.get('damage');
  const list = state.enemies.active;
  const n = Math.max(1, Math.round(s.count));
  for (let i = 0; i < n; i++) {
    orbPosition(weapon, weapon.orbitAngle, i, p.x, p.y, pos);
    const found = state.enemyGrid.query(pos.x, pos.y, s.projectileRadius + state.maxEnemyRadius, candidates);
    for (let k = 0; k < found; k++) {
      const e = list[candidates[k]!] as Enemy;
      if (!e.alive || e.orbHitReadyAt > state.time) continue;
      const reach = s.projectileRadius + e.radius;
      const dx = e.x - pos.x;
      const dy = e.y - pos.y;
      if (dx * dx + dy * dy > reach * reach) continue;
      e.orbHitReadyAt = state.time + s.hitInterval;
      // Knock enemies outward, away from the player.
      const ox = e.x - p.x;
      const oy = e.y - p.y;
      const od = Math.hypot(ox, oy) || 1;
      damageEnemy(state, e, damage, ox / od, oy / od, s.knockback);
    }
  }
}
