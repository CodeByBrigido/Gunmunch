/** Mutable 2D vector. Reused in place to avoid allocations in the loop. */
export interface Vec2 {
  x: number;
  y: number;
}

/**
 * What the player wants to do this tick, independent of the input device.
 * `x`/`y` form a direction with length in [0, 1] (analog magnitude).
 */
export interface MoveIntent {
  x: number;
  y: number;
}

/** Axis-aligned rectangle in world units. */
export interface Rect {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}
