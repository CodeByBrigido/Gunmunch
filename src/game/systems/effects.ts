import type { RunState } from '../RunState';

export function spawnPuff(state: RunState, x: number, y: number, size: number): void {
  const fx = state.effects.acquire();
  if (fx) fx.reset(x, y, size, 0.35);
}

/** Expanding ring (bomb pickup). Follows nothing; purely visual. */
export function spawnShockwave(state: RunState, x: number, y: number, size: number): void {
  state.effects.acquire()?.reset(x, y, size, 0.45, 'shockwave');
}

export function updateEffects(state: RunState, dt: number): void {
  for (const fx of state.effects.active) {
    fx.age += dt;
    if (fx.age >= fx.duration) fx.alive = false;
  }
}
