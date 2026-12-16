import type { Poolable } from '../../core/EntityPool';
import type { Enemy } from './Enemy';

export type ProjectileVisual = 'dart' | 'pellet' | 'hunterDart' | 'novaPellet';

export class Projectile implements Poolable {
  poolSlot = -1;
  visual: ProjectileVisual = 'dart';
  x = 0;
  y = 0;
  prevX = 0;
  prevY = 0;
  vx = 0;
  vy = 0;
  speed = 0;
  radius = 0;
  damage = 0;
  knockback = 0;
  turnRate = 0;
  lifetime = 0;
  pierceLeft = 0;
  /** Homing target and its uid at the time of targeting. */
  target: Enemy | null = null;
  targetUid = 0;
  /** uid of the last enemy hit, so a piercing shot can't hit it twice in a row. */
  lastHitUid = 0;
  alive = false;

  reset(): void {
    this.visual = 'dart';
    this.x = this.y = this.prevX = this.prevY = 0;
    this.vx = this.vy = this.speed = this.radius = this.damage = 0;
    this.knockback = this.turnRate = this.lifetime = this.pierceLeft = 0;
    this.target = null;
    this.targetUid = this.lastHitUid = 0;
    this.alive = true;
  }
}
