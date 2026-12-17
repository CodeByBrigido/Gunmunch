import type { Enemy } from '../entities/Enemy';
import type { RunState } from '../RunState';

const hits = new Int32Array(64);
/** Extra reach so enemies pressed against the player still connect. */
const CONTACT_SLACK = 3;

/**
 * Single entry point for hurting the player (contact, boss attacks, shots).
 * Gated by invulnerability frames and god mode. Returns true if it landed.
 */
export function damagePlayer(state: RunState, amount: number): boolean {
  const p = state.player;
  if (p.invulnerable > 0 || p.godMode || !p.alive) return false;
  amount = Math.max(1, Math.round(amount * (1 - Math.min(0.6, state.playerStats.get('defense')))));
  p.hp = Math.max(0, p.hp - amount);
  p.invulnerable = p.invulnerableTime;
  state.stats.damageTaken += amount;
  state.events.emit('playerDamaged', { amount });
  return true;
}

/** Ticks i-frames, then lets the first enemy touching the player deal contact damage. */
export function updateContactDamage(state: RunState, dt: number): void {
  const p = state.player;
  if (p.invulnerable > 0) p.invulnerable -= dt;
  if (p.invulnerable > 0 || p.godMode || !p.alive) return;

  const list = state.enemies.active;
  const n = state.enemyGrid.query(p.x, p.y, p.radius + state.maxEnemyRadius + CONTACT_SLACK, hits);
  for (let k = 0; k < n; k++) {
    const e = list[hits[k]!] as Enemy;
    if (!e.alive) continue;
    const reach = p.radius + e.radius + CONTACT_SLACK;
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    if (dx * dx + dy * dy > reach * reach) continue;
    damagePlayer(state, e.contactDamage);
    return;
  }
}
