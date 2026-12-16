/**
 * A sprite drawn once with vector commands into an offscreen canvas, then
 * blitted with drawImage every frame. `draw` works in world units with the
 * origin at the sprite's centre (which is also its anchor).
 */
export interface SpriteDef {
  /** Size of the sprite box in world units (include room for shadows). */
  w: number;
  h: number;
  draw(ctx: CanvasRenderingContext2D, variant: number): void;
  /** 3×3 colour matrix applied to the pixels after `draw` (themes recolour shared art). */
  tint?: readonly number[];
  /** Drawn after the tint, untinted (e.g. a theme accessory). */
  post?: (ctx: CanvasRenderingContext2D, variant: number) => void;
}

/** Applies a 3×3 colour matrix to every pixel of a canvas. */
function applyTint(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, m: readonly number[]): void {
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  const [a, b, c, e, f, g, h, i, j] = m as [number, number, number, number, number, number, number, number, number];
  for (let p = 0; p < d.length; p += 4) {
    if (d[p + 3] === 0) continue;
    const r = d[p]!;
    const gg = d[p + 1]!;
    const bb = d[p + 2]!;
    d[p] = a * r + b * gg + c * bb;
    d[p + 1] = e * r + f * gg + g * bb;
    d[p + 2] = h * r + i * gg + j * bb;
  }
  ctx.putImageData(img, 0, 0);
}

/**
 * Rasterises sprites at the current render scale (device px per world unit),
 * so they stay crisp at any zoom or DPR. Rebuilt when the scale changes.
 */
export class SpriteCache {
  private scale = 0;
  private readonly store = new Map<SpriteDef, Array<HTMLCanvasElement | undefined>>();

  /** Drops every rasterised sprite (e.g. when the theme changes). */
  clear(): void {
    this.store.clear();
  }

  setScale(scale: number): void {
    if (Math.abs(scale - this.scale) < 1e-4) return;
    this.scale = scale;
    this.store.clear();
  }

  get size(): number {
    let n = 0;
    for (const v of this.store.values()) for (const c of v) if (c) n++;
    return n;
  }

  get(def: SpriteDef, variant: number): HTMLCanvasElement {
    let variants = this.store.get(def);
    if (!variants) {
      variants = [];
      this.store.set(def, variants);
    }
    let canvas = variants[variant];
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.ceil(def.w * this.scale));
      canvas.height = Math.max(1, Math.ceil(def.h * this.scale));
      const ctx = canvas.getContext('2d', def.tint ? { willReadFrequently: true } : undefined);
      if (ctx) {
        ctx.scale(canvas.width / def.w, canvas.height / def.h);
        ctx.translate(def.w / 2, def.h / 2);
        ctx.save();
        def.draw(ctx, variant);
        ctx.restore();
        if (def.tint) applyTint(canvas, ctx, def.tint);
        if (def.post) {
          ctx.save();
          def.post(ctx, variant);
          ctx.restore();
        }
      }
      variants[variant] = canvas;
    }
    return canvas;
  }

  /** Draws a sprite centred on (x, y) in the current (world) transform, optionally scaled. */
  draw(ctx: CanvasRenderingContext2D, def: SpriteDef, variant: number, x: number, y: number, scale = 1): void {
    const w = def.w * scale;
    const h = def.h * scale;
    ctx.drawImage(this.get(def, variant), x - w / 2, y - h / 2, w, h);
  }
}
