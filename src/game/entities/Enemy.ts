import type { EnemyDef } from '../../data/enemies';
import { ENEMIES } from '../../data/enemies';
import type { Poolable } from '../../core/EntityPool';

export class Enemy implements Poolable {
  poolSlot = -1;
  /** Unique per spawn. Lets projectiles detect that a pooled target was reused. */
  uid = 0;
  def: EnemyDef = ENEMIES.husk;
  x = 0;
  y = 0;
  prevX = 0;
  prevY = 0;
  vx = 0;
  vy = 0;
  /** Knockback velocity, decays quickly. */
  kx = 0;
  ky = 0;
  radius = 0;
  speed = 0;
  hp = 0;
  maxHp = 0;
  /** Seconds left of the white hit flash. */
  flash = 0;
  /** Run time when orbit weapons may hit this enemy again. */
  orbHitReadyAt = 0;
  /** False once killed; the entity is released in the cleanup pass. */
  alive = false;

  reset(def: EnemyDef, uid: number, x: number, y: number, hpScale: number): void {
    this.def = def;
    this.uid = uid;
    this.x = this.prevX = x;
    this.y = this.prevY = y;
    this.vx = this.vy = this.kx = this.ky = 0;
    this.radius = def.radius;
    this.speed = def.speed;
    this.maxHp = this.hp = Math.round(def.maxHp * hpScale);
    this.flash = 0;
    this.orbHitReadyAt = 0;
    this.alive = true;
  }

  /** Moves without a render streak (spawn, recycle). */
  teleport(x: number, y: number): void {
    this.x = this.prevX = x;
    this.y = this.prevY = y;
    this.kx = this.ky = 0;
  }
}
