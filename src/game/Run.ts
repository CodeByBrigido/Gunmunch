import { RunState, type RunConfig } from './RunState';
import { updateCameraFollow } from './systems/cameraFollow';
import { updatePlayerMovement } from './systems/playerMovement';
import type { MoveIntent, Rect } from './types';

/**
 * Owns the fixed tick order of a run. Pure simulation: no DOM or canvas,
 * so it runs the same in unit tests and in the browser.
 */
export class Run {
  readonly state: RunState;
  private readonly view: Rect = { minX: 0, minY: 0, maxX: 0, maxY: 0 };

  constructor(config: RunConfig) {
    this.state = new RunState(config);
    this.state.camera.snapTo(this.state.player.x, this.state.player.y);
    this.state.world.update(this.state.camera.viewRect(this.view));
  }

  /** Visible world size in world units; call on resize. */
  setViewSize(width: number, height: number): void {
    this.state.camera.viewWidth = width;
    this.state.camera.viewHeight = height;
  }

  tick(dt: number, intent: MoveIntent): void {
    const s = this.state;
    s.player.savePrevious();
    s.camera.savePrevious();

    // Tick order (later phases slot in where marked):
    // 1. player movement + static collision
    updatePlayerMovement(s.player, intent, s.world, dt);
    // 2. camera
    updateCameraFollow(s.camera, s.player, dt);
    // 3. world streaming around the camera
    s.world.update(s.camera.viewRect(this.view));
    // Phase 2+: spawn director, enemy AI, weapons, collisions/damage, pickups.

    s.time += dt;
    s.ticks++;
  }
}
