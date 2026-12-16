import { ENEMIES } from '../../data/enemies';
import type { MissionDef, MissionEvent } from '../../data/missions';
import { BossBrain } from '../entities/BossBrain';
import type { RunState } from '../RunState';
import type { SpawnDirector } from './SpawnDirector';

/**
 * Fires the mission's timed beats in order: announces rushes, spawns the
 * miniboss (an elite) and the boss. A spawn that finds no valid point is
 * retried on the next tick.
 */
export class MissionDirector {
  private next = 0;

  constructor(
    private readonly state: RunState,
    private readonly spawner: SpawnDirector,
    readonly mission: MissionDef | undefined,
  ) {}

  /** The next beat that hasn't happened yet (for the HUD countdown). */
  get upcoming(): MissionEvent | null {
    return this.mission?.events[this.next] ?? null;
  }

  update(): void {
    const events = this.mission?.events;
    if (!events) return;
    while (this.next < events.length) {
      const ev = events[this.next]!;
      if (this.state.time < ev.at || !this.fire(ev)) return;
      this.next++;
      this.state.events.emit('missionEvent', ev);
    }
  }

  private fire(ev: MissionEvent): boolean {
    const s = this.state;
    if (ev.kind === 'rush') return true;
    const def = ENEMIES[ev.enemy ?? 'crusher'];
    if (ev.kind === 'elite') {
      return this.spawner.spawn(def, true, this.spawner.hpScale * (ev.hpScale ?? 1), 1) !== null;
    }
    // Boss
    const bossDef = this.mission!.boss;
    const body = this.spawner.spawn(ENEMIES[bossDef.enemy], false, ev.hpScale ?? 1, 1);
    if (!body) return false;
    s.boss = new BossBrain(bossDef, body, body.uid);
    return true;
  }
}
