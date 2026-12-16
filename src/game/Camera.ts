import { CAMERA_TUNING } from '../data/player';
import type { Rect } from './types';

/**
 * World-space camera. The simulation owns it, because spawning and chunk
 * streaming need the visible area. The renderer only reads it.
 */
export class Camera {
  x = 0;
  y = 0;
  prevX = 0;
  prevY = 0;
  /** Visible world size in world units (set from the viewport on resize). */
  viewWidth = 480;
  viewHeight = 900;
  followRate: number = CAMERA_TUNING.followRate;

  savePrevious(): void {
    this.prevX = this.x;
    this.prevY = this.y;
  }

  /** Visible world rectangle around the current position, optionally grown by `margin`. */
  viewRect(out: Rect, margin = 0): Rect {
    const hw = this.viewWidth / 2 + margin;
    const hh = this.viewHeight / 2 + margin;
    out.minX = this.x - hw;
    out.maxX = this.x + hw;
    out.minY = this.y - hh;
    out.maxY = this.y + hh;
    return out;
  }

  snapTo(x: number, y: number): void {
    this.x = this.prevX = x;
    this.y = this.prevY = y;
  }
}
