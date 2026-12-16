import type { Poolable } from '../../core/EntityPool';

/** XP crystals, medkits, and the supply cache drops (magnet, bomb). */
export type PickupKind = 'xp' | 'medkit' | 'magnet' | 'bomb';

export class Pickup implements Poolable {
  poolSlot = -1;
  kind: PickupKind = 'xp';
  x = 0;
  y = 0;
  prevX = 0;
  prevY = 0;
  /** XP for crystals; share of max HP healed for medkits. */
  value = 0;
  /** Visual size tier (derived from value). */
  tier = 0;
  /** True once inside the pickup radius: flies to the player. */
  magnetized = false;
  /** Speed toward the player while magnetized (negative = hopping away). */
  speed = 0;
  alive = false;

  reset(x: number, y: number, value: number, tier: number, kind: PickupKind = 'xp'): void {
    this.kind = kind;
    this.x = this.prevX = x;
    this.y = this.prevY = y;
    this.value = value;
    this.tier = tier;
    this.magnetized = false;
    this.speed = 0;
    this.alive = true;
  }
}
