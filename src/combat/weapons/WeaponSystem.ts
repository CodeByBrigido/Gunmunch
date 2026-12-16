import type { WeaponBehavior } from '../../data/weapons';
import type { RunState } from '../../game/RunState';
import { fireHomingProjectile } from './behaviors/homingProjectile';
import type { WeaponInstance } from './WeaponInstance';

type Behavior = (state: RunState, weapon: WeaponInstance) => boolean;

/** Behaviour registry: new weapon kinds register one function here. */
const BEHAVIORS: Record<WeaponBehavior, Behavior> = {
  homingProjectile: fireHomingProjectile,
};

/** When nothing is in range, retry this often instead of every tick. */
const RETRY_DELAY = 0.1;

export function updateWeapons(state: RunState, dt: number): void {
  if (!state.player.alive) return;
  for (const w of state.weapons) {
    w.cooldown -= dt;
    if (w.cooldown > 0) continue;
    const fired = BEHAVIORS[w.def.behavior](state, w);
    w.cooldown = fired ? w.cooldown + w.def.cooldown : RETRY_DELAY;
    if (w.cooldown < 0) w.cooldown = 0;
  }
}
