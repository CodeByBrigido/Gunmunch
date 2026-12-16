export interface Positioned {
  x: number;
  y: number;
}

/**
 * Uniform hashed grid for broad-phase queries over many moving points
 * (enemies). Works in an unbounded world because cells are hashed into a
 * fixed table. Rebuilt every tick with a counting sort into flat typed
 * arrays: no allocations.
 *
 * Query results are INDICES into the array passed to `build`. Distance checks
 * are the caller's job (a hashed cell can hold far-away points).
 */
export class SpatialGrid {
  private readonly mask: number;
  private readonly cellStart: Int32Array;
  private readonly cursor: Int32Array;
  private readonly items: Int32Array;
  private readonly cellOf: Int32Array;
  private readonly stamp: Int32Array;
  private queryId = 0;
  private count = 0;

  constructor(
    readonly cellSize: number,
    readonly capacity: number,
    tableBits = 12,
  ) {
    const size = 1 << tableBits;
    this.mask = size - 1;
    this.cellStart = new Int32Array(size + 1);
    this.cursor = new Int32Array(size);
    this.items = new Int32Array(capacity);
    this.cellOf = new Int32Array(capacity);
    this.stamp = new Int32Array(capacity);
  }

  private hash(cx: number, cy: number): number {
    return (Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663)) & this.mask;
  }

  build(points: readonly Positioned[]): void {
    const n = Math.min(points.length, this.capacity);
    this.count = n;
    const start = this.cellStart;
    start.fill(0);
    const inv = 1 / this.cellSize;
    for (let i = 0; i < n; i++) {
      const p = points[i] as Positioned;
      const h = this.hash(Math.floor(p.x * inv), Math.floor(p.y * inv));
      this.cellOf[i] = h;
      start[h + 1]!++;
    }
    for (let h = 0; h < this.mask + 1; h++) {
      start[h + 1]! += start[h]!;
      this.cursor[h] = start[h]!;
    }
    for (let i = 0; i < n; i++) {
      const h = this.cellOf[i]!;
      this.items[this.cursor[h]!++] = i;
    }
  }

  /**
   * Writes the indices of points in cells overlapping the circle's bounding
   * box into `out` (each index at most once). Returns how many were written.
   */
  query(x: number, y: number, r: number, out: Int32Array): number {
    if (this.count === 0) return 0;
    const inv = 1 / this.cellSize;
    const minCX = Math.floor((x - r) * inv);
    const maxCX = Math.floor((x + r) * inv);
    const minCY = Math.floor((y - r) * inv);
    const maxCY = Math.floor((y + r) * inv);
    const id = ++this.queryId;
    let n = 0;
    for (let cy = minCY; cy <= maxCY; cy++) {
      for (let cx = minCX; cx <= maxCX; cx++) {
        const h = this.hash(cx, cy);
        const end = this.cellStart[h + 1]!;
        for (let k = this.cellStart[h]!; k < end; k++) {
          const i = this.items[k]!;
          if (this.stamp[i] === id) continue;
          this.stamp[i] = id;
          if (n < out.length) out[n++] = i;
        }
      }
    }
    return n;
  }
}
