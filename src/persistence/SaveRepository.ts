import { oldTreeRefund, TALENT_TREE_VERSION } from '../meta/talents';
import type { GearItem, GearSlot } from '../meta/gear';
import type { DungeonId } from '../meta/dungeons';
import type { QuestBook } from '../meta/quests';
import type { PetId } from '../data/pets';

/**
 * Versioned save data in localStorage. v1 (Phase 5) held campaign records
 * and a wallet; v2 (Phase 6) adds the account, gems, runes, gear, talents,
 * quests, shop and dungeon counters. Every load runs migrations up to the
 * current version, and a corrupted save falls back to a fresh one.
 */
export const SAVE_VERSION = 2;
export const SAVE_KEY = 'gunmunch.save';
/**
 * Stand-in for the Google Play cloud save: while the account is linked every
 * write is mirrored here, and linking again can restore it. The native app
 * replaces this with Play Games saved games.
 */
export const CLOUD_KEY = 'gunmunch.cloud';

export interface MissionRecord {
  clears: number;
  challengeClears: number;
  /** Fastest victory in seconds (0 = none yet). */
  bestTime: number;
  bestKills: number;
}

export interface SaveData {
  version: typeof SAVE_VERSION;
  missions: Record<string, MissionRecord>;
  wallet: { gold: number; gems: number; runes: number };
  account: { level: number; xp: number };
  gear: { items: GearItem[]; equipped: Partial<Record<GearSlot, number>>; nextUid: number };
  talents: Record<string, number>;
  quests: QuestBook;
  /** Videos watched today per shop section, reset daily. */
  shop: { day: string; videos: Record<string, number> };
  dungeons: {
    day: string;
    /** Keys used today. */
    used: Record<string, number>;
    /** Bonus keys from videos today. */
    videoKeys: Record<string, number>;
    /** Highest stage cleared. */
    best: Partial<Record<DungeonId, number>>;
  };
  /** `best` is the week's point total (every run adds to it). */
  ranking: { week: string; best: number; lastReward: string };
  /** Lifetime counters. */
  stats: { runs: number; ads: number; kills: number; elites: number; bosses: number; victories: number; fusions: number; playSeconds: number; gearFound: number; chestsOpened: number; chestsBought: number };
  /** Player name, account link (simulated until the native app) and claimed achievements. */
  profile: { name: string; linked: boolean; claimed: Record<string, boolean>; avatar: string; seenAvatars: string[] };
  /** Stage picked on the map ('' = the furthest open stage). */
  selected: string;
  /** Debug: every mission and dungeon unlocked. */
  unlockAll: boolean;
  /** Audio toggles (Phase 8). */
  /** lang '' follows the device language. */
  settings: { music: boolean; sfx: boolean; lang: string; haptics: boolean };
  /** Talent tree layout the `talents` levels belong to. */
  talentTree: number;
  /** Pet levels (0 / missing = locked) and the pet that follows the hero ('' = none). */
  pets: { levels: Partial<Record<PetId, number>>; active: PetId | '' };
}

/** Minimal storage interface (localStorage, or memory when it's blocked). */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Starting gear: a common weapon and armor, equipped. */
export function emptySave(): SaveData {
  return {
    version: SAVE_VERSION,
    missions: {},
    wallet: { gold: 0, gems: 50, runes: 0 },
    account: { level: 1, xp: 0 },
    gear: {
      items: [
        { uid: 1, slot: 'weapon', rarity: 'common', level: 1, kind: 0 },
        { uid: 2, slot: 'armor', rarity: 'common', level: 1, kind: 0 },
      ],
      equipped: { weapon: 1, armor: 2 },
      nextUid: 3,
    },
    talents: {},
    quests: { day: '', week: '', daily: {}, weekly: {} },
    shop: { day: '', videos: {} },
    dungeons: { day: '', used: {}, videoKeys: {}, best: {} },
    ranking: { week: '', best: 0, lastReward: '' },
    stats: { runs: 0, ads: 0, kills: 0, elites: 0, bosses: 0, victories: 0, fusions: 0, playSeconds: 0, gearFound: 0, chestsOpened: 0, chestsBought: 0 },
    profile: { name: 'Player', linked: false, claimed: {}, avatar: 'rookie', seenAvatars: [] },
    selected: '',
    unlockAll: false,
    settings: { music: true, sfx: true, lang: '', haptics: true },
    talentTree: TALENT_TREE_VERSION,
    pets: { levels: { sparky: 1 }, active: 'sparky' },
  };
}

export function emptyRecord(): MissionRecord {
  return { clears: 0, challengeClears: 0, bestTime: 0, bestKills: 0 };
}

interface SaveV1 {
  version: 1;
  missions?: Record<string, Partial<MissionRecord>>;
  wallet?: { gold?: number; battleXp?: number };
  unlockAll?: boolean;
}

/** v1 → v2: keeps records and gold; Battle XP becomes account XP. */
function migrate1to2(v1: SaveV1): Partial<SaveData> & { pendingXp: number } {
  return {
    missions: v1.missions as Record<string, MissionRecord>,
    wallet: { gold: v1.wallet?.gold ?? 0, gems: 50, runes: 0 },
    unlockAll: v1.unlockAll === true,
    pendingXp: v1.wallet?.battleXp ?? 0,
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Brings any older save shape up to the current version. Unknown shapes start fresh. */
export function migrate(raw: unknown): SaveData {
  if (!isObj(raw)) return emptySave();
  const version = raw.version;
  let data = raw as Partial<SaveData> & { pendingXp?: number };
  if (version === 1) data = { ...migrate1to2(raw as unknown as SaveV1), version: SAVE_VERSION };
  else if (version !== SAVE_VERSION) return emptySave();
  const base = emptySave();
  const missions: Record<string, MissionRecord> = {};
  for (const [id, rec] of Object.entries(data.missions ?? {})) missions[id] = { ...emptyRecord(), ...rec };
  const out: SaveData = {
    ...base,
    missions,
    wallet: { ...base.wallet, ...data.wallet },
    account: isObj(data.account) ? { ...base.account, ...data.account } : base.account,
    gear: isObj(data.gear) && Array.isArray(data.gear.items) ? { ...base.gear, ...data.gear } : base.gear,
    talents: isObj(data.talents) ? { ...(data.talents as Record<string, number>) } : {},
    quests: isObj(data.quests) ? { ...base.quests, ...data.quests } : base.quests,
    shop: isObj(data.shop) ? { ...base.shop, ...data.shop } : base.shop,
    dungeons: isObj(data.dungeons) ? { ...base.dungeons, ...data.dungeons } : base.dungeons,
    ranking: isObj(data.ranking) ? { ...base.ranking, ...data.ranking } : base.ranking,
    stats: isObj(data.stats) ? { ...base.stats, ...data.stats } : base.stats,
    profile: isObj(data.profile) ? { ...base.profile, ...data.profile } : base.profile,
    selected: typeof data.selected === 'string' ? data.selected : '',
    unlockAll: data.unlockAll === true,
    settings: isObj(data.settings) ? { ...base.settings, ...data.settings } : base.settings,
    pets: isObj(data.pets) && isObj(data.pets.levels) ? { levels: { ...base.pets.levels, ...data.pets.levels }, active: typeof data.pets.active === 'string' ? data.pets.active : '' } : base.pets,
  };
  if (data.pendingXp) out.account.xp += data.pendingXp;
  // Phase 8: the old 3-branch talent tree is reset and its gold refunded.
  if (data.talentTree !== TALENT_TREE_VERSION) {
    out.wallet.gold += oldTreeRefund(out.talents);
    out.talents = {};
    out.talentTree = TALENT_TREE_VERSION;
  }
  // Phase 8: items saved before gear kinds get a stable kind from their uid.
  out.gear.items = out.gear.items.map((i) => (typeof i.kind === 'number' ? i : { ...i, kind: (i.uid * 7) % 6 }));
  return out;
}

function memoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
}

/** localStorage if usable (some sandboxed pages block it), otherwise memory. */
export function defaultStorage(): StorageLike {
  try {
    const ls = window.localStorage;
    const probe = `${SAVE_KEY}.probe`;
    ls.setItem(probe, '1');
    ls.removeItem(probe);
    return ls;
  } catch {
    return memoryStorage();
  }
}

/** The real cloud save (Play Games in the Android app). Without one, the simulated CLOUD_KEY slot is used. */
export interface CloudBackend {
  write(json: string, data: Readonly<SaveData>): void;
  read(): Promise<string | null>;
}

export class SaveRepository {
  private cache: SaveData;
  private cloud: CloudBackend | null = null;

  constructor(private readonly storage: StorageLike = defaultStorage()) {
    this.cache = this.read();
  }

  get data(): Readonly<SaveData> {
    return this.cache;
  }

  /** Applies a change and writes it out. */
  update(change: (data: SaveData) => void): void {
    change(this.cache);
    try {
      const json = JSON.stringify(this.cache);
      this.storage.setItem(SAVE_KEY, json);
      if (this.cache.profile.linked) {
        if (this.cloud) this.cloud.write(json, this.cache);
        else this.storage.setItem(CLOUD_KEY, json);
      }
    } catch {
      // Storage full or blocked: progress stays for this session.
    }
  }

  /** The linked account's saved progress, if any. */
  readCloud(): SaveData | null {
    try {
      const text = this.storage.getItem(CLOUD_KEY);
      return text ? migrate(JSON.parse(text)) : null;
    } catch {
      return null;
    }
  }

  setCloud(backend: CloudBackend | null): void {
    this.cloud = backend;
  }

  /** The cloud save from the real backend when there is one, else the simulated slot. Null when empty or unreadable. */
  async loadCloud(): Promise<SaveData | null> {
    if (!this.cloud) return this.readCloud();
    try {
      const text = await this.cloud.read();
      return text ? migrate(JSON.parse(text)) : null;
    } catch {
      return null;
    }
  }

  /** Replaces the whole save (cloud restore). */
  replace(data: SaveData): void {
    this.cache = migrate(JSON.parse(JSON.stringify(data)));
    this.update(() => undefined);
  }

  private read(): SaveData {
    try {
      const text = this.storage.getItem(SAVE_KEY);
      return text ? migrate(JSON.parse(text)) : emptySave();
    } catch {
      return emptySave();
    }
  }
}
