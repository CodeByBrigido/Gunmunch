import type { BiomeDef } from '../data/biomes';
import { Camera } from './Camera';
import { Player } from './entities/Player';
import { ChunkManager } from './world/ChunkManager';

/** Everything needed to start a run. Loadouts, missions and modifiers join this later. */
export interface RunConfig {
  seed: number;
  biome: BiomeDef;
}

/** All live state of one run. Dropping this object ends the run cleanly. */
export class RunState {
  readonly player = new Player();
  readonly camera = new Camera();
  readonly world: ChunkManager;
  /** Simulated seconds since the run started (stops while paused). */
  time = 0;
  ticks = 0;

  constructor(readonly config: RunConfig) {
    this.world = new ChunkManager(config.seed, config.biome);
  }
}
