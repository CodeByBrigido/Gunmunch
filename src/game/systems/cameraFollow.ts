import { damp } from '../../core/math';
import type { Camera } from '../Camera';
import type { Player } from '../entities/Player';

/** Smoothly follows the player (frame-rate independent exponential follow). */
export function updateCameraFollow(camera: Camera, player: Player, dt: number): void {
  camera.x = damp(camera.x, player.x, camera.followRate, dt);
  camera.y = damp(camera.y, player.y, camera.followRate, dt);
}
