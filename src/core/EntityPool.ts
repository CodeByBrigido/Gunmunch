/** Anything stored in an EntityPool. `poolSlot` is its index in `active` (-1 when free). */
export interface Poolable {
  poolSlot: number;
}

/**
 * Fixed-capacity object pool with a dense active list.
 * - No allocations after construction.
 * - `release` is O(1) swap-remove, so `active` order is not stable.
 *   Release entities in a cleanup pass (or iterate backwards), never while
 *   other code holds indices into `active`.
 * - The caller resets every field after `acquire` (each entity has `reset`).
 */
export class EntityPool<T extends Poolable> {
  readonly active: T[] = [];
  private readonly free: T[] = [];

  constructor(
    readonly capacity: number,
    create: () => T,
  ) {
    for (let i = 0; i < capacity; i++) {
      const item = create();
      item.poolSlot = -1;
      this.free.push(item);
    }
  }

  get count(): number {
    return this.active.length;
  }

  /** Returns a free entity, or null when the pool is exhausted (callers must handle it). */
  acquire(): T | null {
    const item = this.free.pop();
    if (!item) return null;
    item.poolSlot = this.active.length;
    this.active.push(item);
    return item;
  }

  release(item: T): void {
    const slot = item.poolSlot;
    if (slot < 0 || this.active[slot] !== item) return;
    const last = this.active.pop() as T;
    if (last !== item) {
      this.active[slot] = last;
      last.poolSlot = slot;
    }
    item.poolSlot = -1;
    this.free.push(item);
  }

  /** Releases every active entity for which `dead` returns true. */
  releaseWhere(dead: (item: T) => boolean): void {
    for (let i = this.active.length - 1; i >= 0; i--) {
      const item = this.active[i] as T;
      if (dead(item)) this.release(item);
    }
  }

  clear(): void {
    for (let i = this.active.length - 1; i >= 0; i--) this.release(this.active[i] as T);
  }
}
