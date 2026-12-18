import { describe, expect, it } from 'vitest';
import { ABANDONED_CITY } from '../src/data/biomes';
import { ENEMIES } from '../src/data/enemies';
import { PET_IDS, PET_MAX_LEVEL, PETS, petStats, petText, petUpgradeCost, type PetId } from '../src/data/pets';
import { Run } from '../src/game/Run';
import { dropXp } from '../src/game/systems/pickups';
import { activePet, petModifiers, setActivePet, unlockPet, upgradePet } from '../src/meta/pets';
import { playerModifiers } from '../src/meta/profile';
import { emptySave, migrate } from '../src/persistence/SaveRepository';

function petRun(id: PetId, level = 1, enemies = 4): Run {
  const run = new Run({ seed: 9, biome: ABANDONED_CITY, timeline: [], startingWeapons: [], pet: { id, level } });
  run.setViewSize(480, 960);
  const s = run.state;
  for (let k = 0; k < enemies; k++) s.enemies.acquire()!.reset(ENEMIES.husk, s.nextUid(), 110 + k * 20, k * 14 - 20, 30);
  return run;
}

describe('pets: save and hub', () => {
  it('a new save owns Sparky and brings it along', () => {
    const s = emptySave();
    expect(activePet(s)).toEqual({ id: 'sparky', level: 1 });
    expect(playerModifiers(s).some((m) => m.source === 'pet:sparky')).toBe(true);
  });

  it('old saves without pets get the starter pet', () => {
    const old = { ...emptySave() } as Record<string, unknown>;
    delete old.pets;
    expect(migrate(old).pets).toEqual({ levels: { sparky: 1 }, active: 'sparky' });
  });

  it('unlocking costs gems and makes the pet the active one', () => {
    const s = emptySave();
    s.wallet.gems = PETS.ember.price - 1;
    expect(unlockPet(s, 'ember')).toBe(false);
    s.wallet.gems = PETS.ember.price;
    expect(unlockPet(s, 'ember')).toBe(true);
    expect(s.wallet.gems).toBe(0);
    expect(activePet(s)?.id).toBe('ember');
    expect(unlockPet(s, 'ember')).toBe(false);
    setActivePet(s, 'sparky');
    expect(activePet(s)?.id).toBe('sparky');
    setActivePet(s, 'brutus'); // locked: ignored
    expect(activePet(s)?.id).toBe('sparky');
  });

  it('upgrading costs gold, stops at max level and grows the bonus', () => {
    const s = emptySave();
    s.wallet.gold = 1e6;
    let spent = 0;
    for (let lv = 1; lv < PET_MAX_LEVEL; lv++) {
      spent += petUpgradeCost(lv);
      expect(upgradePet(s, 'sparky')).toBe(true);
    }
    expect(upgradePet(s, 'sparky')).toBe(false);
    expect(s.wallet.gold).toBe(1e6 - spent);
    expect(petModifiers(s)[0]!.value).toBeCloseTo(PETS.sparky.bonus.perLevel * PET_MAX_LEVEL);
  });

  it('every pet gets stronger with level and has a readable ability line', () => {
    for (const id of PET_IDS) {
      const a = petStats(id, 1);
      const b = petStats(id, PET_MAX_LEVEL);
      expect(b.cooldown).toBeLessThan(a.cooldown);
      expect(b.damage + b.heal + b.area).toBeGreaterThan(a.damage + a.heal + a.area);
      expect(petText(id, 3)).not.toContain('{v}');
    }
  });
});

describe('pets: in a run', () => {
  it('follows the hero', () => {
    const run = petRun('sparky', 1, 0);
    const s = run.state;
    for (let i = 0; i < 180; i++) run.tick(1 / 60, { x: 1, y: 0 });
    const pet = s.pet!;
    expect(Math.hypot(pet.x - s.player.x, pet.y - s.player.y)).toBeLessThan(80);
  });

  it('every attacking pet hurts enemies and announces its ability', () => {
    for (const id of ['sparky', 'ember', 'frosty', 'brutus'] as const) {
      const run = petRun(id);
      const s = run.state;
      let used = 0;
      s.events.on('petAbility', () => used++);
      let hurt = false;
      for (let i = 0; i < 300 && !hurt; i++) {
        run.tick(1 / 60, { x: 0, y: 0 });
        hurt = s.enemies.active.some((e) => e.alive && e.hp < e.maxHp) || s.enemies.count < 4;
      }
      expect(hurt, id).toBe(true);
      expect(used, id).toBeGreaterThan(0);
    }
  });

  it('Mossy heals a hurt hero and waits while HP is full', () => {
    const run = petRun('mossy', 5, 0);
    const s = run.state;
    for (let i = 0; i < 120; i++) run.tick(1 / 60, { x: 0, y: 0 });
    expect(s.pet!.cooldown).toBeLessThanOrEqual(0.25); // nothing to heal yet
    s.player.hp = 10;
    for (let i = 0; i < 30; i++) run.tick(1 / 60, { x: 0, y: 0 });
    expect(s.player.hp).toBeGreaterThan(10);
  });

  it('Pip fetches crystals outside the pickup radius', () => {
    const run = petRun('magpie', 1, 0);
    const s = run.state;
    dropXp(s, 220, 0, 1);
    for (let i = 0; i < 200; i++) run.tick(1 / 60, { x: 0, y: 0 });
    expect(s.stats.xp).toBeGreaterThan(0);
  });
});
