import type { StatModifier } from '../combat/stats/StatBlock';
import type { Random } from '../core/Random';
import { findMission } from '../data/maps';
import { calculateRewards, type RunReport } from '../game/rewards';
import { emptyRecord, type SaveData } from '../persistence/SaveRepository';
import { addAccountXp, ACCOUNT_RULES } from './account';
import type { Bundle } from './bundle';
import { DUNGEON_RULES, type DungeonDef } from './dungeons';
import { activeEvent } from './events';
import { canFuse, canUpgradeGear, fusePartners, gearModifiers, gearUpgradeCost, nextRarity, RARITIES, rollGear, type ChestKind, type GearItem } from './gear';
import { countQuest, DAILY_QUESTS, questProgress, refreshQuests, WEEKLY_QUESTS, type QuestMetric } from './quests';
import { rankReward, runScore, weeklyBoard } from './ranking';
import { findOffer, findProduct, SHOP, type ShopSectionId } from './shop';
import { findTalent, talentCost, talentMetaBonus, talentModifiers, talentState } from './talents';
import { dayKey, weekKey } from './time';
import { petModifiers } from './pets';

/**
 * Everything the hub can do to the save, as plain functions over SaveData
 * (the UI calls them inside SaveRepository.update). `now` and `rng` are
 * parameters so tests are deterministic.
 */

export interface GrantResult {
  gear: GearItem[];
  levelsGained: number;
}

export interface RefreshNotice {
  rank?: { position: number; gems: number };
}

/** Daily/weekly resets and the weekly ranking payout. */
export function refreshProfile(save: SaveData, now: Date): RefreshNotice {
  const day = dayKey(now);
  const week = weekKey(now);
  const notice: RefreshNotice = {};
  if (save.quests.day === '' && save.quests.week === '') {
    save.quests.day = day;
    save.quests.week = week;
  }
  refreshQuests(save.quests, day, week);
  if (save.shop.day !== day) save.shop = { day, videos: {} };
  if (save.dungeons.day !== day) save.dungeons = { ...save.dungeons, day, used: {}, videoKeys: {} };
  if (save.ranking.week !== week) {
    if (save.ranking.week !== '' && save.ranking.best > 0 && save.ranking.lastReward !== save.ranking.week) {
      const board = weeklyBoard(save.ranking.week, save.ranking.best, save.account.level);
      const position = board.findIndex((e) => e.isPlayer) + 1;
      const gems = rankReward(position);
      save.wallet.gems += gems;
      save.ranking.lastReward = save.ranking.week;
      if (gems > 0) notice.rank = { position, gems };
    }
    save.ranking.week = week;
    save.ranking.best = 0;
  }
  addAccountXp(save.account, 0);
  return notice;
}

export function openChests(save: SaveData, kind: ChestKind, count: number, rng: Random): GearItem[] {
  const out: GearItem[] = [];
  for (let i = 0; i < count; i++) {
    const item = rollGear(kind, rng, save.gear.nextUid++);
    save.gear.items.push(item);
    save.stats.gearFound++;
    save.stats.chestsOpened++;
    out.push(item);
  }
  return out;
}

export function grant(save: SaveData, b: Bundle, rng: Random): GrantResult {
  save.wallet.gold += b.gold ?? 0;
  save.wallet.gems += b.gems ?? 0;
  save.wallet.runes += b.runes ?? 0;
  let levelsGained = 0;
  if (b.accountXp) {
    levelsGained = addAccountXp(save.account, b.accountXp);
    save.wallet.gems += levelsGained * ACCOUNT_RULES.gemsPerLevel;
  }
  if (b.keys) for (const id of Object.keys(save.dungeons.used)) save.dungeons.used[id] = Math.max(0, (save.dungeons.used[id] ?? 0) - b.keys);
  const gear = b.chest ? openChests(save, b.chest.kind, b.chest.count, rng) : [];
  return { gear, levelsGained };
}

// ---------------------------------------------------------------- shop

export function videosLeft(save: Readonly<SaveData>, section: ShopSectionId): number {
  const sec = SHOP.find((s) => s.id === section);
  return sec ? Math.max(0, sec.videosPerDay - (save.shop.videos[section] ?? 0)) : 0;
}

export type BuyResult = { ok: true; grant: GrantResult; bundle: Bundle } | { ok: false; reason: 'funds' | 'limit' | 'store' | 'unknown' };

/** Buys an offer. Video offers must be called after the ad finished. */
export function buyOffer(save: SaveData, offerId: string, rng: Random): BuyResult {
  const found = findOffer(offerId);
  if (!found) return { ok: false, reason: 'unknown' };
  const { section, offer } = found;
  const price = offer.price;
  if ('eur' in price) return { ok: false, reason: 'store' };
  if ('video' in price) {
    if (videosLeft(save, section.id) <= 0) return { ok: false, reason: 'limit' };
    save.shop.videos[section.id] = (save.shop.videos[section.id] ?? 0) + 1;
  } else if ('gems' in price) {
    if (save.wallet.gems < price.gems) return { ok: false, reason: 'funds' };
    save.wallet.gems -= price.gems;
  } else {
    if (save.wallet.gold < price.gold) return { ok: false, reason: 'funds' };
    save.wallet.gold -= price.gold;
  }
  if (offer.give.chest && !('video' in price)) save.stats.chestsBought += offer.give.chest.count;
  return { ok: true, grant: grant(save, offer.give, rng), bundle: offer.give };
}

/** Grants a pack paid for on Google Play. Null for an unknown product. */
export function grantProduct(save: SaveData, product: string, quantity: number, rng: Random): { bundle: Bundle; grant: GrantResult } | null {
  const offer = findProduct(product);
  if (!offer) return null;
  const bundle: Bundle = { ...offer.give, gems: (offer.give.gems ?? 0) * Math.max(1, quantity) };
  return { bundle, grant: grant(save, bundle, rng) };
}

/** Called once per finished video ad, anywhere in the game. */
export function countAd(save: SaveData): void {
  save.stats.ads++;
  countQuest(save.quests, 'ads', 1);
}

// ---------------------------------------------------------------- quests

export function claimQuest(save: SaveData, id: string, rng: Random): GrantResult | null {
  const weekly = WEEKLY_QUESTS.find((q) => q.id === id);
  const q = weekly ?? DAILY_QUESTS.find((d) => d.id === id);
  if (!q) return null;
  const p = questProgress(save.quests, q, !!weekly);
  if (p.claimed || p.progress < q.target) return null;
  (weekly ? save.quests.weekly : save.quests.daily)[q.id] = { progress: p.progress, claimed: true };
  return grant(save, q.reward, rng);
}

// ---------------------------------------------------------------- gear

export function equipGear(save: SaveData, uid: number): void {
  const item = save.gear.items.find((i) => i.uid === uid);
  if (item) save.gear.equipped[item.slot] = uid;
}

export function unequipGear(save: SaveData, uid: number): void {
  const item = save.gear.items.find((i) => i.uid === uid);
  if (item && save.gear.equipped[item.slot] === uid) delete save.gear.equipped[item.slot];
}

export function upgradeGear(save: SaveData, uid: number): boolean {
  const item = save.gear.items.find((i) => i.uid === uid);
  if (!item || !canUpgradeGear(item)) return false;
  const cost = gearUpgradeCost(item);
  if (save.wallet.gold < cost.gold || save.wallet.runes < cost.runes) return false;
  save.wallet.gold -= cost.gold;
  save.wallet.runes -= cost.runes;
  item.level++;
  countQuest(save.quests, 'upgrades', 1);
  return true;
}

/** Turns an unequipped item into runes and gold. */
export function salvageGear(save: SaveData, uid: number): Bundle | null {
  const idx = save.gear.items.findIndex((i) => i.uid === uid);
  const item = save.gear.items[idx];
  if (!item || Object.values(save.gear.equipped).includes(uid)) return null;
  save.gear.items.splice(idx, 1);
  const r = RARITIES.indexOf(item.rarity) + 1;
  const back = { runes: 2 * r * r + item.level, gold: 30 * r * item.level };
  save.wallet.runes += back.runes;
  save.wallet.gold += back.gold;
  return back;
}

/**
 * Fuses `uid` with three copies of the same slot and rarity: it becomes the
 * next rarity at level 1 (whatever the levels were) and keeps its uid, so it
 * stays equipped if it was. The partners are removed.
 */
export function fuseGear(save: SaveData, uid: number): GearItem | null {
  const item = save.gear.items.find((i) => i.uid === uid);
  const eq = Object.values(save.gear.equipped);
  if (!item || !canFuse(save.gear.items, item, eq)) return null;
  const gone = new Set(fusePartners(save.gear.items, item, eq).map((p) => p.uid));
  save.gear.items = save.gear.items.filter((i) => !gone.has(i.uid));
  if (gone.has(save.gear.equipped[item.slot] ?? -1)) save.gear.equipped[item.slot] = uid;
  item.rarity = nextRarity(item.rarity)!;
  item.level = 1;
  save.stats.fusions++;
  countQuest(save.quests, 'upgrades', 1);
  return item;
}

// ---------------------------------------------------------------- talents

export function upgradeTalent(save: SaveData, id: string): boolean {
  const def = findTalent(id);
  if (!def || talentState(def, save.talents, save.account.level) !== 'open') return false;
  const lv = save.talents[id] ?? 0;
  const cost = talentCost(def, lv);
  if (save.wallet.gold < cost) return false;
  save.wallet.gold -= cost;
  save.talents[id] = lv + 1;
  countQuest(save.quests, 'upgrades', 1);
  return true;
}

/** Permanent bonuses a new run starts with. */
export function playerModifiers(save: Readonly<SaveData>): StatModifier[] {
  return [...gearModifiers(save.gear.items, save.gear.equipped), ...talentModifiers(save.talents), ...petModifiers(save)];
}

// ---------------------------------------------------------------- dungeons

export function dungeonUnlocked(save: Readonly<SaveData>, d: DungeonDef): boolean {
  return save.unlockAll || (save.missions[d.unlockMission]?.clears ?? 0) > 0;
}

export function dungeonKeysLeft(save: Readonly<SaveData>, d: DungeonDef): number {
  return DUNGEON_RULES.keysPerDay + (save.dungeons.videoKeys[d.id] ?? 0) - (save.dungeons.used[d.id] ?? 0);
}

export function canWatchForKey(save: Readonly<SaveData>, d: DungeonDef): boolean {
  return (save.dungeons.videoKeys[d.id] ?? 0) < DUNGEON_RULES.videoKeysPerDay;
}

export function addVideoKey(save: SaveData, d: DungeonDef): void {
  save.dungeons.videoKeys[d.id] = (save.dungeons.videoKeys[d.id] ?? 0) + 1;
}

/** Next stage to play (best + 1, capped). */
export function dungeonStage(save: Readonly<SaveData>, d: DungeonDef): number {
  return Math.min(DUNGEON_RULES.maxStage, (save.dungeons.best[d.id] ?? 0) + 1);
}

// ---------------------------------------------------------------- runs

/** What a finished run pays, before the optional ×2 video. */
export interface RunRewards {
  gold: number;
  accountXp: number;
  gems: number;
  /** Dungeon clear reward (only on a dungeon victory). */
  extra: Bundle | null;
  /** Surprise crate on every victory (not doubled by the video). */
  crate: ChestKind | null;
}

/** Hidden odds for the victory crate: 84% Supply, 12% Elite, 4% Epic. */
export function victoryCrate(roll: number): ChestKind {
  return roll < 0.84 ? 'basic' : roll < 0.96 ? 'elite' : 'epic';
}

export interface RunContext {
  dungeon?: { def: DungeonDef; stage: number };
}

export function runRewards(save: Readonly<SaveData>, report: RunReport, now: Date, ctx: RunContext = {}, roll = Math.random()): RunRewards {
  const base = calculateRewards(report);
  const ev = activeEvent(now);
  // Later maps pay more: +20% per map.
  const mapMul = 1 + 0.2 * (findMission(report.missionId)?.map ?? 0);
  const gold = Math.floor(base.gold * mapMul * (1 + talentMetaBonus(save.talents, 'goldPct')) * ev.goldMul);
  const accountXp = Math.floor(base.battleXp * mapMul * (1 + talentMetaBonus(save.talents, 'xpPct')) * ev.xpMul);
  const gems = report.elitesKilled * ev.gemsPerElite;
  const extra = ctx.dungeon && report.outcome === 'victory' ? ctx.dungeon.def.reward(ctx.dungeon.stage) : null;
  const crate = report.outcome === 'victory' ? victoryCrate(roll) : null;
  return { gold, accountXp, gems, extra, crate };
}

export interface RunResult {
  grant: GrantResult;
  firstClear: boolean;
  newBest: boolean;
}

/** Applies a finished run: rewards (× `mul` after a video), records, quests, ranking. */
export function applyRun(save: SaveData, report: RunReport, rewards: RunRewards, mul: number, rng: Random, ctx: RunContext = {}): RunResult {
  const g = grant(save, { gold: rewards.gold * mul, gems: rewards.gems * mul, accountXp: rewards.accountXp * mul }, rng);
  if (rewards.extra) {
    const e = rewards.extra;
    const more = grant(
      save,
      {
        ...(e.gold ? { gold: e.gold * mul } : {}),
        ...(e.runes ? { runes: e.runes * mul } : {}),
        ...(e.gems ? { gems: e.gems * mul } : {}),
        ...(e.chest ? { chest: { kind: e.chest.kind, count: e.chest.count * mul } } : {}),
      },
      rng,
    );
    g.gear.push(...more.gear);
  }
  // The victory crate: one crate, never multiplied.
  if (rewards.crate) {
    g.gear.push(...grant(save, { chest: { kind: rewards.crate, count: 1 } }, rng).gear);
  }
  const st = save.stats;
  st.runs++;
  st.kills += report.kills;
  st.elites += report.elitesKilled;
  st.bosses += report.bossDefeated ? 1 : 0;
  st.victories += report.outcome === 'victory' ? 1 : 0;
  st.playSeconds += Math.round(report.time);
  const metrics: [QuestMetric, number][] = [
    ['runs', 1],
    ['kills', report.kills],
    ['elites', report.elitesKilled],
    ['bosses', report.bossDefeated ? 1 : 0],
    ['caches', report.caches],
  ];
  for (const [m, n] of metrics) countQuest(save.quests, m, n);
  // Weekly ranking: every run adds to the week's total.
  save.ranking.best += runScore(report);

  let firstClear = false;
  let newBest = false;
  if (ctx.dungeon) {
    if (report.outcome === 'victory') {
      countQuest(save.quests, 'dungeons', 1);
      const id = ctx.dungeon.def.id;
      save.dungeons.best[id] = Math.max(save.dungeons.best[id] ?? 0, ctx.dungeon.stage);
    }
  } else if (report.missionId !== 'sandbox') {
    const rec = (save.missions[report.missionId] ??= emptyRecord());
    rec.bestKills = Math.max(rec.bestKills, report.kills);
    if (report.outcome === 'victory') {
      countQuest(save.quests, 'victories', 1);
      firstClear = rec.clears === 0;
      rec.clears++;
      if (report.challenge) rec.challengeClears++;
      newBest = rec.bestTime === 0 || report.time < rec.bestTime;
      if (newBest) rec.bestTime = report.time;
    }
  }
  return { grant: g, firstClear, newBest };
}

/** True when any hub tab has something to do (red dots). */
export function tabDots(save: Readonly<SaveData>): Record<'shop' | 'hero' | 'talents' | 'dungeons' | 'map', boolean> {
  const eq = Object.values(save.gear.equipped);
  const gear =
    save.gear.items.some((i) => !eq.includes(i.uid) && !save.gear.equipped[i.slot]) ||
    save.gear.items.some((i) => canFuse(save.gear.items, i, eq));
  return {
    shop: SHOP.some((s) => videosLeft(save, s.id) > 0),
    hero: gear,
    talents: false,
    dungeons: false,
    map: false,
  };
}
