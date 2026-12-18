import { PICKUP_RULES, xpTier } from '../../data/pickups';
import type { Pickup } from '../entities/Pickup';
import type { RunState } from '../RunState';
import { triggerBomb, triggerMagnet } from './caches';

/**
 * Drops an XP crystal. Past the crystal cap, the value merges into the
 * nearest existing crystal instead (bigger crystal, no extra entity).
 */
export function dropXp(state: RunState, x: number, y: number, value: number): void {
  const pool = state.pickups;
  if (pool.count >= PICKUP_RULES.maxXpCrystals) {
    let best: Pickup | null = null;
    let bestD = Infinity;
    for (const c of pool.active) {
      if (!c.alive || c.magnetized || c.kind !== 'xp') continue;
      const d = (c.x - x) ** 2 + (c.y - y) ** 2;
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    if (best) {
      best.value += value;
      best.tier = xpTier(best.value);
      return;
    }
  }
  const p = pool.acquire();
  if (p) p.reset(x, y, value, xpTier(value));
}

/** Drops a medkit (elites drop one). Heals a share of max HP on pickup. */
export function dropMedkit(state: RunState, x: number, y: number): void {
  state.pickups.acquire()?.reset(x, y, PICKUP_RULES.medkitHeal, 0, 'medkit');
}

/**
 * Crystals inside the pickup radius are attracted: a small hop away, then they
 * accelerate toward the player and are only counted when they touch the player.
 */
export function updatePickups(state: RunState, dt: number): void {
  const player = state.player;
  const r2 = player.pickupRadius * player.pickupRadius;
  for (const c of state.pickups.active) {
    if (!c.alive) continue;
    c.prevX = c.x;
    c.prevY = c.y;
    const dx = player.x - c.x;
    const dy = player.y - c.y;
    const d2 = dx * dx + dy * dy;
    if (!c.magnetized) {
      if (d2 >= r2) continue;
      c.magnetized = true;
      c.speed = PICKUP_RULES.magnetStartSpeed;
    }
    c.speed = Math.min(PICKUP_RULES.magnetMaxSpeed, c.speed + PICKUP_RULES.magnetAcceleration * dt);
    const d = Math.sqrt(d2);
    const step = c.speed * dt;
    if (d <= player.radius || (step > 0 && d - step <= player.radius)) {
      c.alive = false;
      if (c.kind === 'medkit') {
        player.hp = Math.min(player.maxHp, player.hp + Math.round(player.maxHp * c.value));
        continue;
      }
      if (c.kind === 'magnet') {
        triggerMagnet(state);
        continue;
      }
      if (c.kind === 'bomb') {
        triggerBomb(state);
        continue;
      }
      const xp = c.value * state.playerStats.get('xpGain');
      state.stats.xp += xp;
      state.events.emit('xpCollected', { value: xp });
      continue;
    }
    if (d > 1e-6) {
      c.x += (dx / d) * step;
      c.y += (dy / d) * step;
    }
  }
}
