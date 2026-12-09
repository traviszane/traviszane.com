// Party music: one short instrumental loop per track (src/assets/peluche/music/<track>.m4a, made with an AI
// music tool, cut on the beat so it loops seamlessly). Every place has its own track (see Scene.music): no two places share one.
// Loops load only when the party starts and play gaplessly through Web Audio.
export type Genre =
  | "house" | "jpop" | "koto" | "kpop" | "funk" | "bossa" | "samba" | "tango" | "mariachi" | "cumbia"
  | "reggaeton" | "hawaiian" | "jazz" | "techno" | "italo" | "guzheng" | "nordic" | "yacht" | "calypso"
  | "tropical" | "norteno" | "vpop" | "ryukyu"
  // places that used to share a style each have their own loop, named after the place
  | "beijing" | "china" | "willowglen" | "onsen" | "takayama" | "osaka" | "kamakura" | "ikebukuro"
  | "bahidora" | "tayrona" | "minca" | "valle" | "tepoztlan" | "reforma" | "lagunilla" | "healdsburg"
  | "culdesac" | "elpaso" | "samalayuca" | "mazamitla" | "queretaro" | "tequisquiapan" | "oaxaca" | "guanajuato"
  | "puebla" | "kona" | "bogota" | "tahoe" | "caroadtrip" | "artesa" | "malinalco";

const FILES = import.meta.glob("../assets/peluche/music/*.m4a", { eager: true, import: "default" }) as Record<string, string>;
const fileOf = (g: Genre) => FILES[`../assets/peluche/music/${g}.m4a`] ?? FILES["../assets/peluche/music/house.m4a"];

/** Each loop's tempo (measured from the recording; the loop starts on a beat) and the dance moves the
 *  plushies use for it: 1 bounce · 2 sway · 3 groove · 4 shuffle. */
const STYLES: Record<Genre, { bpm: number; dance: number[] }> = {
  house: { bpm: 119.76, dance: [1, 2, 3, 4] },
  jpop: { bpm: 139.7, dance: [1, 1, 4, 3] },
  koto: { bpm: 83.8, dance: [2, 2, 3] },
  kpop: { bpm: 127.66, dance: [4, 1, 4, 3] },
  funk: { bpm: 129.73, dance: [1, 3, 1, 4] },
  bossa: { bpm: 121.7, dance: [2, 3, 2] },
  samba: { bpm: 104.8, dance: [1, 4, 1] },
  tango: { bpm: 119.76, dance: [2, 2, 3] },
  mariachi: { bpm: 120, dance: [2, 1, 3] },
  cumbia: { bpm: 99.75, dance: [3, 2, 1] },
  reggaeton: { bpm: 91.81, dance: [3, 3, 4, 2] },
  hawaiian: { bpm: 119.76, dance: [2, 2, 3] },
  jazz: { bpm: 129.73, dance: [2, 3, 2, 4] },
  techno: { bpm: 135.75, dance: [4, 4, 1] },
  italo: { bpm: 119.76, dance: [1, 3, 2] },
  guzheng: { bpm: 103.81, dance: [2, 3, 1] },
  nordic: { bpm: 109.79, dance: [2, 2, 1] },
  yacht: { bpm: 102.92, dance: [2, 3, 3] },
  calypso: { bpm: 109.69, dance: [1, 2, 3] },
  tropical: { bpm: 109.79, dance: [2, 1, 3] },
  norteno: { bpm: 125, dance: [1, 4, 1] },
  vpop: { bpm: 119.76, dance: [1, 3, 4] },
  ryukyu: { bpm: 101.78, dance: [2, 1, 2] },
  beijing: { bpm: 107.72, dance: [1, 3, 2] },
  china: { bpm: 94.79, dance: [2, 2, 3] },
  willowglen: { bpm: 110.7, dance: [2, 3, 1] },
  onsen: { bpm: 81.8, dance: [2, 3, 2] },
  takayama: { bpm: 117.76, dance: [1, 4, 1] },
  osaka: { bpm: 114.72, dance: [3, 1, 4] },
  kamakura: { bpm: 138.73, dance: [1, 4, 3] },
  ikebukuro: { bpm: 144.58, dance: [4, 1, 4, 1] },
  bahidora: { bpm: 119.76, dance: [1, 3, 4] },
  tayrona: { bpm: 109.79, dance: [3, 1, 2] },
  minca: { bpm: 101.78, dance: [3, 4, 2] },
  valle: { bpm: 120, dance: [1, 2, 3] },
  tepoztlan: { bpm: 99.75, dance: [2, 3, 3] },
  reforma: { bpm: 119.76, dance: [2, 3, 2] },
  lagunilla: { bpm: 94.71, dance: [3, 2, 3] },
  healdsburg: { bpm: 102.74, dance: [2, 1, 3] },
  culdesac: { bpm: 119.76, dance: [1, 2, 1] },
  elpaso: { bpm: 123.84, dance: [4, 1, 2] },
  samalayuca: { bpm: 109.69, dance: [2, 4, 1] },
  mazamitla: { bpm: 121.7, dance: [1, 4, 1] },
  queretaro: { bpm: 121.46, dance: [4, 1, 3] },
  tequisquiapan: { bpm: 104.8, dance: [2, 2, 3] },
  oaxaca: { bpm: 119.76, dance: [1, 3, 1] },
  guanajuato: { bpm: 134.68, dance: [1, 2, 4] },
  puebla: { bpm: 109.89, dance: [2, 1, 2] },
  kona: { bpm: 89.82, dance: [3, 2, 3] },
  bogota: { bpm: 99.75, dance: [3, 4, 3] },
  tahoe: { bpm: 109.79, dance: [1, 2, 3] },
  caroadtrip: { bpm: 109.79, dance: [3, 1, 3] },
  artesa: { bpm: 119.76, dance: [4, 2, 1] },
  malinalco: { bpm: 117.76, dance: [2, 3, 4] },
};

export const DEFAULT_BPM = STYLES.house.bpm;
export const bpmOf = (g: Genre) => STYLES[g].bpm;
export const danceOf = (g: Genre) => STYLES[g].dance;

export class HouseMusic {
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private cur: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  private buffers = new Map<Genre, Promise<AudioBuffer>>();
  private token = 0;
  genre: Genre = "house";

  get playing() { return !!this.ctx; }

  private load(g: Genre) {
    let b = this.buffers.get(g);
    if (!b) {
      const ctx = this.ctx!;
      b = fetch(fileOf(g)!).then((r) => r.arrayBuffer()).then((a) => ctx.decodeAudioData(a));
      b.catch(() => this.buffers.delete(g));
      this.buffers.set(g, b);
    }
    return b;
  }

  /** Starts (or switches to) a style's loop; resolves with the delay (seconds) until its first beat.
   *  Every change fades: the first loop fades in, a new place crossfades, and stop() fades out, so nothing clicks. */
  async start(genre: Genre = "house"): Promise<number> {
    this.genre = genre;
    const my = ++this.token;
    if (!this.ctx) {
      // created inside the click so the browser lets it play
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctx();
      this.out = this.ctx.createGain();
      this.out.connect(this.ctx.destination);
    }
    const ctx = this.ctx;
    await ctx.resume();
    let buf: AudioBuffer;
    try { buf = await this.load(genre); } catch { return 0; }
    if (my !== this.token || this.ctx !== ctx) return 0; // stopped or switched while loading
    const at = ctx.currentTime + 0.05;
    const old = this.cur;
    const fade = old ? XFADE : FADE_IN;
    if (old) {
      fadeTo(old.gain, 0, ctx.currentTime, XFADE);
      old.src.stop(ctx.currentTime + XFADE + 0.1);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    fadeTo(gain, VOLUME, at, fade);
    src.connect(gain).connect(this.out!);
    src.start(at);
    this.cur = { src, gain };
    return at - ctx.currentTime;
  }

  stop() {
    this.token++;
    const ctx = this.ctx, out = this.out;
    this.ctx = null; this.out = null; this.cur = null;
    this.buffers.clear();
    if (ctx && out) {
      fadeTo(out, 0, ctx.currentTime, FADE_OUT);
      setTimeout(() => ctx.close().catch(() => {}), (FADE_OUT + 0.2) * 1000);
    }
  }
}

const VOLUME = 0.9, FADE_IN = 0.6, XFADE = 1.2, FADE_OUT = 0.8;

/** Smooth fade of a gain from wherever it is now to `to`, starting at `t` (safe to call again mid-fade). */
function fadeTo(g: GainNode, to: number, t: number, secs: number) {
  const p = g.gain;
  p.cancelScheduledValues(t);
  p.setValueAtTime(p.value, t);
  p.linearRampToValueAtTime(to, t + secs);
}
