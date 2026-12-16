/**
 * Engine-level configuration. Gameplay balance values do NOT live here:
 * they go in src/data/ once those systems exist.
 */
export const ENGINE_CONFIG = {
  /** Simulation rate. Gameplay is tuned against this fixed step. */
  simulationHz: 60,
  /** Longest frame the loop will simulate; longer stalls are clamped. */
  maxFrameSeconds: 0.25,
  /** Max simulation steps per rendered frame before dropping time. */
  maxStepsPerFrame: 5,
  /** Device pixel ratio cap. Above 2 costs a lot of fill rate for little visible gain. */
  maxDevicePixelRatio: 2,
  view: {
    /**
     * Target visible world area in world units squared. The zoom keeps this
     * area roughly constant on every screen, so phones and desktops see a
     * similar amount of the world (fair spawning distances).
     */
    targetVisibleArea: 1_000_000,
    /** The short side of the screen always shows at least this many world units. */
    minShortSideWorld: 600,
  },
} as const;

export interface UrlOptions {
  seed: string;
  debug: boolean;
}

export function readUrlOptions(search: string): UrlOptions {
  const params = new URLSearchParams(search);
  return {
    seed: params.get('seed') ?? 'gunmunch',
    // The debug readout stays on by default during early development.
    debug: params.get('debug') !== '0',
  };
}
