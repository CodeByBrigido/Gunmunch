import type { BossDef } from '../../data/bosses';
import type { Enemy } from './Enemy';

export type BossAction = 'chase' | 'chargeWindup' | 'charging' | 'slamWindup' | 'volleyWindup' | 'recover';
export type BossAttack = 'charge' | 'slam' | 'volley';

/**
 * Boss state machine data. The boss body is a regular pooled Enemy (so all
 * weapons hit it); this holds what only the boss needs.
 * chase → windup (telegraph) → attack → recover → chase …
 */
export class BossBrain {
  action: BossAction = 'chase';
  /** Seconds left in the current action. */
  timer: number;
  /** Length of the current telegraph (for drawing its fill progress). */
  telegraphTotal = 1;
  phase: 1 | 2 = 1;
  lastAttack: BossAttack | null = null;
  /** Charge direction and distance left. */
  dirX = 1;
  dirY = 0;
  chargeLeft = 0;
  chargeHit = false;
  /** Slam target centres (flat x,y pairs), fixed when the telegraph starts. */
  readonly slams: number[] = [];

  constructor(
    readonly def: BossDef,
    readonly enemy: Enemy,
    readonly uid: number,
  ) {
    this.timer = def.chaseTime[0];
  }

  /** True while the body still belongs to this boss (not killed, slot not reused). */
  get alive(): boolean {
    return this.enemy.alive && this.enemy.uid === this.uid;
  }

  get telegraphProgress(): number {
    return 1 - Math.max(0, this.timer) / this.telegraphTotal;
  }
}
