import type { Poolable } from '../../core/EntityPool';

export type EffectKind = 'puff' | 'shockwave';

/** Short-lived visual effect (death puff). Pure visuals: never affects gameplay. */
export class Effect implements Poolable {
  poolSlot = -1;
  kind: EffectKind = 'puff';
  x = 0;
  y = 0;
  age = 0;
  duration = 0;
  size = 0;
  alive = false;

  reset(x: number, y: number, size: number, duration: number, kind: EffectKind = 'puff'): void {
    this.kind = kind;
    this.x = x;
    this.y = y;
    this.size = size;
    this.age = 0;
    this.duration = duration;
    this.alive = true;
  }
}
