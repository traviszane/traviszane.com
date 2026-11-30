// Reads a scene picture to tell what's under a dropped plushie: ground, water, a tree/mountain, or sky.
// Works on a small copy of the image (W×H) so it's cheap; coordinates are in % of the picture.
import type { Scene } from "./peluche-scenes";

export type Terrain = "ground" | "water" | "tree" | "sky";
export type TerrainMap = { w: number; h: number; px: Uint8ClampedArray };

const W = 240;
const H = 150; // scene pictures are 16:10

export function loadTerrain(src: string): Promise<TerrainMap> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const g = c.getContext("2d", { willReadFrequently: true });
      if (!g) return reject(new Error("no canvas"));
      g.drawImage(img, 0, 0, W, H);
      resolve({ w: W, h: H, px: g.getImageData(0, 0, W, H).data });
    };
    img.onerror = reject;
    img.src = src;
  });
}

/** Average colour and texture (luminance spread) in a small square around a point. */
function sample(m: TerrainMap, cx: number, cy: number, rad = 2) {
  let r = 0, g = 0, b = 0, n = 0, l2 = 0;
  for (let y = cy - rad; y <= cy + rad; y++) {
    for (let x = cx - rad; x <= cx + rad; x++) {
      if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue;
      const i = (y * m.w + x) * 4;
      const R = m.px[i]!, G = m.px[i + 1]!, B = m.px[i + 2]!;
      r += R; g += G; b += B; n++;
      const l = 0.3 * R + 0.59 * G + 0.11 * B;
      l2 += l * l;
    }
  }
  r /= n; g /= n; b /= n;
  const lum = 0.3 * r + 0.59 * g + 0.11 * b;
  const tex = Math.sqrt(Math.max(0, l2 / n - lum * lum));
  return { r, g, b, lum, tex };
}

const isWater = (r: number, g: number, b: number) =>
  (b > 130 && b > r + 60 && b >= g - 10) || (b > 110 && g > r + 40 && b > r + 50);

/** What's at (x%, y%) of the picture. */
export function terrainAt(scene: Scene, m: TerrainMap, xPct: number, yPct: number): Terrain {
  const cx = Math.round((xPct / 100) * (m.w - 1));
  const cy = Math.round((yPct / 100) * (m.h - 1));
  const { r, g, b, lum, tex } = sample(m, cx, cy);
  const t = scene.terrain;
  if (t?.sky && yPct < t.sky) {
    const bright = lum > 175 && Math.max(r, g, b) - Math.min(r, g, b) < 70; // cloud / mist
    const blue = b > 150 && b > r + 30 && lum > 120; // daytime sky
    const night = lum < 70 && b >= r - 5 && b >= g - 25; // night sky (Sweden)
    const haze = lum > 150 && tex < 12; // pale, flat: distant haze
    if (bright || blue || night || haze) return "sky";
  }
  if (t?.waterByColor !== false && yPct >= (t?.waterBelow ?? 0) && isWater(r, g, b)) return "water";
  if (t?.trees?.some((q) => xPct >= q.x1 && xPct <= q.x2 && yPct >= q.y1 && yPct <= q.y2)) {
    const ok = (k: "green" | "blossom" | "autumn" | "pine") => !t.leaves || t.leaves.includes(k);
    const green = g >= r - 6 && g >= b - 12 && lum < (t.leafMax ?? 150) && tex > (t.leafTex ?? 14);
    const blossom = (r > g + 25 && b > g) || (b > g + 15 && r > g + 5); // cherry / jacaranda
    const autumn = r > g + 35 && b < g && r > 120; // maple
    const pine = lum < 110 && g >= r && tex > 18; // snowy pines
    if ((ok("green") && green) || (ok("blossom") && blossom) || (ok("autumn") && autumn) || (ok("pine") && pine)) return "tree";
  }
  return "ground";
}

/** First non-sky point straight below (for plushies dropped into the sky). */
export function landBelow(scene: Scene, m: TerrainMap, xPct: number, yPct: number): number {
  for (let y = yPct; y < 99; y += 1) if (terrainAt(scene, m, xPct, y) !== "sky") return y + 2;
  return 99;
}
