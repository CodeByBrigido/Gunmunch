import type { WeaponBehavior } from '../../data/weapons';
import type { RunState } from '../../game/RunState';
import { fireHomingProjectile } from './behaviors/homingProjectile';
import { updateOrbit } from './behaviors/orbit';
import { fireSpreadShot } from './behaviors/spreadShot';
import { fireBeam, fireBoomerang, fireChain, fireMines, fireMissiles, fireNova, fireStrike, updateAura, updateDeathBlast, updateDrones } from './behaviors/extra';
import type { WeaponInstance } from './WeaponInstance';

/**
 * Behaviour registry. A new weapon kind is one entry:
 * - `cooldown` behaviours fire when ready and report whether they had a target;
 * - `continuous` behaviours update every tick (orbits, auras).
 */
type Behavior =
  | { kind: 'cooldown'; fire: (state: RunState, weapon: WeaponInstance) => boolean }
  | { kind: 'continuous'; update: (state: RunState, weapon: WeaponInstance, dt: number) => void };

const BEHAVIORS: Record<WeaponBehavior, Behavior> = {
  homingProjectile: { kind: 'cooldown', fire: fireHomingProjectile },
  spreadShot: { kind: 'cooldown', fire: fireSpreadShot },
  orbit: { kind: 'continuous', update: updateOrbit },
  beam: { kind: 'cooldown', fire: fireBeam },
  deathBlast: { kind: 'continuous', update: updateDeathBlast },
  aura: { kind: 'continuous', update: updateAura },
  drones: { kind: 'continuous', update: updateDrones },
  chain: { kind: 'cooldown', fire: fireChain },
  boomerang: { kind: 'cooldown', fire: fireBoomerang },
  mines: { kind: 'cooldown', fire: fireMines },
  nova: { kind: 'cooldown', fire: fireNova },
  missiles: { kind: 'cooldown', fire: fireMissiles },
  strike: { kind: 'cooldown', fire: fireStrike },
};

/** When nothing is in range, retry this often instead of every tick. */
const RETRY_DELAY = 0.1;

export function updateWeapons(state: RunState, dt: number): void {
  if (!state.player.alive) return;
  const attackSpeed = state.playerStats.get('attackSpeed');
  // Kills since the last update feed death-blast weapons; their own kills wait a tick.
  state.lastKills.length = 0;
  for (const v of state.killQueue) state.lastKills.push(v);
  state.killQueue.length = 0;
  for (const w of state.weapons) {
    const b = BEHAVIORS[w.def.behavior];
    if (b.kind === 'continuous') {
      b.update(state, w, dt);
      continue;
    }
    w.cooldown -= dt;
    if (w.cooldown > 0) continue;
    const fired = b.fire(state, w);
    if (fired) state.events.emit('weaponFired', { behavior: w.def.behavior, evolved: w.def.evolved === true });
    w.cooldown = fired ? w.cooldown + w.stats.cooldown / attackSpeed : RETRY_DELAY;
    if (w.cooldown < 0) w.cooldown = 0;
  }
}
