import { SPAWN_RULES } from '../../data/spawnTimeline';
import type { Enemy } from '../entities/Enemy';
import type { RunState } from '../RunState';
import type { SpawnDirector } from '../spawn/SpawnDirector';
import { pushCircleOut, type Obstacle } from '../world/obstacles';

const neighbours = new Int32Array(64);
const nearby: Obstacle[] = [];
const MAX_NEIGHBOURS = 8;
/** Fraction of an overlap each enemy resolves per tick (both sides do it). */
const SEPARATION = 0.35;
const KNOCKBACK_DECAY = 10;

/**
 * Enemy movement: pursue the player, separate from neighbours (crowds
 * instead of one blob), stay out of the player's body and obstacles, slide
 * around obstacles, and recycle enemies left far behind.
 * Expects `state.enemyGrid` built from current positions.
 */
export function updateEnemies(state: RunState, director: SpawnDirector, dt: number): void {
  const { player, camera, enemyGrid } = state;
  const list = state.enemies.active;
  const halfDiag = Math.hypot(camera.viewWidth, camera.viewHeight) / 2;
  const leash = halfDiag * SPAWN_RULES.leash + SPAWN_RULES.margin + SPAWN_RULES.band;
  const leash2 = leash * leash;
  const kbDecay = Math.exp(-KNOCKBACK_DECAY * dt);
  const onScreenX = camera.viewWidth / 2 + 40;
  const onScreenY = camera.viewHeight / 2 + 40;

  for (let i = 0; i < list.length; i++) {
    const e = list[i] as Enemy;
    // The boss moves in its own state machine (bossAI).
    if (!e.alive || e.def.archetype === 'boss') continue;
    e.prevX = e.x;
    e.prevY = e.y;
    if (e.flash > 0) e.flash -= dt;
    let speed = e.speed;
    if (e.chill > 0) {
      e.chill -= dt;
      speed *= 0.5;
    }

    let dx = player.x - e.x;
    let dy = player.y - e.y;
    const d2 = dx * dx + dy * dy;
    if (d2 > leash2) {
      director.recycle(e);
      continue;
    }
    const dist = Math.sqrt(d2);
    if (dist > 1e-6) {
      dx /= dist;
      dy /= dist;
    }
    e.vx = dx * speed;
    e.vy = dy * speed;
    e.kx *= kbDecay;
    e.ky *= kbDecay;
    e.x += (e.vx + e.kx) * dt;
    e.y += (e.vy + e.ky) * dt;

    // Separation. Off-screen enemies only every other tick (cheap, invisible).
    const onScreen = Math.abs(e.x - camera.x) < onScreenX && Math.abs(e.y - camera.y) < onScreenY;
    if (onScreen || ((e.uid + state.ticks) & 1) === 0) {
      const n = enemyGrid.query(e.x, e.y, e.radius + state.maxEnemyRadius, neighbours);
      let handled = 0;
      for (let k = 0; k < n && handled < MAX_NEIGHBOURS; k++) {
        const o = list[neighbours[k]!] as Enemy;
        if (o === e || !o.alive) continue;
        const ox = e.x - o.x;
        const oy = e.y - o.y;
        const minD = e.radius + o.radius;
        const od2 = ox * ox + oy * oy;
        if (od2 >= minD * minD) continue;
        handled++;
        const od = Math.sqrt(od2);
        if (od > 1e-6) {
          const push = ((minD - od) / od) * SEPARATION;
          e.x += ox * push;
          e.y += oy * push;
        } else {
          e.x += (e.uid & 1 ? 1 : -1) * 0.5;
        }
      }
    }

    // Don't overlap the player's body: enemies surround instead of stacking.
    const px = e.x - player.x;
    const py = e.y - player.y;
    const minP = e.radius + player.radius;
    const pd2 = px * px + py * py;
    if (pd2 < minP * minP && pd2 > 1e-9) {
      const pd = Math.sqrt(pd2);
      const k = (minP - pd) / pd;
      e.x += px * k;
      e.y += py * k;
    }

    resolveObstacles(state, e, dx, dy, dt);
  }
}

/**
 * Pushes the enemy out of obstacles. If an obstacle blocks the way to the
 * player head-on, the enemy steps sideways along it so it doesn't get stuck
 * against wide props.
 */
function resolveObstacles(state: RunState, e: Enemy, dirX: number, dirY: number, dt: number): void {
  const startX = e.x;
  const startY = e.y;
  state.world.queryObstacles(e.x, e.y, e.radius + 2, nearby);
  if (nearby.length === 0) return;
  for (let i = 0; i < nearby.length; i++) pushCircleOut(e, e.radius, nearby[i] as Obstacle);
  const nx = e.x - startX;
  const ny = e.y - startY;
  const len = Math.hypot(nx, ny);
  if (len < 1e-6) return;
  const ux = nx / len;
  const uy = ny / len;
  if (dirX * ux + dirY * uy < -0.6) {
    // Tangent along the obstacle surface, toward the player's side when possible.
    let tx = -uy;
    let ty = ux;
    const toward = tx * dirX + ty * dirY;
    if (toward < 0 || (Math.abs(toward) < 0.05 && (e.uid & 1) === 1)) {
      tx = -tx;
      ty = -ty;
    }
    e.x += tx * e.speed * dt;
    e.y += ty * e.speed * dt;
    for (let i = 0; i < nearby.length; i++) pushCircleOut(e, e.radius, nearby[i] as Obstacle);
  }
}
