// Scene effects that only touch the right pixels of each picture.
// Masks are computed in the browser from the scene image itself (e.g. "blue water
// pixels inside this box"), so ripples never spill onto trees, sand or snow.
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Rect } from "@/lib/peluche-scenes";

export type RGB = (r: number, g: number, b: number) => boolean;

/** A box laid out exactly like the scene <img> (object-cover, 16:10, centered),
 * so children can use % of the picture instead of % of the stage. */
export function ImageSpace({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-y-0 left-1/2 w-[120%] -translate-x-1/2 sm:w-full">
      {children}
    </div>
  );
}

const pct = (r: Rect): CSSProperties => ({
  left: `${r.x1}%`,
  top: `${r.y1}%`,
  width: `${r.x2 - r.x1}%`,
  height: `${r.y2 - r.y1}%`,
});
const union = (rs: Rect[]): Rect => ({
  x1: Math.min(...rs.map((r) => r.x1)),
  y1: Math.min(...rs.map((r) => r.y1)),
  x2: Math.max(...rs.map((r) => r.x2)),
  y2: Math.max(...rs.map((r) => r.y2)),
});

// ---- pixel access ---------------------------------------------------------

const MASK_W = 400; // masks are computed at 1/4 of the 1600px source
const lowRes = new Map<string, Promise<ImageData>>();
export function loadLowRes(src: string): Promise<ImageData> {
  let p = lowRes.get(src);
  if (!p) {
    p = (async () => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const w = MASK_W;
      const h = Math.round((img.naturalHeight / img.naturalWidth) * w);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0, w, h);
      return ctx.getImageData(0, 0, w, h);
    })();
    lowRes.set(src, p);
  }
  return p;
}

type Mask = { url: string; points: { x: number; y: number }[] };

/** Alpha mask (as a PNG data URL) of pixels inside `rects` that pass `test`,
 * cropped to the union of `rects`, plus a few sample points inside it. */
function useMask(
  src: string,
  rects: Rect[],
  test: RGB,
  erode = 1,
  samples = 0,
  grow = 0,
): Mask | null {
  const [mask, setMask] = useState<Mask | null>(null);
  const key = JSON.stringify(rects);
  useEffect(() => {
    let live = true;
    loadLowRes(src).then((data) => {
      if (!live) return;
      const { width: W, height: H, data: px } = data;
      const u = union(rects);
      const ux = Math.floor((u.x1 / 100) * W),
        uy = Math.floor((u.y1 / 100) * H);
      const uw = Math.ceil((u.x2 / 100) * W) - ux,
        uh = Math.ceil((u.y2 / 100) * H) - uy;
      let on = new Uint8Array(uw * uh);
      for (let y = 0; y < uh; y++)
        for (let x = 0; x < uw; x++) {
          const X = ux + x,
            Y = uy + y;
          const xp = (X / W) * 100,
            yp = (Y / H) * 100;
          if (!rects.some((r) => xp >= r.x1 && xp < r.x2 && yp >= r.y1 && yp < r.y2)) continue;
          const i = (Y * W + X) * 4;
          if (test(px[i]!, px[i + 1]!, px[i + 2]!)) on[y * uw + x] = 1;
        }
      // close small gaps (speckles in pixel art), then shrink away from edges
      const pass = (src: Uint8Array, rule: (self: number, n: number) => boolean) => {
        const out = new Uint8Array(src.length);
        for (let y = 0; y < uh; y++)
          for (let x = 0; x < uw; x++) {
            let n = 0;
            for (let dy = -1; dy <= 1; dy++)
              for (let dx = -1; dx <= 1; dx++) {
                const yy = y + dy,
                  xx = x + dx;
                if (yy >= 0 && yy < uh && xx >= 0 && xx < uw) n += src[yy * uw + xx]!;
              }
            out[y * uw + x] = rule(src[y * uw + x]!, n) ? 1 : 0;
          }
        return out;
      };
      on = pass(on, (self, n) => (self ? n >= 3 : n >= 6)); // fill pinholes, drop lone specks
      for (let k = 0; k < erode; k++) on = pass(on, (self, n) => !!self && n === 9);
      for (let k = 0; k < grow; k++) on = pass(on, (self, n) => !!self || n > 0);

      const c = document.createElement("canvas");
      c.width = uw;
      c.height = uh;
      const ctx = c.getContext("2d")!;
      const out = ctx.createImageData(uw, uh);
      const idx: number[] = [];
      for (let i = 0; i < on.length; i++) {
        out.data[i * 4] = out.data[i * 4 + 1] = out.data[i * 4 + 2] = 255;
        out.data[i * 4 + 3] = on[i] ? 255 : 0;
        if (on[i]) idx.push(i);
      }
      ctx.putImageData(out, 0, 0);
      const points: Mask["points"] = [];
      let seed = 7;
      for (let k = 0; k < samples && idx.length; k++) {
        seed = (seed * 16807) % 2147483647;
        const i = idx[seed % idx.length]!;
        points.push({ x: ((ux + (i % uw)) / W) * 100, y: ((uy + Math.floor(i / uw)) / H) * 100 });
      }
      setMask({ url: c.toDataURL(), points });
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, key, erode, samples, grow]);
  return mask;
}

const maskStyle = (url: string): CSSProperties => ({
  maskImage: `url(${url})`,
  WebkitMaskImage: `url(${url})`,
  maskSize: "100% 100%",
  WebkitMaskSize: "100% 100%",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
});

// ---- moving water / sky ---------------------------------------------------

type Wave = { f: string; f2: string; scale: number; dur: number };

/** A copy of the picture, gently displaced, visible only where the mask is. */
export function MaskedMotion({
  src,
  rects,
  test,
  wave,
  glints = 0,
  erode = 1,
  grow = 0,
  children,
  tex,
}: {
  /** picture to show inside the mask (defaults to src) */
  tex?: string;
  src: string;
  rects: Rect[];
  test: RGB;
  wave?: Wave;
  glints?: number;
  erode?: number;
  /** widen the mask by this many low-res pixels (4 source px each) */
  grow?: number;
  children?: ReactNode;
}) {
  const id = useId().replace(/:/g, "");
  const m = useMask(src, rects, test, erode, glints, grow);
  if (!m) return null;
  const u = union(rects);
  const w = u.x2 - u.x1,
    h = u.y2 - u.y1;
  return (
    <>
      {wave && (
        <svg aria-hidden className="absolute size-0">
          <filter id={id} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency={wave.f} numOctaves={1} seed={3}>
              <animate
                attributeName="baseFrequency"
                dur={`${wave.dur}s`}
                values={`${wave.f};${wave.f2};${wave.f}`}
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              scale={wave.scale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
      )}
      <div
        className="absolute overflow-hidden"
        style={{ ...pct(u), ...maskStyle(m.url), filter: wave ? `url(#${id})` : undefined }}
      >
        {wave && (
          <div
            className="absolute"
            style={{
              left: `${(-u.x1 / w) * 100}%`,
              top: `${(-u.y1 / h) * 100}%`,
              width: `${(100 / w) * 100}%`,
              height: `${(100 / h) * 100}%`,
            }}
          >
            <img
              src={tex ?? src}
              alt=""
              className="pixelated absolute inset-0 size-full"
              draggable={false}
            />
          </div>
        )}
        {children}
      </div>
      {m.points.map((p, k) => (
        <span
          key={k}
          className="peluche-glint"
          style={{ left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${-((k * 0.53) % 2.6)}s` }}
        />
      ))}
    </>
  );
}

// ---- billboards -----------------------------------------------------------

/** Neon glow around each billboard / sign, tinted with its own colour. */
export function Billboards({ src, rects, signs = 0 }: { src: string; rects: Rect[]; /** last N rects are thin neon signs */ signs?: number }) {
  const [tints, setTints] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    loadLowRes(src).then(({ width: W, height: H, data }) => {
      if (!live) return;
      setTints(
        rects.map((r) => {
          let R = 0,
            G = 0,
            B = 0,
            n = 0;
          for (let y = Math.floor((r.y1 / 100) * H); y < (r.y2 / 100) * H; y++)
            for (let x = Math.floor((r.x1 / 100) * W); x < (r.x2 / 100) * W; x++) {
              const i = (y * W + x) * 4;
              R += data[i]!;
              G += data[i + 1]!;
              B += data[i + 2]!;
              n++;
            }
          // push the average towards full saturation so the halo reads as neon
          const m = Math.max(R, G, B) || 1;
          return `rgb(${Math.round((R / m) * 255)} ${Math.round((G / m) * 255)} ${Math.round((B / m) * 255)})`;
        }),
      );
    });
    return () => {
      live = false;
    };
  }, [src, rects]);
  if (!tints.length) return null;
  return (
    <>
      {rects.map((r, k) => (
        <span
          key={k}
          className="peluche-bb"
          data-sign={k >= rects.length - signs || undefined}
          style={{
            ...pct(r),
            ["--c" as string]: tints[k],
          }}
        />
      ))}
    </>
  );
}

/** Redraws part of the picture with thin lines filtered out (removes
 * window mullions painted over a screen). `px` is in source pixels. */
export function CleanPatch({
  src,
  px,
  radius = 3,
}: {
  src: string;
  px: { x: number; y: number; w: number; h: number };
  radius?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState<{ W: number; H: number } | null>(null);
  useEffect(() => {
    let live = true;
    const img = new Image();
    img.src = src;
    img.decode().then(() => {
      const c = ref.current;
      if (!live || !c) return;
      const { x, y, w, h } = px;
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(img, x, y, w, h, 0, 0, w, h);
      const d = ctx.getImageData(0, 0, w, h);
      // 1-D medians: a horizontal pass erases thin vertical lines, a vertical pass
      // erases thin horizontal ones. Unlike a 2-D blur, both keep building edges sharp.
      const median1d = (horizontal: boolean) => {
        const s = new Uint8ClampedArray(d.data);
        const buf: number[] = [];
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++)
            for (let ch = 0; ch < 3; ch++) {
              buf.length = 0;
              for (let k = -radius; k <= radius; k++) {
                const xx = horizontal ? Math.min(w - 1, Math.max(0, x + k)) : x;
                const yy = horizontal ? y : Math.min(h - 1, Math.max(0, y + k));
                buf.push(s[(yy * w + xx) * 4 + ch]!);
              }
              buf.sort((p, q) => p - q);
              d.data[(y * w + x) * 4 + ch] = buf[radius]!;
            }
      };
      median1d(true);
      median1d(false);
      ctx.putImageData(d, 0, 0);
      // snap back to chunky pixels so it matches the pixel-art around it
      const small = document.createElement("canvas");
      small.width = Math.ceil(w / 3);
      small.height = Math.ceil(h / 3);
      small.getContext("2d")!.drawImage(c, 0, 0, small.width, small.height);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(small, 0, 0, w, h);
      setSize({ W: img.naturalWidth, H: img.naturalHeight });
    });
    return () => {
      live = false;
    };
  }, [src, px, radius]);
  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pixelated absolute"
      style={
        size
          ? {
              left: `${(px.x / size.W) * 100}%`,
              top: `${(px.y / size.H) * 100}%`,
              width: `${(px.w / size.W) * 100}%`,
              height: `${(px.h / size.H) * 100}%`,
            }
          : { display: "none" }
      }
    />
  );
}

// ---- colour tests -----------------------------------------------------------

export const isBlueWater: RGB = (r, g, b) => b > 130 && b > r + 60 && b >= g - 10;
export const isTealWater: RGB = (r, g, b) => b > 110 && g > r + 40 && b > r + 50;
/** Dark blue open water at night (Sweden). */
export const isNightWater: RGB = (r, g, b) => b > 70 && b > r + 35 && b > g + 10 && r + g + b < 380;
/** Bright white surf foam. */
export const isFoam: RGB = (r, g, b) => r > 205 && g > 220 && b > 220;
/** Pale, low-colour pixels: painted mist and cloud. */
export const isMist: RGB = (r, g, b) => r + g + b > 560 && Math.max(r, g, b) - Math.min(r, g, b) < 45;
export const isOcean: RGB = (r, g, b) => b > 140 && b > r + 70 && b > g + 5;
/** The painted aurora: green curtains, or violet ones (violet has more red than green; snow shadows don't). */
export const isAurora: RGB = (r, g, b) =>
  (g > 110 && g > r + 45 && g > b - 30) || (b > 120 && r > g + 10 && b > r + 20);
