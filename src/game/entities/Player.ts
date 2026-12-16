import { PLAYER_BASE } from '../../data/player';

export class Player {
  x = 0;
  y = 0;
  /** Position at the previous tick, for render interpolation. */
  prevX = 0;
  prevY = 0;
  vx = 0;
  vy = 0;
  /** Facing angle in radians (0 = +x). Follows the movement direction. */
  facing = -Math.PI / 2;
  radius: number = PLAYER_BASE.radius;
  moveSpeed: number = PLAYER_BASE.moveSpeed;
  acceleration: number = PLAYER_BASE.acceleration;
  maxHp: number = PLAYER_BASE.maxHp;
  hp: number = PLAYER_BASE.maxHp;
  pickupRadius: number = PLAYER_BASE.pickupRadius;
  invulnerableTime: number = PLAYER_BASE.invulnerableTime;
  /** HP per second. */
  regen: number = PLAYER_BASE.regen;
  /** Seconds of invulnerability left. */
  invulnerable = 0;
  /** Debug: ignore all damage (stress tests). */
  godMode = false;

  get alive(): boolean {
    return this.hp > 0;
  }

  savePrevious(): void {
    this.prevX = this.x;
    this.prevY = this.y;
  }
}
