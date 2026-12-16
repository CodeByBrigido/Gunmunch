import { damp } from '../../core/math';
import type { Player } from '../entities/Player';
import type { MoveIntent } from '../types';
import type { ChunkManager } from '../world/ChunkManager';
import { pushCircleOut, type Obstacle } from '../world/obstacles';

const nearby: Obstacle[] = [];
const COLLISION_PASSES = 2;

/** Moves the player from the intent, then resolves collisions with static obstacles. */
export function updatePlayerMovement(player: Player, intent: MoveIntent, world: ChunkManager, dt: number): void {
  // Clamp intent length to 1 so no input source can exceed max speed.
  let ix = intent.x;
  let iy = intent.y;
  const len = Math.hypot(ix, iy);
  if (len > 1) {
    ix /= len;
    iy /= len;
  }

  const targetVX = ix * player.moveSpeed;
  const targetVY = iy * player.moveSpeed;
  player.vx = damp(player.vx, targetVX, player.acceleration, dt);
  player.vy = damp(player.vy, targetVY, player.acceleration, dt);
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  if (len > 0.1) player.facing = Math.atan2(iy, ix);

  resolveObstacles(player, world);
}

function resolveObstacles(player: Player, world: ChunkManager): void {
  const startX = player.x;
  const startY = player.y;
  world.queryObstacles(player.x, player.y, player.radius + 4, nearby);
  for (let pass = 0; pass < COLLISION_PASSES; pass++) {
    let pushed = false;
    for (let i = 0; i < nearby.length; i++) {
      if (pushCircleOut(player, player.radius, nearby[i] as Obstacle)) pushed = true;
    }
    if (!pushed) break;
  }
  // Remove the velocity component that drove into the obstacle, so the
  // player slides along it instead of building speed against it.
  const px = player.x - startX;
  const py = player.y - startY;
  const pushLen = Math.hypot(px, py);
  if (pushLen > 1e-6) {
    const nx = px / pushLen;
    const ny = py / pushLen;
    const into = player.vx * nx + player.vy * ny;
    if (into < 0) {
      player.vx -= into * nx;
      player.vy -= into * ny;
    }
  }
}
