import { useEffect, useRef, useState } from "react";

// Little pixel critters that live in a scene: bunnies hopping around a lawn, birds taking off
// from the trees. Pure CSS motion (one keyframes block per critter), in picture % (use inside ImageSpace).
type Pt = [number, number];

// 12×11 side-view bunny facing right: tall upright ears (p = pink inside), round body,
// fluffy tail (t), eye (e), pink nose (n). An outline is added around it automatically.
const BUNNY = [
  ".......x.x..",
  ".......p.p..",
  ".......p.p..",
  ".......x.x..",
  "......xxxxx.",
  "......xxxexn",
  "..xxxxxxxxx.",
  "txxxxxxxxxx.",
  ".xxxxxxxxx..",
  "..xxx..xx...",
  "..xx...xx...",
];
// Side-view songbird facing right, 2 frames side by side (wing up | wing folded), 2px gap between.
// b = body, w = wing, e = eye, y = beak, t = tail, k = feet.
const BIRD_UP =   ["...ww....", "...www...", "....ww...", ".bbbbbbe.", "tbbbbbbby", ".bbbbbb..", "...k.k..."];
const BIRD_DOWN = [".........", ".........", ".........", ".bbbbbbe.", "tbbwwwbby", ".bbbwwb..", "...kwwk.."];
const BIRD = BIRD_UP.map((r, i) => r + ".." + BIRD_DOWN[i]);

function pixelSvg(rows: string[], colors: Record<string, string>, outline?: string): string {
  if (outline) {
    // pad by one pixel and draw a dark edge around every filled pixel
    const W = rows[0]!.length + 2, H = rows.length + 2;
    const g = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => rows[y - 1]?.[x - 1] ?? "."));
    const filled = (x: number, y: number) => g[y]?.[x] !== undefined && g[y]![x] !== ".";
    rows = g.map((r, y) => r.map((ch, x) => ch !== "." ? ch : [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => filled(x + dx!, y + dy!)) ? "o" : ".").join(""));
    colors = { ...colors, o: outline };
  }
  const w = rows[0]!.length, h = rows.length;
  let rects = "";
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    const c = colors[ch];
    if (c) rects += `<rect x='${x}' y='${y}' width='1.02' height='1.02' fill='${c}'/>`;
  }));
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' shape-rendering='crispEdges'>${rects}</svg>`)}")`;
}
const BUNNY_IMG = [
  pixelSvg(BUNNY, { x: "#f7f3ec", p: "#f4a7b4", t: "#ffffff", e: "#2a1d14", n: "#f28b9b" }, "#5b4a42"),
  pixelSvg(BUNNY, { x: "#c9a27a", p: "#f4a7b4", t: "#fff8ee", e: "#2a1d14", n: "#f28b9b" }, "#4a3426"),
  pixelSvg(BUNNY, { x: "#a8a3a0", p: "#f4a7b4", t: "#f5f2ef", e: "#1b120c", n: "#f28b9b" }, "#45403c"),
];
const BIRD_COLORS: [string, string][] = [["#e8423a", "#a8261f"], ["#f6c831", "#c8901a"], ["#3a82e8", "#1f4fa8"], ["#3cbf6b", "#23824a"], ["#ff8a2a", "#c85a10"], ["#a463e0", "#6c35a8"], ["#2ec4c4", "#17807f"]];
const BIRD_IMGS = BIRD_COLORS.map(([body, wing]) => pixelSvg(BIRD, { b: body, w: wing, t: wing, e: "#1b1414", y: "#ffb020", k: "#5a3b22" }, "#2a1f1f"));

/** Bunnies hopping between waypoints (closed loops). */
export function Bunnies({ paths }: { paths: { pts: Pt[]; dur: number }[] }) {
  const css = paths.map(({ pts }, i) => {
    const n = pts.length;
    const move = pts.concat([pts[0]!]).map(([x, y], k) => `${((k / n) * 100).toFixed(2)}% { left: ${x}%; top: ${y}%; }`).join(" ");
    // face the way it's heading on each leg
    const face = pts.map(([x], k) => {
      const nx = pts[(k + 1) % n]![0];
      return `${((k / n) * 100).toFixed(2)}% { scale: ${nx < x ? "-1 1" : "1 1"}; }`;
    }).join(" ");
    return `@keyframes pb-move-${i} { ${move} } @keyframes pb-face-${i} { ${face} }`;
  }).join("\n");
  return (
    <>
      <style>{css}</style>
      {paths.map((p, i) => (
        <span key={i} aria-hidden className="peluche-critter absolute"
          style={{ width: "2.6%", aspectRatio: "14 / 13", translate: "-50% -100%", animation: `pb-move-${i} ${p.dur}s linear infinite, pb-face-${i} ${p.dur}s steps(1, end) infinite`, animationDelay: `${-i * 2.3}s` }}>
          <span className="peluche-hop block size-full" style={{ backgroundImage: BUNNY_IMG[i % BUNNY_IMG.length], backgroundSize: "100% 100%", animationDelay: `${-i * 0.13}s` }} />
        </span>
      ))}
    </>
  );
}

/** Birds that hop from tree to tree: each follows a loop of perches, sitting (wings folded, a little
 * hop) on one, then flying in an arc to the next. `hop` = seconds per perch. */
export function Birds({ routes }: { routes: { perches: Pt[]; hop: number; delay: number }[] }) {
  const pc = (v: number) => `${v.toFixed(3)}%`;
  const css = routes.map(({ perches }, i) => {
    const n = perches.length;
    let move = "", sit = "", fly = "", face = "";
    perches.forEach((p, k) => {
      const q = perches[(k + 1) % n]!;
      const t0 = (k / n) * 100, seg = 100 / n;
      const hopAt = t0 + seg * 0.3, sitEnd = t0 + seg * 0.6, midT = t0 + seg * 0.8;
      const arc: Pt = [(p[0] + q[0]) / 2, Math.min(p[1], q[1]) - 6 - Math.abs(q[0] - p[0]) * 0.1];
      move += `${pc(t0)} { left: ${p[0]}%; top: ${p[1]}%; translate: -50% -50%; } ${pc(hopAt)} { translate: -50% -90%; } ${pc(hopAt + seg * 0.06)} { left: ${p[0]}%; top: ${p[1]}%; translate: -50% -50%; } ${pc(sitEnd)} { left: ${p[0]}%; top: ${p[1]}%; } ${pc(midT)} { left: ${arc[0]}%; top: ${arc[1]}%; } `;
      sit += `${pc(t0)} { opacity: 1; } ${pc(sitEnd)} { opacity: 0; } `;
      fly += `${pc(t0)} { opacity: 0; } ${pc(sitEnd)} { opacity: 1; } `;
      // the sprite faces right; look (and fly) toward the next tree
      face += `${pc(t0)} { scale: ${q[0] >= p[0] ? "1 1" : "-1 1"}; } `;
    });
    move += `100% { left: ${perches[0]![0]}%; top: ${perches[0]![1]}%; }`;
    return `@keyframes pbird-${i} { ${move} } @keyframes pbird-sit-${i} { ${sit} 100% { opacity: 1; } } @keyframes pbird-fly-${i} { ${fly} 100% { opacity: 0; } } @keyframes pbird-face-${i} { ${face} }`;
  }).join("\n");
  return (
    <>
      <style>{css}</style>
      {routes.map((r, i) => {
        const dur = r.hop * r.perches.length, anim = (name: string, fn: string) => `${name}-${i} ${dur}s ${fn} infinite`;
        return (
          <span key={i} aria-hidden className="peluche-critter absolute"
            style={{ width: "2.2%", aspectRatio: "11 / 9", translate: "-50% -50%", animation: anim("pbird", "ease-in-out"), animationDelay: `${-r.delay}s` }}>
            <span className="absolute inset-0" style={{ animation: anim("pbird-face", "steps(1)"), animationDelay: `${-r.delay}s` }}>
              {/* perched: wings folded (still frame); flying: flapping */}
              <span className="absolute inset-0" style={{ backgroundImage: BIRD_IMGS[i % BIRD_IMGS.length], backgroundSize: "200% 100%", backgroundPosition: "100% 0", animation: anim("pbird-sit", "steps(1)"), animationDelay: `${-r.delay}s` }} />
              <span className="absolute inset-0" style={{ animation: anim("pbird-fly", "steps(1)"), animationDelay: `${-r.delay}s` }}>
                <span className="peluche-flap block size-full" style={{ backgroundImage: BIRD_IMGS[i % BIRD_IMGS.length], backgroundSize: "200% 100%" }} />
              </span>
            </span>
          </span>
        );
      })}
    </>
  );
}

// 13×12 cyclist facing right: helmet (h), skin (s), shirt (c), pants (p), bike frame (k), wheels (w).
const RIDER = [
  "......hh.....",
  "......hs.....",
  ".....ccc.....",
  "....ccc......",
  "....cc.cc....",
  "....pp...k...",
  "...pp.kkkk...",
  "..www.k..www.",
  ".w...wk.w...w",
  ".w.k.w..w...w",
  ".w...w..w...w",
  "..www....www.",
];
const RIDER_IMG = ["#e94b3c", "#2f7de1", "#f2b632", "#3cb371"].map((c, i) =>
  pixelSvg(RIDER, { h: ["#ffffff", "#222222", "#e94b3c", "#2f7de1"][i]!, s: "#f1c7a0", c, p: "#2b2f45", k: "#8a8f99", w: "#1d1d1f" }));

/** Little cyclists riding along a path (list of points, left to right or right to left). */
export function Riders({ rides }: { rides: { pts: Pt[]; dur: number; delay: number }[] }) {
  const css = rides.map(({ pts }, i) => {
    const n = pts.length - 1;
    // fade in at the start (riding out from behind the palms) and out at the end
    const steps = pts.map(([x, y], k) => `${((k / n) * 100).toFixed(2)}% { left: ${x}%; top: ${y}%; opacity: ${k === 0 || k === n ? 0 : 1}; }`).join(" ");
    return `@keyframes prider-${i} { ${steps} }`;
  }).join("\n");
  return (
    <>
      <style>{css}</style>
      {rides.map((r, i) => (
        <span key={i} aria-hidden className="peluche-critter absolute"
          style={{ width: "2.4%", aspectRatio: "13 / 12", translate: "-50% -100%", animation: `prider-${i} ${r.dur}s linear infinite`, animationDelay: `${-r.delay}s` }}>
          <span className="peluche-pedal block size-full" style={{ backgroundImage: RIDER_IMG[i % RIDER_IMG.length], backgroundSize: "100% 100%", transform: r.pts[r.pts.length - 1]![0] < r.pts[0]![0] ? "scaleX(-1)" : undefined }} />
        </span>
      ))}
    </>
  );
}

// ---- traffic ----------------------------------------------------------------
// Vehicle sprites (side view, all drawn facing right) — flipped for lanes that drive left.
const VEHICLE_FILES = import.meta.glob("../assets/peluche/vehicles/*.png", { eager: true, import: "default" }) as Record<string, string>;
const VEHICLE_SIZE: Record<string, [number, number]> = {
  taxi: [136, 52], "car-red": [116, 48], "car-white": [97, 48], minivan: [128, 53], bus: [175, 61], sedan: [136, 47],
  "bus-double": [167, 75], van: [128, 65], "scooter-red": [72, 71], "scooter-blue": [72, 71], "scooter-delivery": [77, 71],
  "bike-green": [71, 68], "bike-yellow": [71, 68], rickshaw: [94, 71], motorcycle: [86, 71], "bike-pink": [72, 68],
};
export type VehicleKind = keyof typeof VEHICLE_SIZE;
const vehicleSrc = (k: string) => Object.entries(VEHICLE_FILES).find(([f]) => f.endsWith(`/${k}.png`))?.[1] ?? "";
export const CARS: VehicleKind[] = ["taxi", "car-red", "car-white", "minivan", "sedan", "van"];
export const TWO_WHEELERS: VehicleKind[] = ["scooter-red", "scooter-blue", "scooter-delivery", "bike-green", "bike-yellow", "motorcycle", "bike-pink"];

type Box = { x1: number; y1: number; x2: number; y2: number };
/** A lane: vehicles' wheels sit on `y` (% of the picture) and all drive the same way. */
export type Lane = { y: number; dir: "l" | "r"; kinds: VehicleKind[]; count: number; dur: number };

/** Traffic on a road. `erase` boxes (vehicles painted into the picture) are painted over with the
 * nearest clear road on the same row first; then sprite vehicles drive along each lane and vanish at the
 * road's left/right ends (e.g. behind food stalls). `scale` = a taxi's width in % of the picture. */
export function Traffic({ src, tex, road, erase = [], lanes, scale = 8, night = 0 }: { src: string; tex?: string; road: Box; erase?: Box[]; lanes: Lane[]; scale?: number; night?: number }) {
  const bg = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!erase.length) return;
    let live = true;
    const img = new Image();
    img.src = src;
    const shown = new Image();
    shown.src = tex ?? src;
    Promise.all([img.decode(), shown.decode()]).then(() => {
      if (!live) return;
      const IW = img.naturalWidth, IH = img.naturalHeight;
      const X = (p: number) => Math.round((p / 100) * IW), Y = (p: number) => Math.round((p / 100) * IH);
      const bx = X(road.x1), by = Y(road.y1), bw = X(road.x2) - bx, bh = Y(road.y2) - by;
      const c = document.createElement("canvas");
      c.width = bw; c.height = bh;
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(img, bx, by, bw, bh, 0, 0, bw, bh);
      const px = g.getImageData(0, 0, bw, bh).data; // original: decides what is road
      g.drawImage(shown, bx, by, bw, bh, 0, 0, bw, bh);
      const tx = g.getImageData(0, 0, bw, bh).data; // picture on screen: what gets copied
      const roadLike = (k: number) => {
        const r = px[k * 4]!, gg = px[k * 4 + 1]!, b = px[k * 4 + 2]!;
        return Math.max(r, gg, b) - Math.min(r, gg, b) < 30 && (r + gg + b) / 3 > 70;
      };
      const boxes = erase.map((b) => ({ x1: Math.max(0, X(b.x1) - bx), y1: Math.max(0, Y(b.y1) - by), x2: Math.min(bw - 1, X(b.x2) - bx), y2: Math.min(bh - 1, Y(b.y2) - by) }));
      const out = g.createImageData(bw, bh);
      out.data.set(tx);
      const P = 3;
      const hole = (x: number, y: number) => boxes.some((b) => x >= b.x1 - P && x <= b.x2 + P && y >= b.y1 - 1 && y <= b.y2 + 1);
      for (let y = 0; y < bh; y++)
        for (let x = 0; x < bw; x++) {
          if (!hole(x, y)) continue;
          const ok = (q: number, strict: boolean) => roadLike(q) && (!strict || (px[q * 4]! + px[q * 4 + 1]! + px[q * 4 + 2]!) / 3 < 175);
          let sx = -1;
          for (const strict of [true, false]) {
            for (let d = 1; d < bw && sx < 0; d++) {
              if (x - d >= 0 && !hole(x - d, y) && ok(y * bw + x - d, strict)) sx = x - d;
              else if (x + d < bw && !hole(x + d, y) && ok(y * bw + x + d, strict)) sx = x + d;
            }
            if (sx >= 0) break;
          }
          if (sx >= 0) out.data.set(tx.subarray((y * bw + sx) * 4, (y * bw + sx) * 4 + 4), (y * bw + x) * 4);
        }
      const cv = bg.current;
      if (cv) { cv.width = bw; cv.height = bh; cv.getContext("2d")!.putImageData(out, 0, 0); }
    }).catch(() => {});
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, tex]);
  const rw = road.x2 - road.x1, rh = road.y2 - road.y1;
  // deterministic "random" so the layout is the same every visit
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) % 1000) / 1000;
  const cars = lanes.flatMap((ln, li) =>
    Array.from({ length: ln.count }, (_, k) => {
      const kind = ln.kinds[Math.floor(rnd() * ln.kinds.length)]!;
      const [nw, nh] = VEHICLE_SIZE[kind]!;
      const wPic = (nw / 136) * scale; // width in % of the picture
      const hPic = wPic * (nh / nw) * 1.6; // pictures are 16:10, so % of height is 1.6× % of width
      const w = (wPic / rw) * 100, h = (hPic / rh) * 100;
      const dur = ln.dur * (0.85 + rnd() * 0.3);
      return { key: `${li}-${k}`, kind, w, h, top: ((ln.y - road.y1) / rh) * 100 - h, dir: ln.dir, dur, delay: ((k + rnd() * 0.5) / ln.count) * dur };
    }),
  );
  return (
    <div aria-hidden className="absolute" style={{ left: `${road.x1}%`, top: `${road.y1}%`, width: `${rw}%`, height: `${rh}%`, clipPath: "inset(-300% 0 -30% 0)" }}>
      {erase.length > 0 && <canvas ref={bg} className="pixelated absolute inset-0 size-full" />}
      {cars.map((c) => (
        <span key={c.key} className="peluche-car"
          style={{ top: `${c.top}%`, width: `${c.w}%`, height: `${c.h}%`,
            ["--from" as string]: c.dir === "r" ? `${-c.w}%` : "100%", ["--to" as string]: c.dir === "r" ? "100%" : `${-c.w}%`,
            animationName: "peluche-drive-v", animationDuration: `${c.dur}s`, animationDelay: `${-c.delay}s` }}>
          <span className="pixelated absolute inset-0" style={{ backgroundImage: `url(${vehicleSrc(c.kind)})`, backgroundSize: "100% 100%", transform: c.dir === "l" ? "scaleX(-1)" : undefined,
            filter: night > 0.3 ? `brightness(${1 - night * 0.3})` : undefined }} />
          {night > 0.5 && <span className="peluche-headlight" style={c.dir === "r" ? { right: "-35%" } : { left: "-35%", transform: "scaleX(-1)" }} />}
        </span>
      ))}
    </div>
  );
}

type Area = { x1: number; x2: number; y1: number; y2: number };
/** One picture's copy of the swing area with the painted swings filled in from the pixels right beside them. */
function SwingPatch({ src, area, swings, style }: { src: string; area: Area; swings: SwingSpec[]; style: React.CSSProperties }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    const img = new Image();
    img.src = src;
    img.decode().then(() => {
      if (!live || !cv.current) return;
      const IW = img.naturalWidth, IH = img.naturalHeight;
      const X = (p: number) => Math.round((p / 100) * IW), Y = (p: number) => Math.round((p / 100) * IH);
      const bx = X(area.x1), by = Y(area.y1), bw = X(area.x2) - bx, bh = Y(area.y2) - by;
      const c = cv.current;
      c.width = bw; c.height = bh;
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(img, bx, by, bw, bh, 0, 0, bw, bh);
      const d = g.getImageData(0, 0, bw, bh);
      // tight holes: a thin strip down each chain, and a small box around each seat
      const rects = swings.flatMap((s) => [
        { x1: s.chains[0] - 0.6, x2: s.chains[0] + 0.6, y1: s.pivot[1] + 0.6, y2: s.seatY },
        { x1: s.chains[1] - 0.6, x2: s.chains[1] + 0.6, y1: s.pivot[1] + 0.6, y2: s.seatY },
        { x1: s.chains[0] - 0.8, x2: s.chains[1] + 0.9, y1: s.seatY - 1.6, y2: s.seatY + 1.4 },
      ]).map((r) => ({ x1: X(r.x1) - bx, x2: X(r.x2) - bx, y1: Y(r.y1) - by, y2: Y(r.y2) - by }));
      const inHole = (x: number, y: number) => rects.some((r) => x >= r.x1 && x <= r.x2 && y >= r.y1 && y <= r.y2);
      const copy = new Uint8ClampedArray(d.data);
      for (let y = 0; y < bh; y++)
        for (let x = 0; x < bw; x++) {
          if (!inHole(x, y)) continue;
          // nearest clean pixel on the same row (grass / sand right beside the chain or seat)
          let sx = -1;
          for (let k = 1; k < bw && sx < 0; k++) {
            if (x - k >= 0 && !inHole(x - k, y)) sx = x - k;
            else if (x + k < bw && !inHole(x + k, y)) sx = x + k;
          }
          if (sx < 0) continue;
          const q = (y * bw + sx) * 4;
          d.data.set(copy.subarray(q, q + 4), (y * bw + x) * 4);
        }
      g.putImageData(d, 0, 0);
    }).catch(() => {});
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);
  return <canvas ref={cv} aria-hidden className="pixelated absolute transition-opacity duration-1000 ease-out" style={style} />;
}

// ---- swings ----------------------------------------------------------------
/** Shared clock so every swing (and the plushie riding it) is at the same point of its arc. */
export const SWING_PERIOD = 2.4;
export const swingDelay = () => `${-((performance.now() / 1000) % SWING_PERIOD)}s`;

export type SwingSpec = { pivot: [number, number]; chains: [number, number]; seatY: number; seat: string; seatDark: string };
/** Real swings: the swings painted into the picture are painted over (each row filled from just beside them),
 * then each swing is drawn as two chains and a seat hanging from the top bar and swings on its pivot.
 * `busy[i]` = a plushie is riding swing i (big arc); empty swings just sway. All in % of the picture. */
export function Swings({ src, nightSrc, night = 0, swings, busy }: { src: string; nightSrc?: string; night?: number; swings: SwingSpec[]; busy: boolean[] }) {
  const area = {
    x1: Math.min(...swings.map((s) => s.chains[0])) - 1.5, x2: Math.max(...swings.map((s) => s.chains[1])) + 1.5,
    y1: Math.min(...swings.map((s) => s.pivot[1])) + 0.6, y2: Math.max(...swings.map((s) => s.seatY)) + 1.6,
  };
  // The patch is cut from both pictures and faded like the scene's own day/night pictures, so it always
  // matches what is behind it (at dusk the scene is a blend of the two).
  const box = { left: `${area.x1}%`, top: `${area.y1}%`, width: `${area.x2 - area.x1}%`, height: `${area.y2 - area.y1}%` };
  const delay = swingDelay();
  return (
    <>
      <SwingPatch src={src} area={area} swings={swings} style={box} />
      {nightSrc && <SwingPatch src={nightSrc} area={area} swings={swings} style={{ ...box, opacity: night }} />}
      {swings.map((s, i) => {
        const len = s.seatY - s.pivot[1]; // % of picture height
        return (
          <span key={i} aria-hidden className={busy[i] ? "peluche-swingset" : "peluche-swingset peluche-swingset-idle"}
            style={{ left: `${s.chains[0]}%`, top: `${s.pivot[1]}%`, width: `${s.chains[1] - s.chains[0]}%`, height: `${len}%`, animationDelay: delay, animationDuration: `${SWING_PERIOD}s` }}>
            <i className="peluche-chain" style={{ left: 0 }} />
            <i className="peluche-chain" style={{ right: 0 }} />
            <b className="peluche-seat" style={{ background: s.seat, borderColor: s.seatDark }} />
          </span>
        );
      })}
    </>
  );
}
