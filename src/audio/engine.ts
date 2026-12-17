/**
 * Thin Web Audio layer: one context, a master compressor, a music bus and an
 * effects bus, plus two voice primitives (tone and filtered noise). Every
 * sound in the game is synthesised from these at play time: no audio files.
 * Without Web Audio (tests, old browsers) everything is a silent no-op.
 */
export interface ToneOpts {
  freq: number;
  type?: OscillatorType;
  /** Seconds from now. */
  at?: number;
  dur: number;
  vol: number;
  /** Frequency at the end of the note (exponential slide). */
  to?: number;
  attack?: number;
  /** Lowpass cutoff (Hz); none when omitted. */
  cutoff?: number;
  detune?: number;
  bus?: GainNode;
}

export interface NoiseOpts {
  at?: number;
  dur: number;
  vol: number;
  filter?: BiquadFilterType;
  freq?: number;
  freqTo?: number;
  q?: number;
  attack?: number;
  bus?: GainNode;
}

type Ctor = typeof AudioContext;

export class AudioEngine {
  ctx: AudioContext | null = null;
  musicBus: GainNode | null = null;
  sfxBus: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  /** End times of playing effect voices, to cap how many overlap. */
  private voices: number[] = [];

  get ready(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  get now(): number {
    return this.ctx?.currentTime ?? 0;
  }

  /** Creates or resumes the context; must run inside a user gesture the first time. */
  unlock(): void {
    if (!this.ctx) {
      const C = (globalThis as { AudioContext?: Ctor; webkitAudioContext?: Ctor }).AudioContext ??
        (globalThis as { webkitAudioContext?: Ctor }).webkitAudioContext;
      if (!C) return;
      const ctx = new C();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 6;
      comp.attack.value = 0.004;
      comp.release.value = 0.2;
      const master = ctx.createGain();
      master.gain.value = 0.9;
      comp.connect(master).connect(ctx.destination);
      this.musicBus = ctx.createGain();
      this.musicBus.gain.value = 0.32;
      this.musicBus.connect(comp);
      this.sfxBus = ctx.createGain();
      this.sfxBus.gain.value = 0.55;
      this.sfxBus.connect(comp);
      const len = Math.floor(ctx.sampleRate * 1.5);
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.ctx = ctx;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  suspend(): void {
    if (this.ctx?.state === 'running') void this.ctx.suspend();
  }

  resume(): void {
    if (this.ctx?.state === 'suspended') void this.ctx.resume();
  }

  /** Room for another effect voice? Keeps busy fights from turning to mush. */
  claimVoice(dur: number, max = 26): boolean {
    const t = this.now;
    this.voices = this.voices.filter((end) => end > t);
    if (this.voices.length >= max) return false;
    this.voices.push(t + dur);
    return true;
  }

  tone(o: ToneOpts): void {
    const ctx = this.ctx;
    const bus = o.bus ?? this.sfxBus;
    if (!ctx || !bus) return;
    const t = ctx.currentTime + (o.at ?? 0);
    const osc = ctx.createOscillator();
    osc.type = o.type ?? 'sine';
    if (o.detune) osc.detune.value = o.detune;
    const f0 = Math.max(20, o.freq);
    osc.frequency.setValueAtTime(f0, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + o.dur);
    const g = ctx.createGain();
    const a = o.attack ?? 0.005;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.vol), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    let node: AudioNode = osc;
    if (o.cutoff) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = o.cutoff;
      node = node.connect(f);
    }
    node.connect(g).connect(bus);
    osc.start(t);
    osc.stop(t + o.dur + 0.02);
  }

  noise(o: NoiseOpts): void {
    const ctx = this.ctx;
    const bus = o.bus ?? this.sfxBus;
    if (!ctx || !bus || !this.noiseBuf) return;
    const t = ctx.currentTime + (o.at ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = o.filter ?? 'lowpass';
    f.frequency.setValueAtTime(o.freq ?? 2000, t);
    if (o.freqTo) f.frequency.exponentialRampToValueAtTime(o.freqTo, t + o.dur);
    f.Q.value = o.q ?? 0.8;
    const g = ctx.createGain();
    const a = o.attack ?? 0.003;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.vol), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    src.connect(f).connect(g).connect(bus);
    src.start(t, Math.random());
    src.stop(t + o.dur + 0.02);
  }
}

/** Note number (MIDI) to frequency. */
export const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);
