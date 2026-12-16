import { ENEMIES, type EnemyDef, type EnemyId } from '../../data/enemies';
import { SPAWN_RULES, type SpawnSegment } from '../../data/spawnTimeline';
import type { Enemy } from '../entities/Enemy';
import type { RunState } from '../RunState';
import type { Rect, Vec2 } from '../types';
import { circleOverlaps, type Obstacle } from '../world/obstacles';
import { findSpawnPoint, type PlacementParams } from './spawnPlacement';

/**
 * Decides when, what and where enemies spawn, from the data timeline:
 * a spawn budget accumulates at the segment's rate, enemies come from its
 * weighted table, and every spawn is placed outside the visible area.
 */
export class SpawnDirector {
  private budget = 0;
  timeline: readonly SpawnSegment[];
  private readonly view: Rect = { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  private readonly point: Vec2 = { x: 0, y: 0 };
  private readonly nearby: Obstacle[] = [];
  private readonly params: PlacementParams = {
    view: this.view,
    margin: SPAWN_RULES.margin,
    band: SPAWN_RULES.band,
    radius: 0,
    dirX: 0,
    dirY: 0,
    aheadBias: SPAWN_RULES.aheadBias,
    attempts: SPAWN_RULES.attempts,
  };
  private readonly blocked: (x: number, y: number, r: number) => boolean;

  constructor(
    private readonly state: RunState,
    timeline: readonly SpawnSegment[],
  ) {
    this.timeline = timeline;
    this.blocked = (x, y, r) => {
      const list = this.state.world.queryObstacles(x, y, r, this.nearby);
      for (let i = 0; i < list.length; i++) if (circleOverlaps(x, y, r, list[i] as Obstacle)) return true;
      return false;
    };
  }

  segmentAt(time: number): SpawnSegment | undefined {
    for (const s of this.timeline) if (time >= s.from && time < s.to) return s;
    return this.timeline[this.timeline.length - 1];
  }

  update(dt: number): void {
    const s = this.state;
    const seg = this.segmentAt(s.time);
    if (!seg) return;
    const cap = Math.min(seg.maxAlive, SPAWN_RULES.hardCap);
    if (s.enemies.count >= cap) {
      this.budget = Math.min(this.budget, 1);
      return;
    }
    this.budget += seg.rate * dt;
    while (this.budget >= 1 && s.enemies.count < cap) {
      this.budget -= 1;
      const def = this.pickEnemy(seg);
      if (!def) break;
      if (!this.place(def.radius, SPAWN_RULES.aheadBias)) {
        s.stats.spawnRejected++;
        continue;
      }
      const enemy = s.enemies.acquire();
      if (!enemy) break;
      enemy.reset(def, s.nextUid(), this.point.x, this.point.y, seg.hpScale ?? 1);
      s.stats.spawned++;
    }
  }

  /** Moves an enemy that fell far behind back into the spawn band, ahead of the player. */
  recycle(enemy: Enemy): boolean {
    if (!this.place(enemy.radius, 1)) return false;
    enemy.teleport(this.point.x, this.point.y);
    this.state.stats.recycled++;
    return true;
  }

  private place(radius: number, aheadBias: number): boolean {
    const s = this.state;
    s.camera.viewRect(this.view);
    const speed = Math.hypot(s.player.vx, s.player.vy);
    this.params.radius = radius;
    this.params.aheadBias = aheadBias;
    this.params.dirX = speed > 20 ? s.player.vx / speed : 0;
    this.params.dirY = speed > 20 ? s.player.vy / speed : 0;
    return findSpawnPoint(this.params, s.rng.spawn, this.blocked, this.point);
  }

  private pickEnemy(seg: SpawnSegment): EnemyDef | null {
    let total = 0;
    for (const id in seg.weights) total += seg.weights[id as EnemyId] ?? 0;
    if (total <= 0) return null;
    let roll = this.state.rng.spawn.next() * total;
    for (const id in seg.weights) {
      roll -= seg.weights[id as EnemyId] ?? 0;
      if (roll < 0) return ENEMIES[id as EnemyId];
    }
    return null;
  }
}
