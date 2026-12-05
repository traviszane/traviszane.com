// Animates the scene picture's own pixels with a small WebGL shader (no overlays):
// water flows, surf washes in and out, mist drifts. Each layer only moves the pixels
// its colour test picks out (e.g. the white foam), so motion stops exactly where the
// painted water / foam / mist ends. Outside the masks the canvas is transparent and
// the normal <img> shows through. One canvas per scene, ~30fps, paused when hidden.
import { useEffect, useRef } from "react";
import type { Rect } from "@/lib/peluche-scenes";
import { loadLowRes, type RGB } from "./peluche-fx";

export type MotionLayer = {
  rects: Rect[];
  test: RGB;
  /** ripple: wobble in place · flow: pixels stream along `dir` · surf: washes up the picture and back ·
   * sparkle: ripple plus twinkling highlights · sway: curtains folding sideways (aurora) */
  kind: "ripple" | "flow" | "surf" | "sparkle" | "sway";
  /** how far pixels move, in % of the picture */
  amount: number;
  /** cycles per second (ripple/surf) or flow speed */
  speed: number;
  /** flow direction (x right, y down) */
  dir?: [number, number];
  /** ripple / surf crest frequency */
  freq?: number;
  grow?: number;
  erode?: number;
};

const KIND = { ripple: 0, flow: 1, surf: 2, sparkle: 3, sway: 4 } as const;

const VERT = `attribute vec2 a; varying vec2 uv; void main(){ uv = vec2(a.x*0.5+0.5, 0.5-a.y*0.5); gl_Position = vec4(a,0.,1.); }`;
const FRAG = `precision mediump float;
varying vec2 uv;
uniform sampler2D img; uniform sampler2D msk; uniform sampler2D edg; uniform float t; uniform float dbg;
uniform vec4 P[4]; // amount, speed, freq, kind
uniform vec2 D[4];
vec3 tx(vec2 p){ return texture2D(img, clamp(p, 0.001, 0.999)).rgb; }
// where the painted foam starts in this column (0..1 down the picture), stored 16-bit in r,g
float edgeAt(float x){ vec4 e = texture2D(edg, vec2(x, 0.5)); return (e.r*255.*256. + e.g*255.) / 65535.; }
// one wash: quick surge in (0..1), slow slide back out
float wash(float ph){ float s = fract(ph); return s < 0.3 ? smoothstep(0., 0.3, s) : 1. - smoothstep(0.3, 1., s); }
vec3 layer(vec4 q, vec2 dir, vec2 p){
  float amt = q.x, spd = q.y, f = q.z, k = q.w;
  if (k < 0.5) { // ripple
    vec2 o = amt * vec2(sin(p.y*f + t*spd*6.283), sin(p.x*f*0.8 + t*spd*7.9 + 1.7));
    return tx(p + o);
  }
  if (k < 1.5) { // flow (two-phase flow map: no visible reset)
    float a0 = fract(t*spd), a1 = fract(t*spd + 0.5);
    vec2 wob = amt*0.08*vec2(sin(p.y*90. + t*2.1), sin(p.x*70. + t*1.7));
    vec3 c0 = tx(p - dir*amt*(a0-0.5) + wob);
    vec3 c1 = tx(p - dir*amt*(a1-0.5) + wob);
    return mix(c0, c1, abs(2.*a0 - 1.));
  }
  if (k > 3.5) { // sway: the curtain bends with a travelling wave and drifts a little sideways
    float ph = t*spd*6.283;
    vec2 o = amt * vec2(0.35*sin(p.y*f*0.6 + ph*0.7) + 0.25*sin(p.x*f*0.3 - ph*0.4), sin(p.x*f - ph) + 0.4*sin(p.x*f*2.3 + ph*1.3));
    return tx(p + o);
  }
  if (k > 2.5) { // sparkle: gentle ripple, and the brightest bits of water glint on and off
    vec2 o = amt * vec2(sin(p.y*f + t*spd*6.283), sin(p.x*f*0.8 + t*spd*7.9));
    vec3 c = tx(p + o);
    // lots of little glints, each on its own clock, so there are always some lit
    vec2 cell = floor(p * vec2(260., 162.));
    float h = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
    float h2 = fract(h * 91.7);
    float tw = pow(0.5 + 0.5*sin(t*(1.2 + h2*1.6) + h*60.), 10.) * step(0.72, h);
    float lum = dot(c, vec3(0.3, 0.59, 0.11));
    return c + tw * (0.25 + lum*0.9) * vec3(0.85, 0.95, 1.);
  }
  // surf: a sheet of foam surges up past the painted foam line onto the sand and slides back,
  // leaving a darker wet band that dries. Below the line the foam band rides up with it.
  float e = edgeAt(p.x);
  float ph = t*spd - p.x*f*0.16;
  float w = wash(ph);
  float front = e - amt*w;
  vec3 base = tx(p);
  if (p.y < front) {
    float wetTop = e - amt*max(w, wash(ph - 0.12));
    return p.y > wetTop ? base*vec3(0.8, 0.82, 0.86) : base;
  }
  if (p.y < e) {
    float d = (p.y - front) / max(amt*w, 0.0001); // 0 at the leading edge, 1 at the painted line
    vec3 foam = tx(vec2(p.x + 0.004*sin(p.y*400. + t*3.), e + 0.004 + d*0.012));
    foam = mix(vec3(1.), foam, smoothstep(0., 0.35, d));
    return mix(base*0.85, foam, 0.55 + 0.4*smoothstep(0., 0.25, d));
  }
  float fall = 1. - smoothstep(0., amt*1.6, p.y - e);
  return tx(p + vec2(0., amt*w*fall*0.7));
}
void main(){
  vec4 m = texture2D(msk, uv);
  float ms[4]; ms[0]=m.r; ms[1]=m.g; ms[2]=m.b; ms[3]=m.a;
  vec3 c = tx(uv); float a = 0.;
  for (int i = 0; i < 4; i++) {
    if (ms[i] > 0.01) { c = mix(c, layer(P[i], D[i], uv), ms[i]); a = max(a, ms[i]); }
  }
  if (dbg > 0.5 && a > 0.01) { c = mix(c, vec3(1., 0., 0.), 0.6); }
  gl_FragColor = vec4(c*a, a);
}`;

/** One bit per pixel of the low-res picture: inside `rects` and passing `test`, cleaned up. */
function maskBits(data: ImageData, l: MotionLayer): Float32Array {
  const { width: W, height: H, data: px } = data;
  let on = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const xp = (x / W) * 100, yp = (y / H) * 100;
      if (!l.rects.some((r) => xp >= r.x1 && xp < r.x2 && yp >= r.y1 && yp < r.y2)) continue;
      const i = (y * W + x) * 4;
      if (l.test(px[i]!, px[i + 1]!, px[i + 2]!)) on[y * W + x] = 1;
    }
  const pass = (src: Uint8Array, rule: (self: number, n: number) => boolean) => {
    const out = new Uint8Array(src.length);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        let n = 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const yy = y + dy, xx = x + dx;
            if (yy >= 0 && yy < H && xx >= 0 && xx < W) n += src[yy * W + xx]!;
          }
        out[y * W + x] = rule(src[y * W + x]!, n) ? 1 : 0;
      }
    return out;
  };
  on = pass(on, (self, n) => (self ? n >= 3 : n >= 6));
  for (let k = 0; k < (l.erode ?? 0); k++) on = pass(on, (self, n) => !!self && n === 9);
  for (let k = 0; k < (l.grow ?? 0); k++) on = pass(on, (self, n) => !!self || n > 0);
  // soften edges (3x3 box blur) so moving pixels fade into the still picture
  const soft = new Float32Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let s = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const yy = y + dy, xx = x + dx;
          if (yy >= 0 && yy < H && xx >= 0 && xx < W) { s += on[yy * W + xx]!; n++; }
        }
      soft[y * W + x] = s / n;
    }
  return soft;
}

/** `src` decides which pixels move (masks); `tex` is the picture actually shown (e.g. its night version). */
export function PixelMotion({ src, tex, layers }: { src: string; tex?: string; layers: MotionLayer[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl || gl.isContextLost()) { canvas.style.display = "none"; return; }
    canvas.style.display = "";
    // if the GPU drops the context, just hide the canvas: the still picture shows through
    const lost = () => { canvas.style.display = "none"; };
    canvas.addEventListener("webglcontextlost", lost);
    let raf = 0, live = true;
    const made: WebGLTexture[] = [];
    const ls = layers.slice(0, 4);

    const sh = (type: number, code: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const makeTex = (unit: number, filter: number) => {
      const t = gl.createTexture()!;
      made.push(t);
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      return t;
    };

    const P = new Float32Array(16), D = new Float32Array(8);
    ls.forEach((l, i) => {
      P.set([l.amount / 100, l.speed, l.freq ?? 40, KIND[l.kind]], i * 4);
      const [dx, dy] = l.dir ?? [0, 1];
      const n = Math.hypot(dx, dy) || 1;
      D.set([dx / n, dy / n], i * 2);
    });
    gl.uniform4fv(gl.getUniformLocation(prog, "P"), P);
    gl.uniform2fv(gl.getUniformLocation(prog, "D"), D);
    gl.uniform1i(gl.getUniformLocation(prog, "img"), 0);
    gl.uniform1i(gl.getUniformLocation(prog, "msk"), 1);
    gl.uniform1i(gl.getUniformLocation(prog, "edg"), 2);
    const tLoc = gl.getUniformLocation(prog, "t");
    // ?masks in the URL tints every moving area red (for checking that motion stays where it belongs)
    gl.uniform1f(gl.getUniformLocation(prog, "dbg"), /[?&]masks\b/.test(window.location.search) ? 1 : 0);

    const img = new Image();
    img.src = tex ?? src;
    Promise.all([img.decode(), loadLowRes(src)]).then(([, low]) => {
      if (!live) return;
      makeTex(0, gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      const bits = ls.map((l) => maskBits(low, l));
      // surf: find the top of the painted foam in each column, and extend that layer's mask
      // up onto the sand as far as the wash can reach
      const edge = new Uint8Array(low.width * 4);
      ls.forEach((l, li) => {
        if (l.kind !== "surf") return;
        const W = low.width, H = low.height, b = bits[li]!;
        const reach = Math.ceil((l.amount / 100) * H) + 2;
        const tops: number[] = [];
        for (let x = 0; x < W; x++) {
          let top = -1;
          for (let y = 0; y < H; y++) if (b[y * W + x]! > 0.5) { top = y; break; }
          tops.push(top);
        }
        // smooth the line a little and fill gaps from neighbours
        for (let x = 0; x < W; x++) {
          let s = 0, n = 0;
          for (let k = -3; k <= 3; k++) { const v = tops[x + k]; if (v !== undefined && v >= 0) { s += v; n++; } }
          const top = n ? s / n : -1;
          if (top < 0) continue;
          const v = Math.round((top / H) * 65535);
          edge[x * 4] = v >> 8; edge[x * 4 + 1] = v & 255; edge[x * 4 + 3] = 255;
          for (let y = Math.max(0, Math.floor(top) - reach); y < top; y++) b[y * W + x] = 1;
        }
      });
      const m = new Uint8Array(low.width * low.height * 4);
      for (let i = 0; i < low.width * low.height; i++)
        for (let c = 0; c < 4; c++) m[i * 4 + c] = Math.round((bits[c]?.[i] ?? 0) * 255);
      makeTex(2, gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, low.width, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, edge);
      makeTex(1, gl.LINEAR);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, low.width, low.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, m);

      const start = performance.now();
      let last = 0;
      const frame = (now: number) => {
        if (!live) return;
        raf = requestAnimationFrame(frame);
        if (now - last < 33) return; // ~30fps is plenty for water
        last = now;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.min(1600, Math.round(canvas.clientWidth * dpr)), h = Math.min(1000, Math.round(canvas.clientHeight * dpr));
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h);
        gl.uniform1f(tLoc, (now - start) / 1000);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      raf = requestAnimationFrame(frame);
    }).catch(() => {});

    return () => {
      live = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", lost);
      // free GPU memory but keep the context (the canvas may be reused right away)
      made.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
    // layers are static per scene
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, tex]);
  return <canvas ref={ref} aria-hidden className="pixelated absolute inset-0 size-full" />;
}
