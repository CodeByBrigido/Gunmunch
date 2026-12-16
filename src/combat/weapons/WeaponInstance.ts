import type { WeaponDef } from '../../data/weapons';

/** A weapon the player owns during a run. Levels and evolution arrive in Phase 3. */
export class WeaponInstance {
  level = 1;
  /** Seconds until the next shot. Starts short so the first shot comes quickly. */
  cooldown = 0.3;

  constructor(readonly def: WeaponDef) {}
}
