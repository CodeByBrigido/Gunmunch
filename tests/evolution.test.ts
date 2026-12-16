import { describe, expect, it } from 'vitest';
import { applyUpgrade, buildSnapshot } from '../src/combat/upgrades/applyUpgrade';
import { buildCandidates, rollOffer, type BuildSnapshot } from '../src/combat/upgrades/upgradePool';
import { Random } from '../src/core/Random';
import { ABANDONED_CITY } from '../src/data/biomes';
import type { PassiveId } from '../src/data/passives';
import { BASE_WEAPON_IDS, WEAPONS, evolvedFrom, weaponMaxLevel, type WeaponId } from '../src/data/weapons';
import { ENEMIES } from '../src/data/enemies';
import { Run } from '../src/game/Run';

function snap(weapons: Array<[WeaponId, number]>, passives: Array<[PassiveId, number]>): BuildSnapshot {
  return { weapons: new Map(weapons), passives: new Map(passives) };
}

const max = (id: WeaponId): number => weaponMaxLevel(WEAPONS[id]);

describe('weapon evolutions', () => {
  it('every base weapon has a recipe pointing at an evolved weapon', () => {
    for (const id of BASE_WEAPON_IDS) {
      const evo = WEAPONS[id].evolution;
      expect(evo).toBeDefined();
      expect(WEAPONS[evo!.into].evolved).toBe(true);
      expect(evolvedFrom(evo!.into)).toBe(id);
    }
  });

  it('is offered only when the weapon is maxed and its passive is owned', () => {
    const kinds = (b: BuildSnapshot) => buildCandidates(b).filter((o) => o.kind === 'evolve');
    expect(kinds(snap([['seekerDart', max('seekerDart') - 1]], [['powerCore', 1]]))).toHaveLength(0);
    expect(kinds(snap([['seekerDart', max('seekerDart')]], []))).toHaveLength(0);
    const ready = kinds(snap([['seekerDart', max('seekerDart')]], [['powerCore', 1]]));
    expect(ready).toHaveLength(1);
    expect(ready[0]!.id).toBe('hunterSwarm');
    expect(ready[0]!.from).toBe('seekerDart');
  });

  it('a ready evolution always takes the first card', () => {
    const b = snap([['scattergun', max('scattergun')]], [['rapidTrigger', 1]]);
    for (let seed = 1; seed < 20; seed++) {
      const offer = rollOffer(b, new Random(seed));
      expect(offer[0]!.kind).toBe('evolve');
      expect(offer[0]!.id).toBe('novaBlaster');
      expect(offer.length).toBeGreaterThan(1);
    }
  });

  it('evolved weapons are never offered as new, and the base stops appearing', () => {
    const b = snap([['orbitOrbs', 1], ['gravityRing', 1]], []);
    const ids = buildCandidates(b).map((o) => o.id);
    expect(ids).not.toContain('hunterSwarm');
    expect(ids).not.toContain('novaBlaster');
    expect(buildCandidates(snap([['gravityRing', 1]], [])).map((o) => o.id)).not.toContain('orbitOrbs');
  });

  it('applying replaces the weapon in place and announces it', () => {
    const run = new Run({ seed: 3, biome: ABANDONED_CITY, timeline: [], startingWeapons: ['seekerDart'] });
    const s = run.state;
    while (!s.weapons[0]!.isMaxed) s.weapons[0]!.levelUp();
    s.passives.set('powerCore', 1);
    let announced = '';
    s.events.on('weaponEvolved', (e) => (announced = e.id));
    const evo = buildCandidates(buildSnapshot(s)).find((o) => o.kind === 'evolve')!;
    applyUpgrade(s, evo);
    expect(s.weapons).toHaveLength(1);
    expect(s.weapons[0]!.def.id).toBe('hunterSwarm');
    expect(announced).toBe('hunterSwarm');
  });

  it('Nova Blaster fires a full ring', () => {
    const run = new Run({ seed: 4, biome: ABANDONED_CITY, timeline: [], startingWeapons: ['novaBlaster'] });
    run.setViewSize(480, 960);
    const s = run.state;
    const e = s.enemies.acquire()!;
    e.reset(ENEMIES.husk, s.nextUid(), 150, 0, 100);
    for (let i = 0; i < 60 && s.projectiles.count === 0; i++) run.tick(1 / 60, { x: 0, y: 0 });
    expect(s.projectiles.count).toBe(WEAPONS.novaBlaster.base.count);
  });
});
