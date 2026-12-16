/**
 * Fixed-timestep accumulator, kept free of browser APIs so it can be unit-tested.
 *
 * - The simulation always advances in steps of exactly `stepSeconds`.
 * - Long frames (tab stalls, GC pauses) are clamped to `maxFrameSeconds`.
 * - At most `maxStepsPerFrame` steps run per frame. Leftover time is dropped,
 *   so a slow device slows the game down instead of freezing (no "spiral of death").
 * - `alpha` in [0, 1) tells the renderer how far it is between the last two steps.
 */
export class FixedStepper {
  private accumulator = 0;

  constructor(
    readonly stepSeconds: number,
    readonly maxFrameSeconds = 0.25,
    readonly maxStepsPerFrame = 5,
  ) {}

  /** Returns how many simulation steps to run for a frame of `frameSeconds`. */
  advance(frameSeconds: number): number {
    const dt = Math.min(Math.max(frameSeconds, 0), this.maxFrameSeconds);
    this.accumulator += dt;
    let steps = 0;
    while (this.accumulator >= this.stepSeconds && steps < this.maxStepsPerFrame) {
      this.accumulator -= this.stepSeconds;
      steps++;
    }
    if (steps === this.maxStepsPerFrame && this.accumulator >= this.stepSeconds) {
      this.accumulator = 0;
    }
    return steps;
  }

  get alpha(): number {
    return this.accumulator / this.stepSeconds;
  }

  reset(): void {
    this.accumulator = 0;
  }
}

export interface LoopHandlers {
  /** One fixed simulation step. `dt` is always the fixed step in seconds. */
  update(dt: number): void;
  /** Draw the latest state. `alpha` interpolates between the previous and current step. */
  render(alpha: number, frameSeconds: number): void;
}

/** requestAnimationFrame driver around FixedStepper. */
export class GameLoop {
  private readonly stepper: FixedStepper;
  private rafId = 0;
  private lastTime = -1;
  private running = false;

  constructor(
    private readonly handlers: LoopHandlers,
    stepSeconds: number,
    maxFrameSeconds?: number,
    maxStepsPerFrame?: number,
  ) {
    this.stepper = new FixedStepper(stepSeconds, maxFrameSeconds, maxStepsPerFrame);
  }

  get isRunning(): boolean {
    return this.running;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTime = -1;
    this.stepper.reset();
    this.rafId = requestAnimationFrame(this.frame);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
  }

  private readonly frame = (time: number): void => {
    if (!this.running) return;
    const frameSeconds = this.lastTime < 0 ? 0 : (time - this.lastTime) / 1000;
    this.lastTime = time;

    const steps = this.stepper.advance(frameSeconds);
    for (let i = 0; i < steps; i++) this.handlers.update(this.stepper.stepSeconds);
    this.handlers.render(this.stepper.alpha, frameSeconds);

    this.rafId = requestAnimationFrame(this.frame);
  };
}
