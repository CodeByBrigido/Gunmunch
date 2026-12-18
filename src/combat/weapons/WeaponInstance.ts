import { weaponMaxLevel, weaponStatsAt, type WeaponDef, type WeaponStats } from '../../data/weapons';

/** A weapon the player owns during a run. */
export class WeaponInstance {
  level = 1;
  stats: WeaponStats;
  /** Seconds until the next shot. Starts short so the first shot comes quickly. */
  cooldown = 0.3;
  /** Orbit weapons: current and previous angle (for render interpolation). */
  orbitAngle = 0;
  prevOrbitAngle = 0;

  constructor(readonly def: WeaponDef) {
    this.stats = weaponStatsAt(def, 1);
  }

  get maxLevel(): number {
    return weaponMaxLevel(this.def);
  }

  get isMaxed(): boolean {
    return this.level >= this.maxLevel;
  }

  levelUp(): void {
    if (this.isMaxed) return;
    this.level++;
    this.stats = weaponStatsAt(this.def, this.level);
  }
}
