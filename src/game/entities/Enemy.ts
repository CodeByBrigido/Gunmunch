import type { EnemyDef } from '../../data/enemies';
import { ELITE_ATTACK, ELITE_RULES, ENEMIES } from '../../data/enemies';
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
  /** Elite variant: tougher, bigger, gold aura. */
  elite = false;
  contactDamage = 0;
  /** Elites only: seconds until the next shot. */
  attackTimer = 0;
  xp = 0;
  mass = 1;
  /** Run time when orbit weapons may hit this enemy again. */
  orbHitReadyAt = 0;
  /** Seconds left of Frost Nova chill (50% slower). */
  chill = 0;
  /** False once killed; the entity is released in the cleanup pass. */
  alive = false;

  reset(def: EnemyDef, uid: number, x: number, y: number, hpScale: number, elite = false): void {
    const m = elite ? ELITE_RULES : null;
    this.def = def;
    this.uid = uid;
    this.elite = elite;
    this.x = this.prevX = x;
    this.y = this.prevY = y;
    this.vx = this.vy = this.kx = this.ky = 0;
    this.radius = def.radius * (m?.radiusMul ?? 1);
    this.speed = def.speed * (m?.speedMul ?? 1);
    this.contactDamage = Math.round(def.contactDamage * (m?.damageMul ?? 1));
    this.xp = def.xp * (m?.xpMul ?? 1);
    this.mass = def.mass * (m?.massMul ?? 1);
    this.maxHp = this.hp = Math.round(def.maxHp * hpScale * (m?.hpMul ?? 1));
    this.flash = 0;
    this.attackTimer = ELITE_ATTACK.firstDelay;
    this.orbHitReadyAt = 0;
    this.chill = 0;
    this.alive = true;
  }

  /** Moves without a render streak (spawn, recycle). */
  teleport(x: number, y: number): void {
    this.x = this.prevX = x;
    this.y = this.prevY = y;
    this.kx = this.ky = 0;
  }
}
