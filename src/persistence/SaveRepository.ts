/**
 * Versioned save data in localStorage. Phase 5 stores campaign progress and
 * the reward wallet; Phase 6 extends it (account level, survivors, gear).
 * Every load runs migrations up to the current version, and a corrupted or
 * unreadable save falls back to a fresh one instead of crashing.
 */
export const SAVE_VERSION = 1;
export const SAVE_KEY = 'gunmunch.save';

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
  wallet: { gold: number; battleXp: number };
  /** Debug: every mission unlocked. */
  unlockAll: boolean;
}

/** Minimal storage interface (localStorage, or memory when it's blocked). */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function emptySave(): SaveData {
  return { version: SAVE_VERSION, missions: {}, wallet: { gold: 0, battleXp: 0 }, unlockAll: false };
}

export function emptyRecord(): MissionRecord {
  return { clears: 0, challengeClears: 0, bestTime: 0, bestKills: 0 };
}

/** Brings any older save shape up to the current version. Unknown shapes start fresh. */
export function migrate(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return emptySave();
  const data = raw as Partial<SaveData> & { version?: number };
  // (Future: if (data.version === 1) data = migrate1to2(data); ...)
  if (data.version !== SAVE_VERSION) return emptySave();
  const base = emptySave();
  const missions: Record<string, MissionRecord> = {};
  for (const [id, rec] of Object.entries(data.missions ?? {})) missions[id] = { ...emptyRecord(), ...rec };
  return {
    ...base,
    missions,
    wallet: { ...base.wallet, ...data.wallet },
    unlockAll: data.unlockAll === true,
  };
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

export class SaveRepository {
  private cache: SaveData;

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
      this.storage.setItem(SAVE_KEY, JSON.stringify(this.cache));
    } catch {
      // Storage full or blocked: progress stays for this session.
    }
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
