import { describe, expect, it } from 'vitest';
import { ABANDONED_CITY } from '../src/data/biomes';
import { ENEMIES } from '../src/data/enemies';
import type { WeaponId } from '../src/data/weapons';
import { Run } from '../src/game/Run';

const DT = 1 / 60;
const still = { x: 0, y: 0 };

function setup(weapon: WeaponId) {
  const run = new Run({ seed: 9, biome: ABANDONED_CITY, timeline: [], startingWeapons: [weapon] });
  run.setViewSize(480, 960);
  const enemies = [70, -110, 150].map((x, i) => {
    const e = run.state.enemies.acquire()!;
    e.reset(ENEMIES.husk, run.state.nextUid(), x, i * 30, 1000);
    return e;
  });
  return { run, enemies };
}

const total = (es: { hp: number }[]): number => es.reduce((a, e) => a + e.hp, 0);

describe('Phase 8 weapons', () => {
  const ids: WeaponId[] = ['laserBeam', 'staticField', 'attackDrones', 'chainSpark', 'boomerangDisc', 'proximityMines', 'frostNova', 'missilePod', 'thunderCall'];
  for (const id of ids) {
    it(`${id} damages nearby enemies within 5 s`, () => {
      const { run, enemies } = setup(id);
      const hp0 = total(enemies);
      for (let i = 0; i < 300; i++) {
        // Mines wait for enemies to walk in; everything else holds them still.
        if (id !== 'proximityMines') for (const e of enemies) e.speed = 0;
        run.tick(DT, still);
      }
      expect(total(enemies)).toBeLessThan(hp0);
    });
  }

  it('Frost Nova chills the enemies it hits', () => {
    const { run, enemies } = setup('frostNova');
    for (let i = 0; i < 60 && enemies[0]!.chill <= 0; i++) run.tick(DT, still);
    expect(enemies[0]!.chill).toBeGreaterThan(0);
  });

  it('Volatile Core makes kills explode into neighbours', () => {
    const run = new Run({ seed: 9, biome: ABANDONED_CITY, timeline: [], startingWeapons: ['seekerDart', 'volatileCore'] });
    run.setViewSize(480, 960);
    const weak = run.state.enemies.acquire()!;
    weak.reset(ENEMIES.husk, run.state.nextUid(), 120, 0, 0.01);
    const tough = run.state.enemies.acquire()!;
    tough.reset(ENEMIES.husk, run.state.nextUid(), 150, 30, 1000);
    tough.speed = weak.speed = 0;
    const hp0 = tough.hp;
    let blasted = false;
    for (let i = 0; i < 120 && !blasted; i++) {
      run.tick(DT, still);
      blasted = tough.hp < hp0 && !weak.alive;
    }
    expect(weak.alive).toBe(false);
    expect(tough.hp).toBeLessThan(hp0);
  });
});
