/**
 * Engine-level configuration. Gameplay balance values do NOT live here:
 * they go in src/data/.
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
     * The game is portrait-only. Every phone sees the same world WIDTH, so
     * horizontal threat distance is identical on all devices. Taller phones
     * see a little more vertically, up to maxWorldHeight.
     */
    worldWidth: 480,
    maxWorldHeight: 1100,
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
    // Debug tools are hidden unless ?debug=1 (or the secret tap on the timer).
    debug: params.get('debug') === '1',
  };
}
