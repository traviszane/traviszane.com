// Motion for the newer places, described as data in Scene.fx (peluche-scenes.ts):
// the picture's own pixels ripple / flow / sway (WebGL), steam puffs rise, traffic drives by.
import type { CSSProperties } from "react";
import type { FxLayer, Rect, Scene } from "@/lib/peluche-scenes";
import { PixelMotion, type MotionLayer } from "./peluche-gl";
import { ImageSpace, isBlueWater, isFoam, isMist, isNightWater, isOcean, isTealWater, type RGB } from "./peluche-fx";
import { Birds, Traffic, CARS, TWO_WHEELERS, type VehicleKind } from "./peluche-critters";

const lum = (r: number, g: number, b: number) => 0.3 * r + 0.59 * g + 0.11 * b;
const TESTS: Record<FxLayer["test"], RGB> = {
  blue: isBlueWater,
  teal: isTealWater,
  // green-teal river water
  river: (r, g, b) => g > 100 && g > r + 40 && b > r + 30,
  ocean: isOcean,
  foam: isFoam,
  mist: isMist,
  nightwater: isNightWater,
  // waterfalls and white water
  white: (r, g, b) => r > 195 && g > 205 && b > 205 && Math.max(r, g, b) - Math.min(r, g, b) < 50,
  // leafy greens (not the paler lawns)
  leaves: (r, g, b) => g > r + 20 && g > b + 30 && lum(r, g, b) < 150,
  // dark palm fronds
  palms: (r, g, b) => g > r + 25 && g > b + 35 && lum(r, g, b) < 125,
};
const KINDS: Record<string, VehicleKind[]> = {
  cars: CARS as VehicleKind[],
  mixed: [...CARS, "bus"] as VehicleKind[],
  bikes: ["bike-green", "bike-yellow", "bike-pink"],
  motos: TWO_WHEELERS as VehicleKind[],
};
const at = (x: number, y: number, extra: CSSProperties = {}): CSSProperties => ({ left: `${x}%`, top: `${y}%`, ...extra });

/** A strip of the picture itself, drawn back over vehicles passing behind it (poles, awnings). */
function Front({ tex, b }: { tex: string; b: Rect }) {
  return <img src={tex} alt="" aria-hidden draggable={false} className="pixelated absolute inset-0 h-full w-full max-w-none"
    style={{ clipPath: `inset(${b.y1}% ${100 - b.x2}% ${100 - b.y2}% ${b.x1}%)` }} />;
}

export function SceneFx({ scene, tex, night }: { scene: Scene; tex: string; night: number }) {
  const fx = scene.fx!;
  const layers: MotionLayer[] = (fx.layers ?? []).map((l) => ({
    rects: l.rects, test: TESTS[l.test], kind: l.kind, dir: l.dir, amount: l.amount ?? 0.3, speed: l.speed ?? 0.15,
    ...(l.freq ? { freq: l.freq } : {}), ...(l.grow ? { grow: l.grow } : {}), ...(l.erode ? { erode: l.erode } : {}),
  }));
  return (
    <ImageSpace>
      {layers.length > 0 && <PixelMotion src={scene.image} tex={tex} layers={layers} />}
      {fx.traffic && (
        <Traffic src={scene.image} tex={tex} night={night} road={fx.traffic.road} erase={fx.traffic.erase}
          lanes={fx.traffic.lanes.map((l) => ({ y: l.y, dir: l.dir, kinds: KINDS[l.kinds]!, count: l.count, dur: l.dur }))} />
      )}
      {fx.traffic?.front?.map((b, k) => <Front key={"cf" + k} tex={tex} b={b} />)}
      {fx.steam?.map(([x, y], k) => (
        <span key={"st" + k} className="peluche-p peluche-steam" style={at(x, y, { animationDelay: `${-k * 1.3}s`, animationDuration: `${5 + (k % 3)}s` })} />
      ))}
      {fx.train && (
        <>
          <img src={fx.train.src} alt="" aria-hidden draggable={false} className="peluche-train pixelated absolute max-w-none"
            style={{ top: `${fx.train.y - fx.train.h}%`, height: `${fx.train.h}%`, animationDuration: `${fx.train.every}s`, filter: night > 0.5 ? "brightness(0.75) saturate(0.9)" : undefined }} />
          {fx.train.front?.map((b, k) => <Front key={"tf" + k} tex={tex} b={b} />)}
          {fx.train.lights?.map(([x, y], k) => (
            <span key={"tl" + k} className="peluche-crossing-light absolute" style={at(x, y, { animationDuration: `${fx.train!.every}s` })}><i style={{ animationDelay: k % 2 ? "0.45s" : "0s" }} /></span>
          ))}
        </>
      )}
      {fx.critters?.map((c, k) => (
        <div key={"cr" + k} className={`absolute ${c.walk ? "peluche-patrol" : ""}`}
          style={{ left: `${c.x}%`, top: `${c.y - c.h}%`, height: `${c.h}%`, ["--x0" as string]: `${c.x}%`, ["--x1" as string]: `${c.x + (c.walk ?? 0)}%`, animationDuration: `${c.dur ?? 16}s`, animationDelay: `${-(c.delay ?? 0)}s`, translate: "-50% 0", filter: night > 0.5 ? "brightness(0.7) saturate(0.85)" : undefined }}>
          <div className={`h-full ${c.walk ? "peluche-patrol-face" : ""}`} style={{ animationDuration: `${c.dur ?? 16}s`, animationDelay: `${-(c.delay ?? 0)}s`, scale: c.flip ? "-1 1" : undefined }}>
            <img src={c.src} alt="" aria-hidden draggable={false} className={`pixelated h-full w-auto max-w-none ${c.walk ? "peluche-step" : c.sip ? "peluche-critter-sip" : "peluche-bob"}`}
              style={{ animationDelay: `${-k * 0.37}s` }} />
          </div>
        </div>
      ))}
      {fx.birds && fx.birds.length > 2 && (
        // birds go to sleep at night
        <div className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: 1 - night }}>
          <Birds routes={[0, 1, 2].map((k) => ({ perches: fx.birds!.filter((_, j) => (j + k) % 3 !== 0), hop: 5.5 + k, delay: k * 2 }))} />
        </div>
      )}
    </ImageSpace>
  );
}
