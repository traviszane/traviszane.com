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

/** Real traffic made from the picture. Each vehicle is given as a box (in % of the picture): inside it, the
 * road (grey asphalt / white paint connected to the box edge) is cut away so only the vehicle moves, and the
 * box is repainted with road mirrored from just beside it (keeps the lane lines). Vehicles drive along their
 * lane inside `road` and vanish at its ends (e.g. behind food stalls). */
type Box = { x1: number; y1: number; x2: number; y2: number };
export function RoadTraffic({ src, tex, road, vehicles }: { src: string; tex?: string; road: Box; vehicles: { box: Box; dir: "l" | "r"; dur: number }[] }) {
  const bg = useRef<HTMLCanvasElement>(null);
  const [cars, setCars] = useState<{ url: string; x: number; y: number; w: number; h: number; dir: "l" | "r"; dur: number; delay: number }[]>([]);
  useEffect(() => {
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
      const px = g.getImageData(0, 0, bw, bh).data; // original: decides what is road / vehicle
      g.drawImage(shown, bx, by, bw, bh, 0, 0, bw, bh);
      const tx = g.getImageData(0, 0, bw, bh).data; // picture on screen: what gets copied
      const roadLike = (k: number) => {
        const r = px[k * 4]!, gg = px[k * 4 + 1]!, b = px[k * 4 + 2]!;
        return Math.max(r, gg, b) - Math.min(r, gg, b) < 30 && (r + gg + b) / 3 > 70;
      };
      const boxes = vehicles.map((v) => {
        const x1 = Math.max(0, X(v.box.x1) - bx), y1 = Math.max(0, Y(v.box.y1) - by);
        return { x1, y1, x2: Math.min(bw - 1, X(v.box.x2) - bx), y2: Math.min(bh - 1, Y(v.box.y2) - by) };
      });
      const out = g.createImageData(bw, bh);
      out.data.set(tx);
      const sprites: typeof cars = [];
      boxes.forEach((b, vi) => {
        const v = vehicles[vi]!;
        const w = b.x2 - b.x1 + 1, h = b.y2 - b.y1 + 1;
        // flood the road in from the box edge; whatever it can't reach is the vehicle
        const bgm = new Uint8Array(w * h);
        const st: number[] = [];
        const push = (x: number, y: number) => {
          const q = y * w + x;
          if (bgm[q] || !roadLike((b.y1 + y) * bw + b.x1 + x)) return;
          bgm[q] = 1; st.push(q);
        };
        for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
        for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
        while (st.length) {
          const q = st.pop()!, x = q % w, y = (q - x) / w;
          if (x > 0) push(x - 1, y); if (x < w - 1) push(x + 1, y); if (y > 0) push(x, y - 1); if (y < h - 1) push(x, y + 1);
        }
        const sc = document.createElement("canvas");
        sc.width = w; sc.height = h;
        const sg = sc.getContext("2d")!;
        const sd = sg.createImageData(w, h);
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            if (bgm[y * w + x]) continue;
            const k = (b.y1 + y) * bw + b.x1 + x;
            sd.data.set(tx.subarray(k * 4, k * 4 + 4), (y * w + x) * 4);
          }
        sg.putImageData(sd, 0, 0);
        const wp = (w / bw) * 100, at = (b.x1 / bw) * 100;
        const from = v.dir === "r" ? -wp : 100, to = v.dir === "r" ? 100 : -wp;
        sprites.push({ url: sc.toDataURL(), x: at, y: (b.y1 / bh) * 100, w: wp, h: (h / bh) * 100, dir: v.dir, dur: v.dur,
          delay: Math.min(1, Math.max(0, (at - from) / (to - from))) * v.dur });
      });
      // repaint every box (plus a small margin for antialiased edges/shadows) with the nearest clear road
      // on the same row; road rows are uniform (asphalt, or a lane line), so this reads as empty road
      const P = 3;
      const hole = (x: number, y: number) => boxes.some((b) => x >= b.x1 - P && x <= b.x2 + P && y >= b.y1 - 1 && y <= b.y2 + 1);
      for (let y = 0; y < bh; y++)
        for (let x = 0; x < bw; x++) {
          if (!hole(x, y)) continue;
          // prefer plain asphalt (not bright lane paint / kerb) so no pale streaks appear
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
      setCars(sprites);
    }).catch(() => {});
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, tex]);
  return (
    <div aria-hidden className="absolute overflow-hidden" style={{ left: `${road.x1}%`, top: `${road.y1}%`, width: `${road.x2 - road.x1}%`, height: `${road.y2 - road.y1}%` }}>
      <canvas ref={bg} className="pixelated absolute inset-0 size-full" />
      {cars.map((c, k) => (
        <span key={k} className="peluche-car pixelated"
          style={{ top: `${c.y}%`, width: `${c.w}%`, height: `${c.h}%`, backgroundImage: `url(${c.url})`, backgroundSize: "100% 100%",
            ["--from" as string]: c.dir === "r" ? `${-c.w}%` : "100%", ["--to" as string]: c.dir === "r" ? "100%" : `${-c.w}%`,
            animationName: "peluche-drive-v", animationDuration: `${c.dur}s`, animationDelay: `${-c.delay}s` }} />
      ))}
    </div>
  );
}
