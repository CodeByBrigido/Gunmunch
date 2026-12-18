import type { MoveIntent, Vec2 } from '../game/types';
import { DEFAULT_STICK, stickVector, type StickTuning } from './joystickMath';

/** What the renderer needs to draw the stick, in CSS pixels relative to the canvas. */
export interface JoystickView {
  active: boolean;
  baseX: number;
  baseY: number;
  knobX: number;
  knobY: number;
  radius: number;
}

/**
 * Virtual joystick: touch anywhere on the play surface, the base appears
 * under the finger and stays fixed there until release; drag to move. Built on Pointer Events, so it also
 * works with a mouse drag when testing in a desktop browser.
 */
export class TouchJoystick {
  readonly view: JoystickView;
  private pointerId: number | null = null;
  private readonly base: Vec2 = { x: 0, y: 0 };
  private readonly vec: Vec2 = { x: 0, y: 0 };
  private hasBeenUsed = false;

  constructor(
    private readonly surface: HTMLElement,
    private readonly tuning: StickTuning = DEFAULT_STICK,
    private readonly onFirstUse?: () => void,
    /** Rotation (radians) applied to the surface by the portrait lock. */
    private readonly getRotation: () => number = () => 0,
  ) {
    this.view = { active: false, baseX: 0, baseY: 0, knobX: 0, knobY: 0, radius: tuning.radius };
    surface.addEventListener('pointerdown', this.onDown);
    surface.addEventListener('pointermove', this.onMove);
    surface.addEventListener('pointerup', this.onUp);
    surface.addEventListener('pointercancel', this.onUp);
    surface.addEventListener('lostpointercapture', this.onUp);
    window.addEventListener('blur', this.release);
  }

  /** Writes the current move intent. */
  read(out: MoveIntent): void {
    out.x = this.vec.x;
    out.y = this.vec.y;
  }

  /** Drops the current touch (e.g. on pause). */
  readonly release = (): void => {
    this.pointerId = null;
    this.vec.x = 0;
    this.vec.y = 0;
    this.view.active = false;
  };

  /**
   * Converts a pointer position to the surface's own (unrotated) CSS pixel
   * coordinates, so the stick works the same while the portrait lock rotates it.
   */
  private local(e: PointerEvent): Vec2 {
    const rect = this.surface.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const a = -this.getRotation();
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    return {
      x: dx * cos - dy * sin + this.surface.clientWidth / 2,
      y: dx * sin + dy * cos + this.surface.clientHeight / 2,
    };
  }

  private readonly onDown = (e: PointerEvent): void => {
    if (this.pointerId !== null) return;
    // UI controls (buttons) handle their own taps.
    if (e.target instanceof Element && e.target.closest('button, [data-ui]')) return;
    e.preventDefault();
    this.pointerId = e.pointerId;
    this.surface.setPointerCapture?.(e.pointerId);
    const p = this.local(e);
    // Keep the whole base on screen when touching near an edge.
    const r = this.tuning.radius;
    const w = this.surface.clientWidth;
    const h = this.surface.clientHeight;
    this.base.x = Math.min(Math.max(p.x, r), Math.max(r, w - r));
    this.base.y = Math.min(Math.max(p.y, r), Math.max(r, h - r));
    this.update(p.x, p.y);
    if (!this.hasBeenUsed) {
      this.hasBeenUsed = true;
      this.onFirstUse?.();
    }
  };

  private readonly onMove = (e: PointerEvent): void => {
    if (e.pointerId !== this.pointerId) return;
    e.preventDefault();
    const p = this.local(e);
    this.update(p.x, p.y);
  };

  private readonly onUp = (e: PointerEvent): void => {
    if (e.pointerId !== this.pointerId) return;
    this.release();
  };

  private update(fingerX: number, fingerY: number): void {
    // The base stays exactly where the finger first touched. Going past the
    // ring keeps full speed in that direction; the knob is clamped on screen.
    stickVector(fingerX - this.base.x, fingerY - this.base.y, this.tuning, this.vec);
    const v = this.view;
    v.active = true;
    v.baseX = this.base.x;
    v.baseY = this.base.y;
    v.knobX = fingerX;
    v.knobY = fingerY;
  }

  dispose(): void {
    this.surface.removeEventListener('pointerdown', this.onDown);
    this.surface.removeEventListener('pointermove', this.onMove);
    this.surface.removeEventListener('pointerup', this.onUp);
    this.surface.removeEventListener('pointercancel', this.onUp);
    this.surface.removeEventListener('lostpointercapture', this.onUp);
    window.removeEventListener('blur', this.release);
  }
}
