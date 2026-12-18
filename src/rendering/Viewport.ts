export interface ViewScaleOptions {
  /** World units visible across the screen width (portrait game). */
  worldWidth: number;
  /** Cap on world units visible vertically, for very tall screens. */
  maxWorldHeight: number;
}

/**
 * CSS pixels per world unit for a screen of the given CSS size.
 * Pure function so the zoom rule can be unit-tested for any screen.
 */
export function computeViewScale(cssWidth: number, cssHeight: number, opts: ViewScaleOptions): number {
  const w = Math.max(1, cssWidth);
  const h = Math.max(1, cssHeight);
  let scale = w / opts.worldWidth;
  if (h / scale > opts.maxWorldHeight) scale = h / opts.maxWorldHeight;
  return scale;
}

export interface ViewportOptions extends ViewScaleOptions {
  maxDevicePixelRatio: number;
}

/**
 * Keeps the canvas backing store matched to its CSS size and device pixel ratio,
 * and exposes the world scale. Resizing never touches world positions:
 * only this mapping changes.
 */
export class Viewport {
  cssWidth = 1;
  cssHeight = 1;
  pixelRatio = 1;
  /** CSS pixels per world unit. */
  worldScale = 1;
  /** Increments on every resize; consumers can cache work against it. */
  revision = 0;

  private readonly observer: ResizeObserver;

  constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly opts: ViewportOptions,
  ) {
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    window.addEventListener('orientationchange', this.resize);
    window.visualViewport?.addEventListener('resize', this.resize);
    this.resize();
  }

  /** World units visible horizontally / vertically. */
  get worldWidth(): number {
    return this.cssWidth / this.worldScale;
  }

  get worldHeight(): number {
    return this.cssHeight / this.worldScale;
  }

  /** Device pixels per world unit, i.e. the transform scale for drawing. */
  get renderScale(): number {
    return this.worldScale * this.pixelRatio;
  }

  readonly resize = (): void => {
    // Layout size, not getBoundingClientRect: the portrait lock may rotate the canvas.
    const cssWidth = Math.max(1, this.canvas.clientWidth);
    const cssHeight = Math.max(1, this.canvas.clientHeight);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, this.opts.maxDevicePixelRatio);
    const pxW = Math.round(cssWidth * pixelRatio);
    const pxH = Math.round(cssHeight * pixelRatio);

    if (this.canvas.width !== pxW) this.canvas.width = pxW;
    if (this.canvas.height !== pxH) this.canvas.height = pxH;

    this.cssWidth = cssWidth;
    this.cssHeight = cssHeight;
    this.pixelRatio = pixelRatio;
    this.worldScale = computeViewScale(cssWidth, cssHeight, this.opts);
    this.revision++;
  };

  dispose(): void {
    this.observer.disconnect();
    window.removeEventListener('orientationchange', this.resize);
    window.visualViewport?.removeEventListener('resize', this.resize);
  }
}
