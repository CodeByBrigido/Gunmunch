import type { Poolable } from '../../core/EntityPool';

/** A projectile fired at the player (boss volley). Hits the player, ignores enemies. */
export class HostileShot implements Poolable {
  poolSlot = -1;
  x = 0;
  y = 0;
  prevX = 0;
  prevY = 0;
  vx = 0;
  vy = 0;
  radius = 8;
  damage = 0;
  life = 0;
  alive = false;

  reset(x: number, y: number, vx: number, vy: number, radius: number, damage: number, life: number): void {
    this.x = this.prevX = x;
    this.y = this.prevY = y;
    this.vx = vx;
    this.vy = vy;
    this.radius = radius;
    this.damage = damage;
    this.life = life;
    this.alive = true;
  }
}
