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
    const cap = Math.min(Math.round(seg.maxAlive * SPAWN_RULES.densityMul), SPAWN_RULES.hardCap);
    if (s.enemies.count >= cap) {
      this.budget = Math.min(this.budget, 1);
      return;
    }
    this.budget += seg.rate * SPAWN_RULES.densityMul * dt;
    while (this.budget >= 1 && s.enemies.count < cap) {
      this.budget -= 1;
      const def = this.pickEnemy(seg);
      if (!def) break;
      const eliteChance = (seg.eliteChance ?? 0) + s.enemyMods.eliteChanceAdd;
      const elite = eliteChance > 0 && s.rng.spawn.next() < eliteChance;
      const size = elite ? 1 : Math.min(def.pack ?? 1, cap - s.enemies.count);
      if (size > 1) {
        // A pack costs one budget point per member.
        this.budget -= this.spawnPack(def, size, seg.hpScale ?? 1) - 1;
      } else if (!this.spawn(def, elite, seg.hpScale ?? 1, SPAWN_RULES.aheadBias)) {
        break;
      }
    }
  }

  /** Current segment HP scale (used for elites and event spawns). */
  get hpScale(): number {
    return this.segmentAt(this.state.time)?.hpScale ?? 1;
  }

  /**
   * Spawns one enemy outside the view. Returns it, or null if no valid
   * point was found (counted as a rejection) or the pool is full.
   */
  spawn(def: EnemyDef, elite: boolean, hpScale: number, aheadBias: number): Enemy | null {
    const s = this.state;
    if (!this.place(def.radius * (elite ? 1.3 : 1), aheadBias)) {
      s.stats.spawnRejected++;
      return null;
    }
    const enemy = s.enemies.acquire();
    if (!enemy) return null;
    enemy.reset(def, s.nextUid(), this.point.x, this.point.y, hpScale * s.enemyMods.hpMul, elite);
    enemy.speed *= s.enemyMods.speedMul;
      enemy.contactDamage = Math.round(enemy.contactDamage * s.enemyMods.damageMul);
    s.stats.spawned++;
    return enemy;
  }

  /**
   * Swarm: one placement, members scattered around it (each still clear of
   * obstacles; the offset is smaller than the spawn margin, so all stay off-screen).
   */
  private spawnPack(def: EnemyDef, size: number, hpScale: number): number {
    const s = this.state;
    if (!this.place(def.radius, SPAWN_RULES.aheadBias)) {
      s.stats.spawnRejected++;
      return 1;
    }
    const cx = this.point.x;
    const cy = this.point.y;
    const spread = Math.max(0, SPAWN_RULES.margin - def.radius - 2);
    let made = 0;
    for (let i = 0; i < size; i++) {
      const a = s.rng.spawn.next() * Math.PI * 2;
      const r = i === 0 ? 0 : spread * Math.sqrt(s.rng.spawn.next());
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (this.blocked(x, y, def.radius)) continue;
      const enemy = s.enemies.acquire();
      if (!enemy) break;
      enemy.reset(def, s.nextUid(), x, y, hpScale * s.enemyMods.hpMul);
      enemy.speed *= s.enemyMods.speedMul;
      enemy.contactDamage = Math.round(enemy.contactDamage * s.enemyMods.damageMul);
      s.stats.spawned++;
      made++;
    }
    return Math.max(1, made);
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
