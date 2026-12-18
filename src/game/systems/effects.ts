import type { EffectKind } from '../entities/Effect';
import type { RunState } from '../RunState';

export function spawnPuff(state: RunState, x: number, y: number, size: number): void {
  const fx = state.effects.acquire();
  if (fx) fx.reset(x, y, size, 0.35);
}

/** Expanding ring (bomb pickup). Follows nothing; purely visual. */
export function spawnShockwave(state: RunState, x: number, y: number, size: number): void {
  state.effects.acquire()?.reset(x, y, size, 0.45, 'shockwave');
}

/** Any effect kind; line kinds pass the end point too. */
export function spawnEffect(state: RunState, kind: EffectKind, x: number, y: number, size: number, duration: number, x2 = x, y2 = y, evo = false): void {
  const fx = state.effects.acquire();
  if (!fx) return;
  fx.reset(x, y, size, duration, kind);
  fx.x2 = x2;
  fx.y2 = y2;
  fx.evo = evo;
}

export function updateEffects(state: RunState, dt: number): void {
  for (const fx of state.effects.active) {
    fx.age += dt;
    if (fx.age >= fx.duration) fx.alive = false;
  }
}
