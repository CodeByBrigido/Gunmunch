import { PICKUP_RULES, xpTier } from '../../data/pickups';
import type { Pickup } from '../entities/Pickup';
import type { RunState } from '../RunState';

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
      if (!c.alive || c.magnetized) continue;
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

/** Crystals inside the pickup radius fly to the player and are collected on contact. */
export function updatePickups(state: RunState, dt: number): void {
  const player = state.player;
  const r2 = player.pickupRadius * player.pickupRadius;
  const step = PICKUP_RULES.magnetSpeed * dt;
  for (const c of state.pickups.active) {
    if (!c.alive) continue;
    c.prevX = c.x;
    c.prevY = c.y;
    const dx = player.x - c.x;
    const dy = player.y - c.y;
    const d2 = dx * dx + dy * dy;
    if (!c.magnetized && d2 < r2) c.magnetized = true;
    if (!c.magnetized) continue;
    const d = Math.sqrt(d2);
    if (d <= player.radius + step) {
      c.alive = false;
      state.stats.xp += c.value;
      state.events.emit('xpCollected', { value: c.value });
      continue;
    }
    c.x += (dx / d) * step;
    c.y += (dy / d) * step;
  }
}
