import { AudioEngine } from './engine';
import { MusicPlayer } from './music';
import { minGap, playSfx, type SfxId } from './sfx';

export type { SfxId } from './sfx';
/** `music:<themeId>` for a map, or the lobby track. */
export type MusicId = `music:${string}` | 'lobby';

export interface AudioSettings {
  music: boolean;
  sfx: boolean;
}

let active: AudioService | null = null;

/** Effects from UI code that has no handle on the service (wheel ticks, rewards). */
export function uiSound(id: SfxId): void {
  active?.sfx(id);
}

/**
 * Game audio: the music / effects switches, the current track and effect
 * throttling. The sound itself is synthesised (see engine, sfx, music).
 * Browsers only allow sound after a touch, so the context starts on the
 * first pointer-down and the wanted track begins then.
 */
export class AudioService {
  private readonly engine = new AudioEngine();
  private readonly player = new MusicPlayer(this.engine);
  private current: MusicId | null = null;
  private readonly last = new Map<SfxId, number>();
  private pickupStreak = 0;
  private lastPickup = 0;

  constructor(private settings: AudioSettings) {
    // The UI-sound hook points at the app's single audio service.
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    active = this;
    if (typeof window === 'undefined') return;
    const unlock = (): void => {
      this.engine.unlock();
      this.sync();
    };
    window.addEventListener('pointerdown', unlock, { capture: true });
    window.addEventListener('touchend', unlock, { capture: true });
    document.addEventListener('visibilitychange', () => (document.hidden ? this.engine.suspend() : this.engine.resume()));
  }

  /** Silences everything while a full-screen video ad plays. */
  setMuted(muted: boolean): void {
    if (muted) this.engine.suspend();
    else if (!document.hidden) this.engine.resume();
  }

  get musicOn(): boolean {
    return this.settings.music;
  }

  get sfxOn(): boolean {
    return this.settings.sfx;
  }

  apply(settings: AudioSettings): void {
    this.settings = { music: settings.music, sfx: settings.sfx };
    this.sync();
  }

  /** Plays a short effect, unless muted or the same one just played. */
  sfx(id: SfxId): void {
    if (!this.settings.sfx || !this.engine.ready) return;
    const t = this.engine.now;
    if (t - (this.last.get(id) ?? -1) < minGap(id)) return;
    if (!this.engine.claimVoice(0.25, id === 'hit' || id === 'pickup' || id.startsWith('shot:') || id.startsWith('evo:') ? 20 : 30)) return;
    this.last.set(id, t);
    if (id === 'pickup') {
      this.pickupStreak = t - this.lastPickup < 0.6 ? this.pickupStreak + 1 : 0;
      this.lastPickup = t;
    }
    playSfx(this.engine, id, Math.random(), this.pickupStreak);
  }

  /** Switches the background track (remembered while muted or locked). */
  music(id: MusicId): void {
    this.current = id;
    this.sync();
  }

  /** Boss fight on/off: busier drums and the lead in every bar. */
  intensity(level: 0 | 1): void {
    this.player.intensity = level;
  }

  get track(): MusicId | null {
    return this.current;
  }

  private sync(): void {
    if (!this.engine.ctx) return;
    const want = this.settings.music && this.current ? (this.current === 'lobby' ? 'lobby' : this.current.slice(6)) : '';
    if (!want) this.player.stop();
    else this.player.play(want);
  }
}
