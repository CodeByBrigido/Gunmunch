/**
 * Stateless integer hashing. Used where results must depend only on inputs,
 * not on call order: deterministic world chunks from (seed, chunkX, chunkY).
 */

/** Hash a 32-bit integer (lowbias32 finalizer). */
export function hash32(x: number): number {
  x |= 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x7feb352d);
  x ^= x >>> 15;
  x = Math.imul(x, 0x846ca68b);
  x ^= x >>> 16;
  return x >>> 0;
}

/** Hash a seed with two integer coordinates. Returns an unsigned 32-bit integer. */
export function hash2(seed: number, x: number, y: number): number {
  let h = hash32(seed ^ 0x9e3779b9);
  h = hash32(h ^ Math.imul(x | 0, 0x85ebca6b));
  h = hash32(h ^ Math.imul(y | 0, 0xc2b2ae35));
  return h;
}

/** Map an unsigned 32-bit hash to [0, 1). */
export function hashToUnit(h: number): number {
  return (h >>> 0) / 4294967296;
}

/** Hash a string to an unsigned 32-bit integer (FNV-1a), e.g. to turn "?seed=abc" into a number. */
export function hashString(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
