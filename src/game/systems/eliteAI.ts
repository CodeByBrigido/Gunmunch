import { ELITE_ATTACK } from '../../data/enemies';
import type { Enemy } from '../entities/Enemy';
import type { RunState } from '../RunState';

/**
 * Elites shoot. Each elite on screen counts down; for the last
 * `windup` seconds it glows red (the renderer reads `attackWindup`), then
 * fires a pattern that depends on its archetype:
 * - brute: a slow ring, dodge through the gaps
 * - runner: one fast aimed shot
 * - others: a 3-shot aimed fan
 * Off-screen elites never fire, so a shot always has a visible source.
 */
export function updateEliteAttacks(state: RunState, dt: number): void {
  const v = state.view;
  const p = state.player;
  for (const e of state.enemies.active) {
    if (!e.alive || !e.elite) continue;
    if (e.x < v.minX || e.x > v.maxX || e.y < v.minY || e.y > v.maxY) {
      e.attackTimer = Math.max(e.attackTimer, ELITE_ATTACK.windup + 0.4);
      continue;
    }
    e.attackTimer -= dt;
    if (e.attackTimer > 0) continue;
    fire(state, e, Math.atan2(p.y - e.y, p.x - e.x));
    e.attackTimer = ELITE_ATTACK.cooldown + state.rng.combat.range(-0.4, 0.4);
  }
}

/** Seconds left of the red wind-up glow (0 when not winding up). */
export function eliteWindup(e: Enemy): number {
  return e.elite && e.attackTimer > 0 && e.attackTimer < ELITE_ATTACK.windup ? e.attackTimer : 0;
}

function fire(state: RunState, e: Enemy, aim: number): void {
  const a = ELITE_ATTACK;
  const arch = e.def.archetype;
  if (arch === 'brute') {
    for (let i = 0; i < a.ringCount; i++) shoot(state, e, aim + (i / a.ringCount) * Math.PI * 2, a.ringSpeed);
  } else if (arch === 'runner') {
    shoot(state, e, aim, a.fastSpeed);
  } else {
    for (const off of [-a.fanSpread, 0, a.fanSpread]) shoot(state, e, aim + off, a.speed);
  }
}

function shoot(state: RunState, e: Enemy, angle: number, speed: number): void {
  const shot = state.hostileShots.acquire();
  if (!shot) return;
  const cx = Math.cos(angle);
  const cy = Math.sin(angle);
  const a = ELITE_ATTACK;
  shot.reset(e.x + cx * e.radius, e.y + cy * e.radius, cx * speed, cy * speed, a.radius, a.damage, a.life);
}
