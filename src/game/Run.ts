import { ABANDONED_CITY } from '../data/biomes';
import { PHASE2_TIMELINE, STRESS_TIMELINE } from '../data/spawnTimeline';
import { updateProjectiles } from '../combat/projectiles';
import { applyUpgrade, buildSnapshot, syncPlayerStats } from '../combat/upgrades/applyUpgrade';
import { rollOffer } from '../combat/upgrades/upgradePool';
import { updateWeapons } from '../combat/weapons/WeaponSystem';
import { xpToNextLevel } from '../data/xpCurve';
import { RunState, type RunConfig } from './RunState';
import { SpawnDirector } from './spawn/SpawnDirector';
import { updateCameraFollow } from './systems/cameraFollow';
import { updateContactDamage } from './systems/contactDamage';
import { updateEffects } from './systems/effects';
import { updateEnemies } from './systems/enemyAI';
import { updatePickups } from './systems/pickups';
import { updatePlayerMovement } from './systems/playerMovement';
import type { MoveIntent, Rect } from './types';

const isDead = (e: { alive: boolean }): boolean => !e.alive;

/** Default run setup until missions and loadouts exist (Phases 4 and 6). */
export function defaultRunConfig(seed: number): RunConfig {
  return { seed, biome: ABANDONED_CITY, timeline: PHASE2_TIMELINE, startingWeapons: ['seekerDart'] };
}

/**
 * Owns the fixed tick order of a run. Pure simulation: no DOM or canvas,
 * so it runs the same in unit tests and in the browser.
 */
export class Run {
  readonly state: RunState;
  readonly director: SpawnDirector;
  private readonly view: Rect = { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  private stress = false;

  constructor(config: RunConfig) {
    this.state = new RunState(config);
    syncPlayerStats(this.state);
    this.state.player.hp = this.state.player.maxHp;
    this.director = new SpawnDirector(this.state, config.timeline);
    this.state.events.on('xpCollected', ({ value }) => this.gainXp(value));
    this.state.camera.snapTo(this.state.player.x, this.state.player.y);
    this.state.world.update(this.state.camera.viewRect(this.view));
  }

  get isStress(): boolean {
    return this.stress;
  }

  /** Debug: flood enemies up to the cap and make the player invulnerable. */
  setStress(on: boolean): void {
    this.stress = on;
    this.director.timeline = on ? STRESS_TIMELINE : this.state.config.timeline;
    this.state.player.godMode = on;
  }

  /** True while level-up cards are shown: the simulation is frozen. */
  get isChoosingUpgrade(): boolean {
    return this.state.offer !== null;
  }

  /** Applies the chosen card. Opens the next offer if more level-ups are pending. */
  chooseUpgrade(index: number): void {
    const s = this.state;
    const option = s.offer?.[index];
    if (!option) return;
    applyUpgrade(s, option);
    s.progress.pendingLevelUps--;
    s.offer = null;
    this.openOfferIfPending();
  }

  private gainXp(value: number): void {
    const p = this.state.progress;
    p.xp += value;
    while (p.xp >= p.xpToNext) {
      p.xp -= p.xpToNext;
      p.level++;
      p.xpToNext = xpToNextLevel(p.level);
      p.pendingLevelUps++;
      this.state.events.emit('levelUp', { level: p.level });
    }
  }

  private openOfferIfPending(): void {
    const s = this.state;
    if (s.offer || s.progress.pendingLevelUps <= 0 || s.outcome !== 'running') return;
    s.offer = rollOffer(buildSnapshot(s), s.rng.upgrades);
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
    if (s.outcome !== 'running' || s.offer) {
      // Frozen (defeat or level-up choice): keep interpolation steady.
      this.freezeInterpolation();
      return;
    }

    // 1. Player movement + static collision, regeneration
    updatePlayerMovement(s.player, intent, s.world, dt);
    if (s.player.regen > 0) s.player.hp = Math.min(s.player.maxHp, s.player.hp + s.player.regen * dt);
    // 2. Camera
    updateCameraFollow(s.camera, s.player, dt);
    // 3. World streaming around the camera
    s.world.update(s.camera.viewRect(this.view));
    // 4. Spawn director (new enemies appear outside the view)
    this.director.update(dt);
    // 5. Enemy AI: grid from current positions, then move/separate/recycle
    s.enemyGrid.build(s.enemies.active);
    updateEnemies(s, this.director, dt);
    // 6. Rebuild the grid at new positions for all combat queries this tick
    s.enemyGrid.build(s.enemies.active);
    // 7. Contact damage to the player
    updateContactDamage(s, dt);
    // 8. Weapons fire, 9. projectiles move and hit
    updateWeapons(s, dt);
    updateProjectiles(s, dt);
    // 10. XP pickups, 11. visual effects
    updatePickups(s, dt);
    updateEffects(s, dt);
    // 12. Cleanup: release everything that died this tick (grid indices are no longer used)
    s.enemies.releaseWhere(isDead);
    s.projectiles.releaseWhere(isDead);
    s.pickups.releaseWhere(isDead);
    s.effects.releaseWhere(isDead);

    s.time += dt;
    s.ticks++;

    if (!s.player.alive) {
      s.outcome = 'defeat';
      s.events.emit('playerDefeated', { time: s.time });
      return;
    }
    // Level-ups earned this tick pause the game behind the card screen.
    this.openOfferIfPending();
  }

  private freezeInterpolation(): void {
    const s = this.state;
    for (const e of s.enemies.active) {
      e.prevX = e.x;
      e.prevY = e.y;
    }
    for (const p of s.projectiles.active) {
      p.prevX = p.x;
      p.prevY = p.y;
    }
    for (const c of s.pickups.active) {
      c.prevX = c.x;
      c.prevY = c.y;
    }
    for (const w of s.weapons) w.prevOrbitAngle = w.orbitAngle;
  }
}
