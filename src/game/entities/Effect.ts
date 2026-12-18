import type { Poolable } from '../../core/EntityPool';

/**
 * puff: death puff · shockwave: bomb ring · beam: laser line (x,y → x2,y2) ·
 * bolt: lightning segment · blast: explosion · strike: sky lightning ·
 * frost: icy ring · heal: green plus signs rising · fetch: inward ring.
 */
export type EffectKind = 'puff' | 'shockwave' | 'beam' | 'bolt' | 'blast' | 'strike' | 'frost' | 'heal' | 'fetch';

/** Short-lived visual effect. Pure visuals: never affects gameplay. */
export class Effect implements Poolable {
  poolSlot = -1;
  kind: EffectKind = 'puff';
  x = 0;
  y = 0;
  /** Second point for line effects (beam, bolt). */
  x2 = 0;
  y2 = 0;
  age = 0;
  duration = 0;
  size = 0;
  /** Random-looking but deterministic per effect (bolt zig-zag). */
  seed = 0;
  /** Drawn in the evolved weapon style. */
  evo = false;
  alive = false;

  reset(x: number, y: number, size: number, duration: number, kind: EffectKind = 'puff'): void {
    this.kind = kind;
    this.x = this.x2 = x;
    this.y = this.y2 = y;
    this.size = size;
    this.age = 0;
    this.duration = duration;
    this.seed = (x * 7 + y * 13) | 0;
    this.evo = false;
    this.alive = true;
  }
}
