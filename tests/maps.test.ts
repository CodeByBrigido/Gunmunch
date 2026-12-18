import { describe, expect, it } from 'vitest';
import { Random } from '../src/core/Random';
import { ALL_STAGES, CAMPAIGN, findMission, MAPS, stageHpMul } from '../src/data/maps';
import { missionCode } from '../src/data/missions';
import { THEMES } from '../src/data/themes';
import { frontierStage, mapClears, mapUnlocked, selectedStage, stageStatus } from '../src/game/campaign';
import { generateChunk } from '../src/game/world/chunkGenerator';
import { ACHIEVEMENTS, achievementState, claimAchievement, cleanName } from '../src/meta/achievements';
import { canFuse, CHESTS, rollGear, type GearItem } from '../src/meta/gear';
import { fuseGear } from '../src/meta/profile';
import { emptySave, SaveRepository, type StorageLike } from '../src/persistence/SaveRepository';

const clear = (s: ReturnType<typeof emptySave>, id: string): void => {
  s.missions[id] = { clears: 1, challengeClears: 0, bestTime: 200, bestKills: 100 };
};

describe('maps', () => {
  it('10 maps × 7 stages, unique ids, codes 1-1 … 10-7', () => {
    expect(MAPS).toHaveLength(10);
    expect(THEMES).toHaveLength(10);
    expect(ALL_STAGES).toHaveLength(70);
    expect(new Set(ALL_STAGES.map((m) => m.id)).size).toBe(70);
    expect(missionCode(ALL_STAGES[0]!)).toBe('1-1');
    expect(missionCode(ALL_STAGES[69]!)).toBe('10-7');
    for (const m of ALL_STAGES) expect(findMission(m.id)).toBe(m);
    expect(CAMPAIGN[0]!.missions.slice(0, 3).map((m) => m.id)).toEqual(['city-01', 'city-02', 'city-03']);
  });

  it('every stage of a map has its own scene, built from the theme', () => {
    for (const map of MAPS) {
      const looks = new Set(map.missions.map((m) => m.biome.look.key));
      expect(looks.size).toBe(7);
      const props = new Set(map.theme.props.map(([id]) => id));
      for (const m of map.missions) for (const p of m.biome.props) expect(props.has(p.id)).toBe(true);
    }
  });

  it('themed worlds still generate deterministically and roadless stages have no roads', () => {
    for (const m of [ALL_STAGES[10]!, ALL_STAGES[24]!, ALL_STAGES[45]!]) {
      expect(generateChunk(3, 2, 1, m.biome)).toEqual(generateChunk(3, 2, 1, m.biome));
    }
    const roadless = ALL_STAGES.find((m) => m.biome.roads.width === 0)!;
    for (let c = -2; c <= 2; c++) {
      const ch = generateChunk(5, c, c, roadless.biome);
      expect(ch.roadH).toBeNull();
      expect(ch.roadV).toBeNull();
    }
  });

  it('later stages are tougher and the boss name follows the theme', () => {
    expect(stageHpMul(9, 6)).toBeGreaterThan(stageHpMul(1, 0));
    const last = ALL_STAGES[69]!;
    expect(last.events.find((e) => e.kind === 'boss')!.banner).toContain(THEMES[9]!.bossName);
    const hp = (id: number) => ALL_STAGES[id]!.segments[2]!.hpScale ?? 1;
    expect(hp(30)).toBeGreaterThan(hp(10));
  });

  it('stages unlock in order across maps; map 2 opens after 1-7', () => {
    const s = emptySave();
    expect(stageStatus(ALL_STAGES[0]!, s)).toBe('available');
    expect(stageStatus(ALL_STAGES[1]!, s)).toBe('locked');
    expect(mapUnlocked(MAPS[1]!, s)).toBe(false);
    for (const m of MAPS[0]!.missions) clear(s, m.id);
    expect(mapClears(MAPS[0]!, s)).toBe(7);
    expect(mapUnlocked(MAPS[1]!, s)).toBe(true);
    expect(frontierStage(s).id).toBe(MAPS[1]!.missions[0]!.id);
    s.selected = MAPS[0]!.missions[3]!.id;
    expect(selectedStage(s).id).toBe(s.selected);
    s.selected = MAPS[3]!.missions[0]!.id; // locked → falls back to the frontier
    expect(selectedStage(s).id).toBe(MAPS[1]!.missions[0]!.id);
  });
});

describe('gear fusion and crates', () => {
  const item = (uid: number, rarity: GearItem['rarity'], level = 1): GearItem => ({ uid, slot: 'boots', rarity, level, kind: 0 });

  it('4 of the same slot and rarity fuse into the next rarity at level 1', () => {
    const s = emptySave();
    s.gear.items.push(item(10, 'epic', 12), item(11, 'epic', 3), item(12, 'epic', 1), item(13, 'epic', 7), item(14, 'rare'));
    s.gear.equipped.boots = 13;
    expect(canFuse(s.gear.items, s.gear.items.find((i) => i.uid === 10)!, Object.values(s.gear.equipped))).toBe(true);
    const out = fuseGear(s, 10)!;
    expect(out.rarity).toBe('legendary');
    expect(out.level).toBe(1);
    expect(s.gear.items.filter((i) => i.slot === 'boots').map((i) => i.uid).sort()).toEqual([10, 14]);
    // The equipped copy was used up, so the fused item takes its place.
    expect(s.gear.equipped.boots).toBe(10);
    expect(s.stats.fusions).toBe(1);
  });

  it('needs four copies, and mythic is the top', () => {
    const s = emptySave();
    s.gear.items.push(item(10, 'rare'), item(11, 'rare'), item(12, 'rare'));
    expect(fuseGear(s, 10)).toBeNull();
    s.gear.items.push(item(20, 'mythic'), item(21, 'mythic'), item(22, 'mythic'), item(23, 'mythic'));
    expect(fuseGear(s, 20)).toBeNull();
  });

  it('crate odds follow the price ladder: epic crate mostly epic, elite rarely legendary', () => {
    const rng = new Random(9);
    let legendFromElite = 0;
    for (let i = 0; i < 2000; i++) if (rollGear('elite', rng, i).rarity === 'legendary') legendFromElite++;
    expect(legendFromElite / 2000).toBeLessThan(0.03);
    for (let i = 0; i < 50; i++) expect(['epic', 'legendary']).toContain(rollGear('epic', rng, i).rarity);
    expect(CHESTS.basic.weights[4]).toBe(0);
  });
});

describe('profile', () => {
  it('achievements pay once', () => {
    const s = emptySave();
    const win = ACHIEVEMENTS.find((a) => a.id === 'win1')!;
    expect(achievementState(win, s)).toBe('progress');
    s.stats.victories = 1;
    expect(achievementState(win, s)).toBe('ready');
    const before = s.wallet.gems;
    expect(claimAchievement(s, 'win1')).toBe(win.gems);
    expect(s.wallet.gems).toBe(before + win.gems);
    expect(claimAchievement(s, 'win1')).toBe(0);
  });

  it('names are cleaned', () => {
    expect(cleanName('  Ace<script>  ')).toBe('Acescript');
    expect(cleanName('x')).toBeNull();
    expect(cleanName('A very very long name')).toHaveLength(14);
  });

  it('a linked account mirrors the save and can restore it', () => {
    const map = new Map<string, string>();
    const storage: StorageLike = { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
    const repo = new SaveRepository(storage);
    repo.update((d) => {
      d.profile.linked = true;
      d.wallet.gold = 777;
      d.stats.runs = 3;
    });
    const fresh = new SaveRepository({ getItem: (k) => (k === 'gunmunch.cloud' ? map.get(k) ?? null : null), setItem: () => undefined });
    expect(fresh.data.wallet.gold).toBe(0);
    const cloud = fresh.readCloud()!;
    expect(cloud.wallet.gold).toBe(777);
    fresh.replace(cloud);
    expect(fresh.data.wallet.gold).toBe(777);
  });
});
