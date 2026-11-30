// A little original house loop made live with the Web Audio API (no audio files, no licensing):
// four-on-the-floor kick, claps on 2 & 4, shuffled hats with open hats on the off-beats,
// a syncopated bassline and jazzy chord stabs over Am7 – Dm7 – Fmaj7 – Em7.
export const BPM = 122;
export const BEAT = 60 / BPM; // seconds per beat

const STEP = BEAT / 4; // 16th note
const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);

const CHORDS = [
  [57, 60, 64, 67], // Am7
  [60, 62, 65, 69], // Dm7
  [60, 64, 65, 69], // Fmaj7
  [59, 62, 64, 67], // Em7
];
const ROOTS = [33, 38, 41, 40]; // A1 D2 F2 E2
// bass: [step, semitones above the root]
const BASS: [number, number][] = [[0, 0], [3, 12], [6, 0], [8, 0], [10, 7], [11, 12], [14, 10]];
const STABS = [3, 6, 10, 14];

export class HouseMusic {
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private timer: ReturnType<typeof setInterval> | undefined;
  private step = 0;
  private next = 0;
  /** AudioContext time of the first downbeat (for syncing animations). */
  startedAt = 0;

  get playing() { return !!this.ctx; }

  /** Starts the loop; resolves with the delay (seconds) until the first beat. */
  async start(): Promise<number> {
    if (this.ctx) return 0;
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    await ctx.resume();
    this.ctx = ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    const out = ctx.createGain();
    out.gain.value = 0.55;
    out.connect(comp).connect(ctx.destination);
    this.out = out;
    const len = ctx.sampleRate;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const lead = 0.12;
    this.step = 0;
    this.next = this.startedAt = ctx.currentTime + lead;
    this.timer = setInterval(() => this.schedule(), 25);
    this.schedule();
    return lead;
  }

  stop() {
    clearInterval(this.timer);
    const ctx = this.ctx;
    this.ctx = null;
    if (ctx && this.out) {
      this.out.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      setTimeout(() => ctx.close().catch(() => {}), 300);
    }
  }

  private schedule() {
    const ctx = this.ctx;
    if (!ctx) return;
    while (this.next < ctx.currentTime + 0.15) {
      this.play(this.step % 64, this.next);
      // a touch of swing on the off 16ths
      this.next += STEP * (this.step % 2 === 0 ? 1.08 : 0.92);
      this.step++;
    }
  }

  private play(s: number, t: number) {
    const bar = Math.floor(s / 16), i = s % 16;
    if (i % 4 === 0) this.kick(t);
    if (i === 4 || i === 12) this.clap(t);
    this.hat(t, i % 4 === 2 ? 0.16 : 0.07, i % 4 === 2 ? 0.22 : 0.035);
    for (const [st, semi] of BASS) if (st === i) this.bass(midi(ROOTS[bar]! + semi), t);
    if (STABS.includes(i) && !(bar === 3 && i === 14)) this.stab(CHORDS[bar]!, t);
  }

  private env(t: number, peak: number, decay: number) {
    const g = this.ctx!.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    g.connect(this.out!);
    return g;
  }

  private kick(t: number) {
    const o = this.ctx!.createOscillator();
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    o.connect(this.env(t, 1, 0.35));
    o.start(t); o.stop(t + 0.4);
  }

  private noiseHit(t: number, type: BiquadFilterType, freq: number, peak: number, decay: number) {
    const src = this.ctx!.createBufferSource();
    src.buffer = this.noise;
    const f = this.ctx!.createBiquadFilter();
    f.type = type; f.frequency.value = freq;
    src.connect(f).connect(this.env(t, peak, decay));
    src.start(t, Math.random() * 0.5); src.stop(t + decay + 0.05);
  }

  private clap(t: number) {
    for (const dt of [0, 0.012, 0.024]) this.noiseHit(t + dt, "bandpass", 1600, 0.45, 0.16);
  }

  private hat(t: number, peak: number, decay: number) {
    this.noiseHit(t, "highpass", 8000, peak, decay);
  }

  private bass(freq: number, t: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = "sawtooth"; o.frequency.value = freq;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass"; f.Q.value = 7;
    f.frequency.setValueAtTime(900, t);
    f.frequency.exponentialRampToValueAtTime(160, t + 0.2);
    o.connect(f).connect(this.env(t, 0.32, 0.24));
    o.start(t); o.stop(t + 0.3);
  }

  private stab(notes: number[], t: number) {
    const ctx = this.ctx!;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass"; f.Q.value = 2;
    f.frequency.setValueAtTime(2600, t);
    f.frequency.exponentialRampToValueAtTime(700, t + 0.22);
    f.connect(this.env(t, 0.11, 0.26));
    for (const n of notes)
      for (const det of [-7, 7]) {
        const o = ctx.createOscillator();
        o.type = "sawtooth"; o.frequency.value = midi(n); o.detune.value = det;
        o.connect(f); o.start(t); o.stop(t + 0.3);
      }
  }
}
