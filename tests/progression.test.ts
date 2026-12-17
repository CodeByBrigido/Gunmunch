import { describe, expect, it } from 'vitest';
import { applyUpgrade } from '../src/combat/upgrades/applyUpgrade';
import { buildCandidates, rollOffer, type BuildSnapshot, type UpgradeOption } from '../src/combat/upgrades/upgradePool';
import { StatBlock } from '../src/combat/stats/StatBlock';
import { Random } from '../src/core/Random';
import { ABANDONED_CITY } from '../src/data/biomes';
import { ENEMIES } from '../src/data/enemies';
import { PASSIVE_IDS, PASSIVES, type PassiveId } from '../src/data/passives';
import { PLAYER_BASE } from '../src/data/player';
import { SLOT_LIMITS, WEAPON_IDS, WEAPONS, weaponMaxLevel, weaponStatsAt, type WeaponId } from '../src/data/weapons';
import { xpToNextLevel } from '../src/data/xpCurve';
import { Run } from '../src/game/Run';
import { dropXp } from '../src/game/systems/pickups';

const DT = 1 / 60;
const still = { x: 0, y: 0 };

function quietRun(weapons: WeaponId[] = []): Run {
  const run = new Run({ seed: 5, biome: ABANDONED_CITY, timeline: [], startingWeapons: weapons });
  run.setViewSize(480, 960);
  return run;
}

function snapshot(weapons: Array<[WeaponId, number]>, passives: Array<[PassiveId, number]>): BuildSnapshot {
  return { weapons: new Map(weapons), passives: new Map(passives) };
}

function option(kind: UpgradeOption['kind'], id: UpgradeOption['id']): UpgradeOption {
  return { kind, id, title: '', text: '', fromLevel: 0, toLevel: 1, maxLevel: 5, rarity: 'common', weight: 1 };
}

describe('StatBlock', () => {
  it('applies (base + Σflat) × (1 + Σpct) and removes by source', () => {
    const st = new StatBlock({ maxHp: 100, moveSpeed: 150, damage: 1, attackSpeed: 1, pickupRadius: 70, regen: 0, critChance: 0, critDamage: 1.5, defense: 0, attack: 0, xpGain: 1 });
    st.add({ stat: 'maxHp', op: 'flat', value: 20, source: 'a' });
    st.add({ stat: 'maxHp', op: 'pct', value: 0.1, source: 'b' });
    st.add({ stat: 'maxHp', op: 'pct', value: 0.1, source: 'b' });
    expect(st.get('maxHp')).toBeCloseTo(144);
    expect(st.get('moveSpeed')).toBe(150);
    st.removeSource('b');
    expect(st.get('maxHp')).toBe(120);
  });
});

describe('XP and levels', () => {
  it('the XP curve grows with level', () => {
    for (let l = 1; l < 40; l++) expect(xpToNextLevel(l + 1)).toBeGreaterThan(xpToNextLevel(l));
    expect(xpToNextLevel(1)).toBeGreaterThanOrEqual(5);
  });

  it('a big XP gain queues several level-ups, one choice at a time', () => {
    const run = quietRun(['seekerDart']);
    const s = run.state;
    const needed = xpToNextLevel(1) + xpToNextLevel(2) + 1;
    s.events.emit('xpCollected', { value: needed });
    expect(s.progress.level).toBe(3);
    expect(s.progress.pendingLevelUps).toBe(2);
    expect(s.progress.xp).toBe(1);
    run.tick(DT, still);
    expect(run.isChoosingUpgrade).toBe(true);
    run.chooseUpgrade(0);
    expect(s.progress.pendingLevelUps).toBe(1);
    expect(run.isChoosingUpgrade).toBe(true);
    run.chooseUpgrade(0);
    expect(s.progress.pendingLevelUps).toBe(0);
    expect(run.isChoosingUpgrade).toBe(false);
  });

  it('the simulation is frozen while choosing and resumes after', () => {
    const run = quietRun(['seekerDart']);
    const s = run.state;
    s.events.emit('xpCollected', { value: xpToNextLevel(1) });
    run.tick(DT, still);
    expect(run.isChoosingUpgrade).toBe(true);
    const t = s.time;
    const x = s.player.x;
    for (let i = 0; i < 60; i++) run.tick(DT, { x: 1, y: 0 });
    expect(s.time).toBe(t);
    expect(s.player.x).toBe(x);
    run.chooseUpgrade(1);
    for (let i = 0; i < 10; i++) run.tick(DT, { x: 1, y: 0 });
    expect(s.time).toBeGreaterThan(t);
    expect(s.player.x).toBeGreaterThan(x);
  });

  it('ignores an invalid card index', () => {
    const run = quietRun(['seekerDart']);
    run.state.events.emit('xpCollected', { value: xpToNextLevel(1) });
    run.tick(DT, still);
    run.chooseUpgrade(9);
    expect(run.isChoosingUpgrade).toBe(true);
  });
});

describe('upgrade pool', () => {
  it('offers distinct cards and never maxed items', () => {
    const maxDart = weaponMaxLevel(WEAPONS.seekerDart);
    const build = snapshot([['seekerDart', maxDart]], [['powerCore', PASSIVES.powerCore.maxLevel]]);
    const rng = new Random(3);
    for (let i = 0; i < 200; i++) {
      const offer = rollOffer(build, rng);
      expect(offer).toHaveLength(3);
      expect(new Set(offer.map((o) => o.id)).size).toBe(3);
      for (const o of offer) expect(o.id === 'seekerDart' || o.id === 'powerCore').toBe(false);
    }
  });

  it('respects slot limits', () => {
    const weapons = WEAPON_IDS.slice(0, SLOT_LIMITS.weapons).map((id) => [id, 1] as [WeaponId, number]);
    const passives = PASSIVE_IDS.slice(0, SLOT_LIMITS.passives).map((id) => [id, 1] as [PassiveId, number]);
    const cands = buildCandidates(snapshot(weapons, passives));
    if (weapons.length >= SLOT_LIMITS.weapons) expect(cands.some((c) => c.kind === 'weaponNew')).toBe(false);
    expect(cands.some((c) => c.kind === 'passiveNew')).toBe(false);
    expect(cands.length).toBeGreaterThan(0);
  });

  it('always includes an upgrade for something owned when possible', () => {
    const build = snapshot([['seekerDart', 1]], []);
    const rng = new Random(99);
    for (let i = 0; i < 300; i++) {
      const offer = rollOffer(build, rng);
      expect(offer.some((o) => o.kind === 'weaponLevel' || o.kind === 'passiveLevel')).toBe(true);
    }
  });

  it('falls back to a heal when nothing can be upgraded', () => {
    const weapons = WEAPON_IDS.map((id) => [id, weaponMaxLevel(WEAPONS[id])] as [WeaponId, number]);
    const passives = PASSIVE_IDS.slice(0, SLOT_LIMITS.passives).map((id) => [id, PASSIVES[id].maxLevel] as [PassiveId, number]);
    const offer = rollOffer(snapshot(weapons, passives), new Random(1));
    expect(offer.map((o) => o.kind)).toEqual(['heal']);
  });
});

describe('applying upgrades', () => {
  it('passives change player stats; max HP gains also heal', () => {
    const run = quietRun();
    const s = run.state;
    s.player.hp = 50;
    applyUpgrade(s, option('passiveNew', 'armorPlating'));
    expect(s.player.maxHp).toBe(PLAYER_BASE.maxHp + 20);
    expect(s.player.hp).toBe(70);
    applyUpgrade(s, option('passiveNew', 'sprintBoots'));
    expect(s.player.moveSpeed).toBeCloseTo(PLAYER_BASE.moveSpeed * 1.07);
    expect(s.passives.get('sprintBoots')).toBe(1);
  });

  it('regeneration heals over time', () => {
    const run = quietRun();
    const s = run.state;
    applyUpgrade(s, option('passiveNew', 'nanoRepair'));
    s.player.hp = 50;
    for (let i = 0; i < 600; i++) run.tick(DT, still);
    expect(s.player.hp).toBeCloseTo(50 + PASSIVES.nanoRepair.valuePerLevel * 10, 0);
  });

  it('new weapons are added and level up', () => {
    const run = quietRun(['seekerDart']);
    const s = run.state;
    applyUpgrade(s, option('weaponNew', 'scattergun'));
    applyUpgrade(s, option('weaponLevel', 'seekerDart'));
    expect(s.weapons.map((w) => w.def.id)).toEqual(['seekerDart', 'scattergun']);
    expect(s.weapons[0]!.level).toBe(2);
    expect(s.weapons[0]!.stats.count).toBe(weaponStatsAt(WEAPONS.seekerDart, 2).count);
  });

  it('weapon level stats improve monotonically', () => {
    for (const id of WEAPON_IDS) {
      const def = WEAPONS[id];
      for (let l = 1; l < weaponMaxLevel(def); l++) {
        const a = weaponStatsAt(def, l);
        const b = weaponStatsAt(def, l + 1);
        const better = b.damage > a.damage || b.count > a.count || b.cooldown < a.cooldown || b.pierce > a.pierce || b.orbitRadius > a.orbitRadius || b.area > a.area || b.chains > a.chains || b.hitInterval < a.hitInterval || b.projectileRadius > a.projectileRadius;
        expect(better).toBe(true);
      }
    }
  });
});

describe('weapon behaviours', () => {
  function placeEnemy(run: Run, x: number, y: number, hpScale = 1) {
    const e = run.state.enemies.acquire()!;
    e.reset(ENEMIES.husk, run.state.nextUid(), x, y, hpScale);
    return e;
  }

  it('the Scattergun fires `count` pellets at once', () => {
    const run = quietRun(['scattergun']);
    placeEnemy(run, 150, 0, 100);
    for (let i = 0; i < 60 && run.state.projectiles.count === 0; i++) run.tick(DT, still);
    expect(run.state.projectiles.count).toBe(WEAPONS.scattergun.base.count);
  });

  it('Orbit Orbs damage an enemy at most once per hit interval', () => {
    const run = quietRun(['orbitOrbs']);
    const e = placeEnemy(run, WEAPONS.orbitOrbs.base.orbitRadius, 0, 1000);
    const hp0 = e.hp;
    let hits = 0;
    let last = e.hp;
    for (let i = 0; i < 120; i++) {
      // Hold the enemy on the orbit ring.
      e.teleport(WEAPONS.orbitOrbs.base.orbitRadius, 0);
      e.speed = 0;
      run.tick(DT, still);
      if (e.hp < last) hits++;
      last = e.hp;
    }
    expect(hp0 - e.hp).toBeGreaterThan(0);
    expect(hits).toBeLessThanOrEqual(Math.ceil(2 / WEAPONS.orbitOrbs.base.hitInterval) + 1);
  });

  it('the Seeker Dart gains extra darts with level', () => {
    const run = quietRun(['seekerDart']);
    applyUpgrade(run.state, option('weaponLevel', 'seekerDart'));
    placeEnemy(run, 150, 0, 100);
    placeEnemy(run, -150, 0, 100);
    for (let i = 0; i < 60 && run.state.projectiles.count === 0; i++) run.tick(DT, still);
    expect(run.state.projectiles.count).toBe(2);
  });
});

describe('XP attraction', () => {
  it('crystals fly to the player and only count on contact', () => {
    const run = quietRun();
    const s = run.state;
    dropXp(s, PLAYER_BASE.pickupRadius - 5, 0, 2);
    const crystal = s.pickups.active[0]!;
    run.tick(DT, still);
    expect(crystal.magnetized).toBe(true);
    expect(s.stats.xp).toBe(0);
    let collectedAt = -1;
    for (let i = 0; i < 120 && collectedAt < 0; i++) {
      run.tick(DT, still);
      if (s.stats.xp > 0) collectedAt = i;
    }
    expect(s.stats.xp).toBe(2);
    // Visible travel: not collected instantly.
    expect(collectedAt).toBeGreaterThan(3);
  });
});
