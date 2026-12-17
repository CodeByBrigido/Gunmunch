/**
 * Audio entry point. Phase 8 only stores the two switches (music, effects)
 * so menus can show them; real sounds come later:
 * - one effect per weapon (`shot:<weaponId>`), hits, player hurt, pickups;
 * - one music track per map theme (`music:<themeId>`) and one for the lobby.
 * Everything that makes noise will go through `sfx()` / `music()`, so the
 * switches already work for it.
 */
export type SfxId = `shot:${string}` | 'hit' | 'hurt' | 'pickup' | 'levelUp' | 'ui';
export type MusicId = `music:${string}` | 'lobby';

export interface AudioSettings {
  music: boolean;
  sfx: boolean;
}

export class AudioService {
  private current: MusicId | null = null;

  constructor(private settings: AudioSettings) {}

  get musicOn(): boolean {
    return this.settings.music;
  }

  get sfxOn(): boolean {
    return this.settings.sfx;
  }

  apply(settings: AudioSettings): void {
    this.settings = { ...settings };
  }

  /** Plays a short effect (no-op until sounds are added, or when muted). */
  sfx(id: SfxId): void {
    if (!this.settings.sfx) return;
    void id;
  }

  /** Switches the background track (remembered while muted). */
  music(id: MusicId): void {
    this.current = id;
  }

  get track(): MusicId | null {
    return this.current;
  }
}
