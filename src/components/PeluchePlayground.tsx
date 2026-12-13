import type { CSSProperties } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { Clock, Globe, Lock, MessageSquare, MessageSquareOff, Moon, Music, Sun, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { plushies, loveLines, reactionLines, danceLines, type PlushId } from "@/lib/peluche";
import { scenes, zoneAt, isFavorite, flagOf, type Scene } from "@/lib/peluche-scenes";
import { placeLines } from "@/lib/peluche-place-lines";
import { PELUCHE_ES } from "@/lib/peluche-es";
import { loadTerrain, terrainAt, landBelow, type TerrainMap } from "@/lib/peluche-terrain";
import { askPlushies, translatePlushLines, unlockPlushies } from "@/lib/peluche.functions";
import wonho from "@/assets/peluche/wonho-billboard.png";
import { PixelMotion } from "./peluche-gl";
import { GoldenHour } from "./peluche-night";
import { useSceneLight, clockText, lightNow, type TimeMode } from "@/lib/peluche-time";
import { StageSelect } from "./peluche-stage-select";
import { SceneFx } from "./peluche-scene-fx";
import { RoadTripCar, RoadTripScroll, seatOf, CAR_SCALE } from "./peluche-roadtrip";
import { HouseMusic, bpmOf, danceOf } from "@/lib/peluche-music";
import { Birds, Bunnies, Riders, Swings, Traffic, CARS, TWO_WHEELERS, swingDelay } from "./peluche-critters";
import { Billboards, CleanPatch, ImageSpace, MaskedMotion, isBlueWater, isAurora, isFoam, isMist, isNightWater, isOcean, isTealWater } from "./peluche-fx";

type Mode = "idle" | "drag" | "slide" | "tunnel" | "water" | "tub" | "swing" | "rest" | "perch" | "fall";
type P = { x: number; y: number; flip: boolean; mode: Mode; wetUntil: number; splash: number; hearts: number; k?: number };
// what a plushie's bubble shows right now; `hold` is how long it stays before anything automatic can replace it
type Shown = { text: string; at: number; hold: number; temp: boolean };
// a line waiting for its turn: `turn` lines (arriving at a place, chat replies, the party) take turns quickly;
// the rest wait until the current line has been up for its full hold
type Pending = { text: string; turn: boolean; temp: boolean; first?: boolean };
// how a line comes in: "now" = something you did to them (tap, drag, splash), shown right away;
// "hover" = only if their current line has had its time; "turn" / "auto" = queued as above
type Speak = "now" | "hover" | "turn" | "auto";
type Log = { id: PlushId; text: string; at: number; muted: boolean };
// every line stays up somewhere between these (picked at random per line), so each plushie keeps its own rhythm
const HOLD_MIN = 20000;
const HOLD_MAX = 60000;
const PASS_KEY = "peluche-pass";

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)]!;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const nearest = (path: [number, number][], x: number, y: number) => path.reduce((b, [px, py], k) => (Math.hypot(px - x, py - y) < Math.hypot(path[b]![0] - x, path[b]![1] - y) ? k : b), 0);
const FLOATIE = ["#ff5fa2", "#ffd23f", "#3fd0ff", "#7be36b", "#ff8a3d", "#b58cff", "#ff5f5f", "#4fe0c0"];

function homes(s: Scene): P[] {
  const { x1, x2, y1, y2 } = s.walk;
  if (s.car) { const c = s.car; let k = 0; return plushies.map((p) => { const front = p.id === "penguin" || p.id === "tiger-piggy"; const { x, y } = seatOf(c, p.id, front ? 0 : k++); return { x, y, flip: false, mode: "tub" as Mode, wetUntil: 0, splash: 0, hearts: 0 }; }); }
  if (s.soakSpots) return plushies.map((_, i) => {
    const sp = s.soakSpots![i % s.soakSpots!.length]!;
    return { x: sp.x, y: sp.y, flip: i % 2 === 1, mode: "tub" as Mode, wetUntil: 0, splash: 0, hearts: 0 };
  });
  return plushies.map((_, i) => ({
    x: x1 + ((i + 0.5) / plushies.length) * (x2 - x1),
    y: i % 2 ? y1 + (y2 - y1) * 0.75 : y1 + (y2 - y1) * 0.25,
    flip: i % 2 === 1, mode: "idle", wetUntil: 0, splash: 0, hearts: 0,
  }));
}

// Effect areas, in % of the picture (not the stage).
const YACHT_SEA = [
  { x1: 0, y1: 4, x2: 13, y2: 100 },
  { x1: 87, y1: 4, x2: 100, y2: 100 },
  { x1: 0, y1: 4, x2: 100, y2: 9 },
  { x1: 0, y1: 70, x2: 100, y2: 100 },
];
const SHIBUYA_BILLBOARDS = [
  { x1: 12.6, y1: 10, x2: 20.3, y2: 27.2 }, // ramen
  { x1: 22.1, y1: 0, x2: 26.4, y2: 14 }, // green tower sign
  { x1: 31.7, y1: 3, x2: 36.3, y2: 14.5 }, // pink/white screen
  { x1: 50.6, y1: 4.4, x2: 62.6, y2: 12.6 }, // middle screen
  { x1: 79, y1: 5.5, x2: 88.3, y2: 13 }, // cat
  { x1: 80.4, y1: 16.5, x2: 86.6, y2: 26.2 }, // mountain
  { x1: 90.8, y1: 0.5, x2: 99.8, y2: 23.5 }, // girl
  { x1: 94.7, y1: 35.5, x2: 99.8, y2: 47 }, // cyan panel
  { x1: 23.9, y1: 27.6, x2: 27.4, y2: 36 }, // yellow sign
];
const SEOUL_BILLBOARDS = [
  { x1: 4, y1: 10, x2: 12.3, y2: 26 }, // left, top
  { x1: 4, y1: 33, x2: 12.3, y2: 44.5 }, // left, lower
  { x1: 34.1, y1: 3.6, x2: 60.4, y2: 29.8 }, // Wonho
  { x1: 81, y1: 8, x2: 90, y2: 25.4 }, // right, top
  { x1: 81, y1: 28, x2: 90, y2: 40 }, // right, lower
  { x1: 14.4, y1: 7, x2: 15.6, y2: 29 }, // neon signs
  { x1: 26, y1: 7, x2: 27.2, y2: 30 },
  { x1: 63, y1: 7, x2: 64.4, y2: 34 },
  { x1: 77.4, y1: 18, x2: 79, y2: 40 },
];
// San Francisco park path: centre of each lane (feet position, % of the picture), traced from the image.
const SF_LANE_NEAR: [number, number][] = [[10, 64.8], [15, 63.6], [20, 62.4], [25, 61.4], [30, 60.7], [35, 60.2], [40, 60], [45, 60], [50, 60.3], [55, 60.8], [60, 61.5], [65, 62.3], [70, 63.3], [75, 64.3], [80, 65.3], [85, 66.6], [90, 68.2], [95, 69.3], [100, 70.2], [104, 70.8]];
const SF_LANE_FAR: [number, number][] = [[10, 63], [15, 61.9], [20, 60.5], [25, 59.7], [30, 59], [35, 58.5], [40, 58.3], [45, 58.3], [50, 58.6], [55, 59], [60, 59.6], [65, 60.3], [70, 61.3], [75, 62.3], [80, 63.3], [85, 64.6], [90, 66], [95, 67.1], [100, 68.2], [104, 68.8]];
// Traffic: boxes around the vehicles painted into the picture (% of the picture); Traffic paints road over
// them, then drives sprite vehicles along lanes.
const v = (x1: number, y1: number, x2: number, y2: number, _dir?: string, _dur?: number) => ({ x1, y1, x2, y2 });
const SHANGHAI_TRAFFIC = [
  v(39, 52.4, 45.6, 56.5, "l", 11), // red car
  v(47.2, 52.5, 54.3, 57.5, "l", 10), // yellow taxi
  v(56, 52.1, 62.1, 56.1, "l", 12), // white car
  v(61, 54.5, 69.1, 60.4, "r", 10), // yellow taxi
  v(33.1, 56.5, 37.7, 63.6, "r", 8), // scooter
  v(43.9, 55.5, 48.2, 62.1, "r", 9), // white scooter
  v(51.9, 56.8, 56, 63.6, "r", 8.5), // red scooter
  v(57.7, 57.2, 62.6, 65.2, "r", 12), // delivery bike
  v(68.8, 56.1, 73.5, 63.6, "r", 13), // cyclist
];
const BEIJING_TRAFFIC = [
  v(35.2, 42.3, 43.6, 51.2, "r", 14), // rickshaw
  v(44.9, 43.8, 50.6, 49.4, "l", 9), // blue scooter
  v(51.7, 43, 59.8, 48.2, "l", 10), // taxi
  v(57.3, 47.3, 62.6, 52.5, "l", 9), // red scooter
  v(62.9, 44.3, 68.3, 50.7, "r", 10), // scooter with rider
  v(69.8, 42, 76.4, 50.9, "l", 15), // rickshaw
];
// Parque México: perches on the jacaranda canopies (found from the purple blossoms in the picture),
// and the loop of trees each bird hops between.
const J: Record<string, [number, number]> = {
  tl: [11, 12], t1: [21, 8], t2: [37, 6], t3: [61, 6], t4: [71, 6], t5: [81, 10], tr: [91, 8],
  r1: [92, 36], br: [92, 92], bl: [17, 92], l1: [9, 28], l2: [6, 20], l3: [6, 52], l4: [13, 64], l5: [6, 80],
};
const CDMX_BIRDS = [
  { perches: [J.tl!, J.t1!, J.t2!, J.l1!], hop: 6, delay: 0 },
  { perches: [J.t3!, J.t4!, J.t5!, J.tr!], hop: 5.5, delay: 2 },
  { perches: [J.r1!, J.tr!, J.t4!], hop: 6.5, delay: 4 },
  { perches: [J.l3!, J.l4!, J.l5!, J.bl!], hop: 6, delay: 1 },
  { perches: [J.br!, J.r1!, J.t3!, J.t2!], hop: 7, delay: 3 },
  { perches: [J.l1!, J.l2!, J.l4!, J.t1!], hop: 5, delay: 5 },
  { perches: [J.bl!, J.l5!, J.br!], hop: 7.5, delay: 2.5 },
];
// Scenes that don't follow the clock (indoors).
const NO_DAYLIGHT = new Set(["juarez"]);
// each plushie's signature move: 1 bounce · 2 sway · 3 groove · 4 shuffle
const DANCE_MOVE: Partial<Record<PlushId, number>> = { miffy: 1, "crab-piggy": 1, "big-penpen": 2, seal: 2, capybara: 3, "tiger-piggy": 3, capychu: 4, penguin: 4 };
const NEXT_TIME: Record<TimeMode, TimeMode> = { auto: "local", local: "day", day: "night", night: "auto" };
const SHIBUYA_SCREEN = { x: 810, y: 44, w: 192, h: 84 };

function WaterFx({ scene, tex, night, altNight = night, swingsBusy = [] }: { scene: (typeof scenes)[number]; tex: string; night: number; altNight?: number; swingsBusy?: boolean[] }) {
  const zs = scene.zones.filter((z) => z.kind === "water" || z.kind === "tub");
  const at = (x: number, y: number, extra: CSSProperties = {}): CSSProperties => ({ left: `${x}%`, top: `${y}%`, ...extra });
  const d = (k: number, step = 0.7) => ({ animationDelay: `${-k * step}s` });
  // Parque México: the basin water ripples and the spout splashes. Placed in picture
  // coordinates (ImageSpace) so it stays on the fountain at any window size.
  if (scene.id === "cdmx") return (
    <ImageSpace>
      <MaskedMotion src={scene.image} tex={tex} rects={[{ x1: 56, y1: 56, x2: 96, y2: 96 }]} test={isBlueWater} glints={10}
        wave={{ f: "0.03 0.06", f2: "0.04 0.08", scale: 5, dur: 4 }} />
      {[0, 1, 2, 3].map((k) => <span key={"f" + k} className="peluche-fall-drop" style={at(74.6 + k * 0.5, 60, d(k, 0.25))} />)}
      {[0, 1, 2].map((k) => <span key={"r" + k} className="peluche-ring" style={at(75.6, 69.5, d(k, 0.8))} />)}
      <Birds routes={CDMX_BIRDS} />
    </ImageSpace>
  );
  if (scene.id === "onsen") return (<>{zs.flatMap((z, i) => Array.from({ length: i === 0 ? 8 : 3 }, (_, k) => {
    const r = z.rect;
    return <span key={`${i}-${k}`} className="peluche-bubble" style={at(r.x1 + (r.x2 - r.x1) * (0.2 + ((k * 0.37) % 0.6)), r.y1 + (r.y2 - r.y1) * (0.35 + ((k * 0.23) % 0.45)), d(k + i, 0.45))} />;
  }))}</>);
  // Kyoto: only the blue river sparkles.
  if (scene.id === "kyoto") return (
    <ImageSpace>
      <MaskedMotion src={scene.image} tex={tex} rects={[{ x1: 0, y1: 58, x2: 62, y2: 100 }]} test={isBlueWater} glints={16}
        wave={{ f: "0.03 0.09", f2: "0.04 0.11", scale: 2.5, dur: 8 }} />
    </ImageSpace>
  );
  // Davis: three little bunnies hop around on the grass.
  if (scene.id === "playground") return (
    <ImageSpace>
      <Swings src={scene.image} nightSrc={scene.alt?.night} night={altNight} busy={swingsBusy} swings={[
        { pivot: [13.18, 59.8], chains: [11.46, 14.9], seatY: 74.9, seat: "#d8423a", seatDark: "#7a1f1a" },
        { pivot: [20.78, 59.8], chains: [19.06, 22.5], seatY: 74.9, seat: "#2f6fd6", seatDark: "#1d3f78" },
      ]} />
      <Bunnies paths={[
        { pts: [[30, 60], [44, 64], [54, 57], [40, 54]], dur: 15 },
        { pts: [[24, 82], [40, 86], [52, 80], [36, 76]], dur: 18 },
        { pts: [[62, 72], [77, 74], [80, 83], [65, 85]], dur: 16 },
      ]} />
    </ImageSpace>
  );
  // Shanghai: the river ripples (WebGL), the painted vehicles drive along the road,
  // and the dumpling baskets steam.
  if (scene.id === "shanghai") return (
    <ImageSpace>
      <PixelMotion src={scene.image} tex={tex} layers={[
        { rects: [{ x1: 16, y1: 40, x2: 90, y2: 46.5 }], test: isBlueWater, kind: "sparkle", amount: 0.12, speed: 0.15, freq: 80 },
      ]} />
      {/* the asphalt between the stalls: vehicles found there are cut out and drive along it */}
      <Traffic src={scene.image} tex={tex} night={night} road={{ x1: 18.5, y1: 51.6, x2: 83, y2: 65.5 }} erase={SHANGHAI_TRAFFIC} lanes={[
        { y: 56.6, dir: "l", kinds: [...CARS, "bus"], count: 3, dur: 11 },
        { y: 60.6, dir: "r", kinds: CARS, count: 3, dur: 10 },
        { y: 64.2, dir: "r", kinds: TWO_WHEELERS, count: 3, dur: 13 },
      ]} />
      {[[6, 64], [10, 66], [15, 63], [92, 69], [96, 71]].map(([x, y], k) => (
        <span key={"st" + k} className="peluche-p peluche-steam" style={at(x!, y!, { animationDelay: `${-k * 1.3}s`, animationDuration: `${5 + (k % 3)}s` })} />
      ))}
    </ImageSpace>
  );
  // Beijing: the painted traffic drives along the avenue, willows sway, baozi steam.
  if (scene.id === "beijing") return (
    <ImageSpace>
      <PixelMotion src={scene.image} tex={tex} layers={[
        // only the bright yellow-green willow leaves (the hills by the Great Wall are darker and stay still)
        { rects: [{ x1: 0, y1: 0, x2: 23, y2: 42 }, { x1: 80, y1: 8, x2: 100, y2: 42 }], test: (r, g, b) => g > 140 && g > r + 12 && g > b + 55, erode: 1, kind: "sway", amount: 0.35, speed: 0.12, freq: 30 },
      ]} />
      <Traffic src={scene.image} tex={tex} night={night} road={{ x1: 29, y1: 41.5, x2: 76.5, y2: 53 }} erase={BEIJING_TRAFFIC} lanes={[
        { y: 48.4, dir: "l", kinds: [...CARS, "bus"], count: 2, dur: 9 },
        { y: 52.2, dir: "r", kinds: [...TWO_WHEELERS, "rickshaw", "rickshaw"], count: 3, dur: 12 },
      ]} />
      {[[3, 60], [6, 63], [94, 57], [97, 60]].map(([x, y], k) => (
        <span key={"st" + k} className="peluche-p peluche-steam" style={at(x!, y!, { animationDelay: `${-k * 1.3}s`, animationDuration: `${5 + (k % 3)}s` })} />
      ))}
    </ImageSpace>
  );
  // San Francisco: the bay sparkles, palms sway and bikes ride along the park path.
  if (scene.id === "sf") return (
    <ImageSpace>
      <PixelMotion src={scene.image} tex={tex} layers={[
        { rects: [{ x1: 10, y1: 16, x2: 100, y2: 27 }], test: isBlueWater, kind: "sparkle", amount: 0.1, speed: 0.15, freq: 80 },
        // palm fronds only: darker, deeper green than the sunny lawn around them
        { rects: [{ x1: 0, y1: 52, x2: 26, y2: 100 }, { x1: 84, y1: 34, x2: 100, y2: 100 }], test: (r, g, b) => g > r + 25 && g > b + 35 && 0.3 * r + 0.59 * g + 0.11 * b < 125, erode: 1, kind: "sway", amount: 0.3, speed: 0.15, freq: 28 },
      ]} />
      <Riders rides={[
        { pts: SF_LANE_NEAR, dur: 13, delay: 0 },
        { pts: [...SF_LANE_FAR].reverse(), dur: 16, delay: 5 },
        { pts: SF_LANE_NEAR, dur: 14, delay: 9 },
      ]} />
    </ImageSpace>
  );
  // Huangshan: the picture's own stream pixels flow gently downhill and its mist drifts (WebGL).
  if (scene.id === "china") return (
    <ImageSpace>
      <PixelMotion src={scene.image} tex={tex} layers={[
        { rects: [{ x1: 0, y1: 0, x2: 100, y2: 58 }], test: isMist, grow: 2, kind: "flow", dir: [1, 0.05], amount: 3, speed: 0.04 },
        { rects: [{ x1: 0, y1: 44, x2: 58, y2: 100 }], test: isTealWater, kind: "flow", dir: [-0.45, 1], amount: 1.2, speed: 0.1 },
      ]} />
    </ImageSpace>
  );
  // Rio: the painted surf washes up to where the white foam ends and slides back; the sea swells (WebGL).
  if (scene.id === "rio") return (
    <ImageSpace>
      <PixelMotion src={scene.image} tex={tex} layers={[
        { rects: [{ x1: 0, y1: 74, x2: 100, y2: 100 }], test: isTealWater, kind: "ripple", amount: 0.25, speed: 0.15, freq: 60 },
        { rects: [{ x1: 0, y1: 60, x2: 100, y2: 80 }], test: isFoam, grow: 1, kind: "surf", amount: 3, speed: 0.16, freq: 5 },
      ]} />
    </ImageSpace>
  );
  // Bahamas: gentle ocean around the yacht, a few glints and fish.
  if (scene.id === "yacht") return (
    <>
      <ImageSpace>
        <MaskedMotion src={scene.image} tex={tex} rects={YACHT_SEA} test={isOcean} glints={10}
          wave={{ f: "0.012 0.035", f2: "0.016 0.045", scale: 4, dur: 11 }} />
      </ImageSpace>
      {[0, 1, 2].map((k) => <span key={"fish" + k} className="peluche-fish opacity-60" style={at(-6, 80 + ((k * 6) % 16), { animationDelay: `${-k * 5}s`, animationDuration: `${18 + k * 3}s` })} data-c={k % 2} />)}
    </>
  );
  // Sweden: the aurora's own pixels sway and fold like curtains; the open water sparkles (WebGL).
  if (scene.id === "sweden") return (
    <ImageSpace>
      <PixelMotion key={night > 0.5 ? "n" : "d"} src={scene.image} tex={tex} layers={[
        // the aurora only moves at night (the daytime picture has a plain sky there)
        ...(night > 0.5 ? [{ rects: [{ x1: 0, y1: 0, x2: 100, y2: 28 }], test: isAurora, grow: 3, kind: "sway" as const, amount: 1.1, speed: 0.06, freq: 14 }] : []),
        { rects: [{ x1: 48, y1: 48, x2: 100, y2: 100 }], test: isNightWater, kind: "sparkle", amount: 0.15, speed: 0.12, freq: 70 },
      ]} />
    </ImageSpace>
  );
  // Seoul: Wonho on the middle billboard, cap to belt, with a blurred copy filling the sides.
  if (scene.id === "seoul") return (
    <ImageSpace>
      <div className="absolute overflow-hidden bg-black" style={{ left: "34.1%", top: "3.6%", width: "26.3%", height: "26.2%" }}>
        <img src={wonho} alt="" className="pixelated absolute inset-0 size-full scale-125 object-cover opacity-50 blur-[3px]" draggable={false} />
        <img src={wonho} alt="" className="pixelated absolute top-0 left-1/2 h-[139%] w-auto max-w-none -translate-x-1/2" draggable={false} />
      </div>
      <div className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: 0.25 + 0.75 * night }}><Billboards src={scene.image} rects={SEOUL_BILLBOARDS} signs={4} /></div>
    </ImageSpace>
  );
  // Shibuya: billboards glow like neon; the middle screen is redrawn without window panes.
  if (scene.id === "shibuya") return (
    <ImageSpace>
      <CleanPatch src={tex} px={SHIBUYA_SCREEN} />
      <div className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: 0.25 + 0.75 * night }}><Billboards src={scene.image} rects={SHIBUYA_BILLBOARDS} /></div>
    </ImageSpace>
  );
  if (scene.fx) return <SceneFx scene={scene} tex={tex} night={night} />;
  const blue = scene.id === "yacht";
  return (<>
    {zs.flatMap((z, i) => Array.from({ length: blue ? 14 : 8 }, (_, k) => {
      const r = z.rect, w = r.x2 - r.x1, h = r.y2 - r.y1;
      return <span key={`${i}-${k}`} className={blue ? "peluche-wave peluche-wave-blue" : "peluche-wave"} style={at(r.x1 + w * (0.15 + ((k * 0.37) % 0.7)), r.y1 + h * (0.25 + ((k * 0.29) % 0.6)), d(k))} />;
    }))}
    {blue && [0, 1, 2, 3, 4].map((k) => <span key={"fish" + k} className="peluche-fish" style={at(-6, 76 + ((k * 5) % 20), { animationDelay: `${-k * 3.3}s`, animationDuration: `${12 + k * 2}s` })} data-c={k % 2} />)}
  </>);
}

const UI_ES: Record<string, string> = {
  about: "acerca de",
  "Welcome to Peluche Park! I made this as a love letter to the person who means the world to me, the little family we've built together, and all of the beautiful places we've traveled to.": "¡Bienvenidos al Parque de Peluches! Hice esto como una carta de amor para la persona que lo es todo para mí, la pequeña familia que hemos formado juntos y todos los lugares hermosos que hemos visitado.",
  "You can check out my other projects": "Puedes ver mis otros proyectos",
  here: "aquí",
};

const JUAREZ_LAMPS: [number, number][] = [[14.7, 14.4], [43.5, 7.5], [48.9, 7.2], [58.7, 14.4], [78.6, 14.4], [94.3, 22], [1.7, 38.7], [96.5, 57.5], [2.8, 75], [93.4, 82.5], [75.9, 97], [15, 97]];
const JUAREZ_PATRONS: [number, number][] = [[4, 72], [9, 70], [6, 80], [91, 78], [96, 74], [88, 84], [12, 92], [19, 94], [72, 93], [79, 92], [4, 36], [97, 54]];

export function PeluchePlayground() {
  const [sceneIdx, setSceneIdx] = useState(0);
  const scene = scenes[sceneIdx]!;
  const [prevId, setPrevId] = useState<string | null>(null);
  // "New" places keep their name blurred until it's clicked
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());
  useEffect(() => { try { setRevealed(new Set(JSON.parse(localStorage.getItem("peluche-revealed") ?? "[]"))); } catch { /* storage blocked */ } }, []);
  const reveal = (id: string) => setRevealed((r) => { const n = new Set(r).add(id); try { localStorage.setItem("peluche-revealed", JSON.stringify([...n])); } catch { /* storage blocked */ } return n; });
  const [pos, setPos] = useState<P[]>(() => homes(scenes[0]!));
  // what's under each spot of the current picture (ground / water / tree / sky), read from the image itself
  const [terrain, setTerrain] = useState<{ id: string; map: TerrainMap } | null>(null);
  useEffect(() => {
    let live = true;
    loadTerrain(scene.image).then((map) => { if (live) setTerrain({ id: scene.id, map }); }).catch(() => {});
    return () => { live = false; };
  }, [scene.id, scene.image]);
  // stage size in px (for the leaves drawn over perched plushies)
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [base, setBase] = useState<Record<string, string>>(() => Object.fromEntries(plushies.map((p) => [p.id, p.greeting])));
  const baseRef = useRef(base);
  baseRef.current = base;
  const [shown, setShown] = useState<Record<string, Shown>>(() => Object.fromEntries(plushies.map((p) => [p.id, { text: p.greeting, at: 0, hold: 0, temp: false }])));
  const shownRef = useRef(shown);
  const pendingRef = useRef<Record<string, Pending>>({});
  const gate = useRef(0); // nobody new speaks before this time (keeps lines from all changing at once)
  const [now, setNow] = useState(0);
  const [prompt, setPrompt] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const drag = useRef<{ i: number; id: number; sx: number; sy: number; moved: boolean; wasTub: boolean; x: number; y: number } | null>(null);

  const [log, setLog] = useState<Log[]>([]);
  const [showLog, setShowLog] = useState(false);
  // plushies the visitor closed: their lines still go in the transcript, greyed out
  const [muted, setMuted] = useState<Set<PlushId>>(() => new Set());
  const mutedRef = useRef(muted);
  const setMute = (id: PlushId, on: boolean) => setMuted((m) => { const n = new Set(m); if (on) n.add(id); else n.delete(id); mutedRef.current = n; return n; });
  // time of day (visitor's clock, or forced day/night). These scenes are already night or indoors.
  const { light: clock, mode: timeMode, setMode: setTimeMode, now: clockNow } = useSceneLight(scene.tz);
  const light = NO_DAYLIGHT.has(scene.id) ? { night: 0, warm: 0 } : clock;
  // each scene's other-time picture fades in with the clock (night version for day scenes, day for night ones)
  const altAmount = (sc: Scene) => (sc.alt?.night ? clock.night : sc.alt?.day ? 1 - clock.night : 0);
  // a picture only fades in once it is fully decoded (otherwise it paints in blocks while it loads)
  const [decoded, setDecoded] = useState<ReadonlySet<string>>(() => new Set());
  const markDecoded = useCallback((src: string) => setDecoded((d) => (d.has(src) ? d : new Set(d).add(src))), []);
  const altShown = (sc: Scene) => { const a = sc.alt?.night ?? sc.alt?.day; return a && decoded.has(a) ? altAmount(sc) : 0; };
  const shownPic = altShown(scene) > 0.5 ? (scene.alt?.night ?? scene.alt?.day ?? scene.image) : scene.image;
  // house music + dancing
  const music = useRef<HouseMusic | null>(null);
  const [dancing, setDancing] = useState(false);
  const toggleMusic = async () => {
    if (music.current?.playing) { music.current.stop(); setDancing(false); return; }
    music.current ??= new HouseMusic();
    const lead = await music.current.start(scene.music ?? "house");
    setTimeout(() => {
      setDancing(true);
      plushies.forEach((p) => speak(p.id, danceLines[p.id] ?? danceLines.default, "turn"));
    }, lead * 1000);
  };
  useEffect(() => () => music.current?.stop(), []);
  // each place has its own party track: switch styles when travelling mid-party
  const genre = scene.music ?? "house";
  useEffect(() => { if (music.current?.playing && music.current.genre !== genre) void music.current.start(genre); }, [genre]);
  const moves = danceOf(genre);
  // hide / show every plushie's speech bubble at once
  const allMuted = muted.size >= plushies.length;
  const setAllMuted = (on: boolean) => { const n = new Set<PlushId>(on ? plushies.map((p) => p.id) : []); mutedRef.current = n; setMuted(n); };
  const addLog = useCallback((id: PlushId, text: string) => {
    setLog((l) => (l.at(-1)?.id === id && l.at(-1)?.text === text ? l : [...l, { id, text, at: Date.now(), muted: mutedRef.current.has(id) }].slice(-200)));
  }, []);
  // put a line in a plushie's bubble (and the transcript)
  const show = useCallback((id: PlushId, text: string, temp: boolean) => {
    const t = Date.now();
    if (shownRef.current[id]?.text === text) return;
    const words = text.split(/\s+/).length;
    shownRef.current = { ...shownRef.current, [id]: { text, at: t, hold: Math.max(rand(HOLD_MIN, HOLD_MAX), words * 450), temp } };
    setShown(shownRef.current);
    addLog(id, text);
  }, [addLog]);
  const speak = useCallback((id: PlushId, text: string, how: Speak = "auto") => {
    const cur = shownRef.current[id];
    if (how === "now") { delete pendingRef.current[id]; show(id, text, true); return; }
    if (how === "hover") { if (!cur || Date.now() - cur.at >= cur.hold) show(id, text, true); return; }
    pendingRef.current[id] = { text, turn: how === "turn", temp: true };
  }, [show]);
  // one line changes at a time: "turn" lines every second or so, everything else a few seconds apart
  useEffect(() => {
    const t = setInterval(() => {
      const n = Date.now();
      if (n < gate.current) return;
      const pend = pendingRef.current, sh = shownRef.current;
      const ready: [PlushId, Pending][] = [];
      for (const p of plushies) {
        const s = sh[p.id], q = pend[p.id];
        const due = !s || n - s.at >= s.hold;
        if (q) { if (q.turn || due) ready.push([p.id, q]); }
        // a passing remark has had its time: back to what they say about this place
        else if (s?.temp && due) ready.push([p.id, { text: baseRef.current[p.id] ?? p.greeting, turn: false, temp: false }]);
      }
      if (!ready.length) return;
      const firsts = ready.filter(([, q]) => q.first), turns = ready.filter(([, q]) => q.turn);
      const [id, q] = pick(firsts.length ? firsts : turns.length ? turns : ready);
      delete pend[id];
      show(id, q.text, q.temp);
      gate.current = n + (q.turn ? rand(500, 1400) : rand(2500, 6000));
    }, 200);
    return () => clearInterval(t);
  }, [show]);
  useEffect(() => { plushies.forEach((p) => addLog(p.id, p.greeting)); }, [addLog]);
  // ?place=<id> opens a place directly (handy for sharing one spot)
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("place");
    const i = id ? scenes.findIndex((x) => x.id === id) : -1;
    changeScene(i >= 0 ? i : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // title shows on activity over the stage, then fades out (like a video player overlay)
  const [titleOn, setTitleOn] = useState(true);
  const titleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wake = useCallback(() => {
    setTitleOn(true);
    clearTimeout(titleTimer.current);
    titleTimer.current = setTimeout(() => setTitleOn(false), 2500);
  }, []);
  useEffect(() => { wake(); return () => clearTimeout(titleTimer.current); }, [wake]);
  const patch = (i: number, p: Partial<P>) => setPos((ps) => ps.map((q, j) => (j === i ? { ...q, ...p } : q)));

  const [lang, setLang] = useState<"en" | "es">("en");
  const [aboutOpen, setAboutOpen] = useState(false);
  const [es, setEs] = useState<Record<string, string> | null>(null);
  const translate = useServerFn(translatePlushLines);
  const tm = useMutation({
    mutationFn: () => translate(),
    onSuccess: (r) => {
      if (r.error) { setLang("en"); return; }
      setEs(r.map);
    },
  });
  const t = (text: string) => (lang === "es" ? UI_ES[text] ?? PELUCHE_ES[text] ?? es?.[text] ?? text : text);
  const switchLang = (next: "en" | "es") => {
    setLang(next);
    if (next === "es" && !es && !tm.isPending) tm.mutate();
  };
  // chat lock: password is checked by the server on every prompt; remembered in this browser once it works
  const [pass, setPass] = useState<string | null>(null);
  const [passInput, setPassInput] = useState("");
  useEffect(() => { try { setPass(localStorage.getItem(PASS_KEY)); } catch { /* storage blocked */ } }, []);
  const unlock = useServerFn(unlockPlushies);
  const um = useMutation({
    mutationFn: unlock,
    onSuccess: (r, vars: { data: { password: string } }) => {
      if (!r.ok) return;
      setPass(vars.data.password);
      setPassInput("");
      try { localStorage.setItem(PASS_KEY, vars.data.password); } catch { /* storage blocked */ }
    },
  });
  const relock = () => { setPass(null); try { localStorage.removeItem(PASS_KEY); } catch { /* storage blocked */ } };
  const ask = useServerFn(askPlushies);
  // who you're talking to: nobody picked = everyone
  const [to, setTo] = useState<ReadonlySet<PlushId>>(() => new Set());
  const toggleTo = (id: PlushId) => setTo((cur) => {
    const n = new Set(cur);
    if (n.has(id)) n.delete(id); else n.add(id);
    return n.size >= plushies.length ? new Set() : n;
  });
  const m = useMutation({
    mutationFn: ask,
    onSuccess: (r) => { if (r.locked) { relock(); return; } if (!r.error) { setBase((b) => ({ ...b, ...r.replies })); Object.entries(r.replies).forEach(([id, text]) => { pendingRef.current[id] = { text: text as string, turn: true, temp: false }; }); } },
  });

  // clock for expiring speech / wetness
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, []);

  // keep speech bubbles from covering each other: lowest bubble keeps its spot, others shift up/sideways
  useEffect(() => {
    const t = setInterval(() => {
      const root = stage.current;
      if (!root) return;
      const els = [...root.querySelectorAll<HTMLElement>("[data-bubble]")];
      els.forEach((el) => { el.style.translate = "-50% 0"; });
      const box = root.getBoundingClientRect();
      const title = root.querySelector("h1")?.getBoundingClientRect();
      const placed: DOMRect[] = title ? [title] : [];
      const items = els.map((el) => ({ el, r: el.getBoundingClientRect() })).sort((a, b) => b.r.bottom - a.r.bottom);
      for (const { el, r } of items) {
        let dx = 0, dy = 0;
        if (r.left < box.left + 4) dx = box.left + 4 - r.left;
        if (r.right > box.right - 4) dx = box.right - 4 - r.right;
        for (let n = 0; n < 12; n++) {
          const cur = new DOMRect(r.x + dx, r.y + dy, r.width, r.height);
          const hit = placed.find((q) => cur.left < q.right + 3 && cur.right > q.left - 3 && cur.top < q.bottom + 3 && cur.bottom > q.top - 3);
          if (!hit) break;
          const up = cur.bottom - hit.top + 4;
          if (cur.top - up >= box.top + (title?.height ?? 0) + 6) dy -= up;
          else dx += cur.left + cur.width / 2 < hit.left + hit.width / 2 ? -(cur.right - hit.left + 4) : hit.right - cur.left + 4;
        }
        dx = Math.min(Math.max(dx, box.left + 4 - r.left), box.right - 4 - r.right);
        el.style.translate = `calc(-50% + ${dx}px) ${dy}px`;
        placed.push(new DOMRect(r.x + dx, r.y + dy, r.width, r.height));
      }
    }, 300);
    return () => clearInterval(t);
  }, []);

  // wandering
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      setPos((ps) => ps.map((p, j) => {
        if (drag.current?.i === j) return p; // being held: don't wander out from under the pointer
        if (p.mode === "water" && scene.floatPath) {
          // drift along the floatie loop, one point per tick
          const path = scene.floatPath, k = ((p.k ?? nearest(path, p.x, p.y)) + 1) % path.length;
          const [x, y] = path[k]!;
          return { ...p, x, y, k, flip: x < p.x, wetUntil: Date.now() + 9000 };
        }
        if (p.mode === "water" && scene.swim) {
          const z = zoneAt(scene, p.x, p.y);
          if (!z) return p;
          const x = clamp(p.x + rand(-12, 12), z.rect.x1 + 4, z.rect.x2 - 4);
          const y = clamp(p.y + rand(-5, 5), z.rect.y1 + 8, z.rect.y2 - 1);
          return { ...p, x, y, flip: x < p.x, wetUntil: Date.now() + 9000 };
        }
        if (p.mode !== "idle" || Math.random() < 0.45) return p;
        // potter around where they are (never drift back to a starting spot)
        const w = scene.walk;
        const x = clamp(p.x + rand(-4, 4), w.x1, w.x2);
        const y = clamp(p.y + rand(-3, 3), w.y1, w.y2);
        return { ...p, x, y, flip: x < p.x };
      }));
    }, 2600);
    return () => clearInterval(t);
  }, [scene]);

  // piggy love lines
  useEffect(() => {
    let turn = 0;
    const t = setInterval(() => {
      const id: PlushId = turn++ % 2 ? "crab-piggy" : "tiger-piggy";
      const lines = loveLines[id];
      if (lines) speak(id, pick(lines), "auto");
    }, 18000);
    return () => clearInterval(t);
  }, [speak]);

  const switching = useRef(0);
  // a "Traveling to…" note while a place's pictures load (only if it takes more than a moment)
  const [traveling, setTraveling] = useState<Scene | null>(null);
  const changeScene = (i: number) => {
    const s = scenes[i]!;
    // at night (or dawn/dusk) decode the place's other-time picture first, so it shows up whole instead of
    // flashing the daytime picture and then painting the night one in blocks
    // (and always wait for the place's own picture, so it never paints in from the top on a slow connection)
    const alt = s.alt?.night ?? s.alt?.day;
    const l = lightNow(s.tz);
    const needAlt = !!alt && (s.alt?.night ? l.night : 1 - l.night) > 0 && !decoded.has(alt);
    const my = ++switching.current;
    if (s.id === scene.id || (decoded.has(s.image) && !needAlt)) { showScene(i); return; }
    const pre = (src: string) => { const im = new Image(); im.src = src; return im.decode().then(() => markDecoded(src), () => {}); };
    const cap = (p: Promise<unknown>, ms: number) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
    const base = decoded.has(s.image) ? Promise.resolve() : pre(s.image);
    // the night picture gets a head start; if it's still loading after that it fades in (whole) when ready
    const note = setTimeout(() => { if (my === switching.current) setTraveling(s); }, 350);
    Promise.all([cap(base, 8000), needAlt ? cap(pre(alt!), 2500) : null])
      .then(() => { clearTimeout(note); if (my === switching.current) { setTraveling(null); showScene(i); } });
  };
  const showScene = (i: number) => {
    const s = scenes[i]!;
    if (s.id !== scene.id) setPrevId(scene.id);
    setSceneIdx(i);
    setPos(homes(s).map((p, j) => ({ ...p, hearts: isFavorite(s, plushies[j]!.id) ? Date.now() : 0 })));
    // everyone says their line for this place and keeps saying it while you're here; they take turns
    // starting (favorites first) instead of all changing at once
    const lines: Record<string, string> = {};
    const pend: Record<string, Pending> = {};
    for (const p of plushies) {
      const fav = isFavorite(s, p.id) ? s.favoriteLine[p.id] : undefined;
      const line = fav ?? placeLines[s.id]?.[p.id] ?? p.greeting;
      lines[p.id] = line;
      pend[p.id] = { text: line, turn: true, temp: false, first: !!fav };
    }
    setBase(lines);
    baseRef.current = lines;
    pendingRef.current = pend;
    gate.current = Date.now() + 400;
    wake();
  };

  const drop = (i: number, x: number, y: number, wasTub = false) => {
    const id = plushies[i]!.id;
    const z = zoneAt(scene, x, y);
    if (wasTub && z?.kind !== "tub" && !scene.car) speak(id, reactionLines.cold[id] ?? reactionLines.cold.default, "now");
    if (!z) { land(i, x, y); return; }
    if (z.kind === "water") {
      if (scene.floatPath) { const k = nearest(scene.floatPath, x, y); const [fx, fy] = scene.floatPath[k]!; patch(i, { mode: "water", x: fx, y: fy, k, wetUntil: Date.now() + 9000, splash: Date.now() }); }
      else patch(i, { mode: "water", wetUntil: Date.now() + 9000, splash: Date.now() });
      if (!wasTub) speak(id, reactionLines.splash[id] ?? reactionLines.splash.default, "now");
    } else if (z.kind === "tub" && scene.car) {
      { const back = plushies.filter((q) => q.id !== "penguin" && q.id !== "tiger-piggy").findIndex((q) => q.id === id); patch(i, { mode: "tub", ...seatOf(scene.car, id, Math.max(0, back)) }); }
    } else if (z.kind === "tub") {
      patch(i, { mode: "tub", splash: Date.now(), wetUntil: Date.now() + 9000 });
      speak(id, reactionLines.soak[id] ?? reactionLines.soak.default, "now");
    } else if (z.kind === "swing") {
      patch(i, { mode: "swing", x: z.seat.x, y: z.seat.y });
      speak(id, reactionLines.swing[id] ?? reactionLines.swing.default, "now");
    } else {
      patch(i, { mode: z.tunnel ? "tunnel" : "slide", x: z.from.x, y: z.from.y, flip: z.to.x < z.from.x });
      if (!wasTub) speak(id, z.tunnel ? (reactionLines.tunnel[id] ?? reactionLines.tunnel.default) : (reactionLines.slide[id] ?? reactionLines.slide.default), "now");
      const kind = z.tunnel ? "tunnel" : "slide";
      const ifStill = (p: Partial<P>) => setPos((ps) => ps.map((q, j) => (j === i && q.mode === kind ? { ...q, ...p } : q)));
      requestAnimationFrame(() => requestAnimationFrame(() => ifStill({ x: z.to.x, y: z.to.y })));
      setTimeout(() => {
        const w = scene.walk;
        ifStill({ mode: "idle", x: clamp(z.to.x, w.x1, w.x2), y: clamp(z.to.y + 4, w.y1, w.y2) });
      }, z.tunnel ? 1700 : 1300);
    }
  };

  // stage % <-> picture % (the picture is object-cover: wider than the 4:3 phone stage)
  const ASPECT = 1.6;
  const toImg = (x: number, y: number) => {
    if (!box.w || !box.h) return { x, y };
    const dispW = Math.max(box.w, box.h * ASPECT), dispH = dispW / ASPECT;
    return { x: (((x / 100) * box.w - (box.w - dispW) / 2) / dispW) * 100, y: (((y / 100) * box.h - (box.h - dispH) / 2) / dispH) * 100 };
  };
  const fromImgY = (y: number) => {
    if (!box.w || !box.h) return y;
    const dispW = Math.max(box.w, box.h * ASPECT), dispH = dispW / ASPECT;
    return (((y / 100) * dispH + (box.h - dispH) / 2) / box.h) * 100;
  };
  // dropped outside any zone: stay right there, on whatever is under them
  const land = (i: number, x: number, y: number) => {
    const id = plushies[i]!.id;
    const w = scene.walk;
    const map = terrain?.id === scene.id ? terrain.map : null;
    if (!map) { patch(i, { mode: x >= w.x1 && x <= w.x2 && y >= w.y1 && y <= w.y2 ? "idle" : "rest" }); return; }
    const im = toImg(x, y);
    const kind = terrainAt(scene, map, im.x, im.y);
    if (kind === "sky") {
      const to = clamp(fromImgY(landBelow(scene, map, im.x, im.y)), 12, 99);
      patch(i, { mode: "fall", y: to });
      setTimeout(() => { if (drag.current?.i !== i) land(i, x, to); }, 650);
      return;
    }
    if (kind === "water") {
      patch(i, { mode: "water", wetUntil: Date.now() + 9000, splash: Date.now() });
      speak(id, reactionLines.splash[id] ?? reactionLines.splash.default, "now");
    } else if (kind === "tree") patch(i, { mode: "perch" });
    else patch(i, { mode: x >= w.x1 && x <= w.x2 && y >= w.y1 && y <= w.y2 ? "idle" : "rest" });
  };

  const endDrag = (i: number, pointerId: number) => {
    const d = drag.current;
    if (!d || d.i !== i || d.id !== pointerId) return;
    drag.current = null;
    if (d.moved) drop(i, d.x, d.y, d.wasTub);
  };

  const toPct = (e: React.PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    return { x: clamp(((e.clientX - r.left) / r.width) * 100, 3, 97), y: clamp(((e.clientY - r.top) / r.height) * 100, 12, 99) };
  };

  return (
    <main className="min-h-screen bg-background pb-3">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 pt-3">
        <StageSelect current={scene} onPick={changeScene} t={t} lang={lang} revealed={revealed} />
        <div className="relative ml-auto flex shrink-0 items-center gap-2 font-mono text-[11px] lowercase">
          <button type="button" aria-expanded={aboutOpen} onClick={() => setAboutOpen((o) => !o)} className={aboutOpen ? "font-bold text-foreground underline underline-offset-4" : "text-muted-foreground hover:text-foreground"}>{t("about")}</button>
          <span aria-hidden className="text-muted-foreground">☷</span>
          {aboutOpen && (
            <div role="dialog" aria-label="About" className="absolute right-0 top-6 z-50 w-[clamp(11rem,26vw,16rem)] peluche-rainbow bg-background p-[clamp(0.5rem,1.2vw,0.9rem)] normal-case text-[clamp(9px,1.1vw,12px)] leading-snug">
              <button type="button" aria-label="Close" onClick={() => setAboutOpen(false)} className="absolute right-2 top-1 text-muted-foreground hover:text-foreground">×</button>
              <p className="pr-3">{t("Welcome to Peluche Park! I made this as a love letter to the person who means the world to me, the little family we've built together, and all of the beautiful places we've traveled to.")}</p>
              <p className="mt-2">{t("You can check out my other projects")} <a href="https://traviszane.com/" target="_blank" rel="noreferrer" className="underline underline-offset-4">{t("here")} ↗</a>. — Travis ♥</p>
            </div>
          )}
        </div>
        <div role="group" aria-label="Language" className="flex shrink-0 items-center font-mono text-[11px] uppercase">
          {(["en", "es"] as const).map((l, k) => (
            <span key={l} className="flex items-center">
              {k > 0 && <span className="px-1 text-muted-foreground">/</span>}
              <button type="button" aria-pressed={lang === l} onClick={() => switchLang(l)}
                className={lang === l ? "font-bold text-foreground underline underline-offset-4" : "text-muted-foreground hover:text-foreground"}>
                {l}
              </button>
            </span>
          ))}
          {tm.isPending && <span className="ml-2 normal-case text-muted-foreground">…</span>}
        </div>
      </div>

      <div ref={stage} data-night={light.night > 0.5 || undefined} style={{ ["--beat" as string]: `${60 / bpmOf(genre)}s` }} onPointerMove={wake} onPointerDown={wake} className="group @container relative mx-auto mt-2 aspect-[4/3] w-full sm:aspect-[16/10] max-w-6xl sm:max-w-[min(72rem,calc((100dvh-14rem)*1.6))] touch-none select-none overflow-hidden border-y-4 border-foreground sm:border-4">
        {traveling && (
          <div aria-live="polite" className="peluche-fadein pointer-events-none absolute left-1/2 top-1/2 z-[500] -translate-x-1/2 -translate-y-1/2 border-2 border-white/80 bg-neutral-950/85 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white sm:text-xs">
            ✈️ {lang === "es" ? "Viajando a" : "Traveling to"} {traveling.section === "new" && !revealed.has(traveling.id) ? "???" : t(traveling.label).split(",").pop()!.trim()}…
          </div>
        )}
        {/* each place's day picture with its night picture over it, faded together when you switch places */}
        {scenes.filter((sc) => sc.id === scene.id || sc.id === prevId).map((sc) => {
          const alt = sc.alt?.night ?? sc.alt?.day;
          const mark = (el: HTMLImageElement | null, src: string) => { if (!decoded.has(src) && el?.complete && el.naturalWidth) el.decode().then(() => markDecoded(src), () => {}); };
          return (
            <div key={sc.id} className="absolute inset-0 transition-opacity duration-700 ease-out" style={{ opacity: sc.id === scene.id ? 1 : 0 }}>
              <img src={sc.image} alt={sc.id === scene.id ? sc.label : ""} aria-hidden={sc.id !== scene.id} ref={(el) => mark(el, sc.image)} onLoad={(e) => mark(e.currentTarget, sc.image)} className="pixelated absolute inset-0 h-full w-full object-cover" draggable={false} />
              {alt && <img src={alt} alt="" aria-hidden ref={(el) => mark(el, alt)} onLoad={(e) => mark(e.currentTarget, alt)}
                className="pixelated absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-out" style={{ opacity: altShown(sc) }} draggable={false} />}
            </div>
          );
        })}
        <div aria-hidden key={scene.id} className="peluche-ambient peluche-fadein pointer-events-none absolute inset-0 overflow-hidden">
          <WaterFx scene={scene} tex={shownPic} night={clock.night} altNight={altShown(scene)} swingsBusy={scene.zones.filter((z) => z.kind === "swing").map((z) => z.kind === "swing" && pos.some((q) => q.mode === "swing" && Math.abs(q.x - z.seat.x) < 0.5))} />
          {(clock.night > 0.5 && scene.ambientNight ? scene.ambientNight : scene.ambient).map((kind) => kind === "candles" ? (scene.candles ?? JUAREZ_LAMPS).map(([x, y], k) => (
              <span key={kind + k} className="peluche-candle" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-k * 0.37}s` }} />
            )) : kind === "patrons" ? JUAREZ_PATRONS.map(([x, y], k) => (
              <span key={kind + k} className="peluche-soot" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-k * 0.6}s` }}><i /><i /><b>{k % 3 === 0 ? "🍸" : k % 3 === 1 ? "🍹" : "🥃"}</b></span>
            )) : kind === "aurora" || kind === "glow" || kind === "neon" || kind === "mist" || kind === "sunbeam"
            ? kind === "sunbeam"
              // daylight only: fades out with the sun
              ? <span key={kind} className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: 1 - clock.night }}><span className="peluche-sunbeam absolute inset-0" /></span>
              : <span key={kind} className={`peluche-${kind} absolute inset-0`} />
            : Array.from({ length: kind === "grass" ? 16 : 12 }, (_, k) => (
              <span key={kind + k} className={`peluche-p peluche-${kind}`} style={{ left: `${(k * 37 + 11) % 100}%`, top: kind === "grass" ? `${80 + ((k * 13) % 18)}%` : kind === "pixels" ? `${4 + ((k * 17) % 40)}%` : kind === "steam" || kind === "sparkle" ? `${55 + ((k * 23) % 40)}%` : undefined, animationDelay: `${-((k * 1.7) % 9)}s`, animationDuration: `${(kind === "grass" ? 2.4 : kind === "pixels" ? 1.6 : 7) + (k % 4) * (kind === "pixels" ? 0.4 : 1.3)}s` }} />
            )))}
        </div>
        {scene.car && <><RoadTripScroll road={scene.car.road} signs={scene.car.signs} night={light.night} /><RoadTripCar car={scene.car} night={light.night} /></>}
        <div aria-hidden key={"light-" + scene.id} className="pointer-events-none absolute inset-0 overflow-hidden">
          <GoldenHour light={light} />
          {dancing && <div className="peluche-disco absolute inset-0" />}
        </div>
        {/* corner controls: appear on hover (always faintly on touch screens) */}
        <div className="absolute right-2 top-2 z-[450] flex gap-1.5 transition-opacity focus-within:opacity-100 opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-70 sm:right-3 sm:top-3">
          {(() => {
            const btn = "flex items-center gap-1 border-2 border-foreground bg-card/90 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-card-foreground shadow-[2px_2px_0_0_var(--foreground)] hover:bg-muted";
            const es = lang === "es";
            const timeLabel = timeMode === "day" ? (es ? "Día" : "Day") : timeMode === "night" ? (es ? "Noche" : "Night") : timeMode === "local" ? (es ? "Hora local" : "Local Time") : (es ? "Mi hora" : "My Time");
            const TimeIcon = timeMode === "day" ? Sun : timeMode === "night" ? Moon : timeMode === "local" ? Globe : Clock;
            const ready = clockNow.getTime() > 0;
            const placeName = t(scene.label).split(",").pop()!.trim();
            const timeTip = !ready ? "" : timeMode === "auto" ? (es ? `Sigue tu reloj (${clockText(clockNow, undefined, lang)})` : `Follows your clock (${clockText(clockNow, undefined, lang)})`)
              : timeMode === "local" ? (es ? `Hora en ${placeName}: ${clockText(clockNow, scene.tz, lang)}` : `Time in ${placeName}: ${clockText(clockNow, scene.tz, lang)}`)
              : timeMode === "day" ? (es ? "Siempre de día" : "Always daytime") : (es ? "Siempre de noche" : "Always nighttime");
            return (<>
              <span className="group/time relative">
                <button type="button" onClick={() => setTimeMode(NEXT_TIME[timeMode])} className={btn}
                  aria-label={es ? `Hora: ${timeLabel}. ${timeTip}` : `Time: ${timeLabel}. ${timeTip}`}>
                  <TimeIcon aria-hidden className="size-3.5" /><span className="hidden sm:inline">{timeLabel}</span>
                </button>
                {timeTip && <span role="tooltip" className="pointer-events-none absolute right-0 top-full mt-1 hidden w-max max-w-[60vw] border-2 border-foreground bg-card px-2 py-1 font-mono text-[10px] normal-case tracking-normal text-card-foreground shadow-[2px_2px_0_0_var(--foreground)] group-hover/time:block group-focus-within/time:block">{timeTip}</span>}
              </span>
              <button type="button" onClick={toggleMusic} aria-pressed={dancing} className={`${btn} ${dancing ? "bg-primary text-primary-foreground hover:bg-primary" : ""}`}
                aria-label={dancing ? (es ? "Parar la fiesta" : "Stop the party") : (es ? "Empezar la fiesta" : "Start the party")}>
                <Music aria-hidden className={`size-3.5 ${dancing ? "peluche-dance peluche-dance-1" : ""}`} /><span className="hidden sm:inline">{dancing ? (es ? "Parar" : "Stop party") : (es ? "Fiesta" : "Party")}</span>
              </button>
              <button type="button" onClick={() => setAllMuted(!allMuted)} className={btn}
                aria-label={allMuted ? (es ? "Mostrar todos los globos" : "Show all chats") : (es ? "Ocultar todos los globos" : "Hide all chats")}>
                {allMuted ? <MessageSquare aria-hidden className="size-3.5" /> : <MessageSquareOff aria-hidden className="size-3.5" />}
                <span className="hidden sm:inline">{allMuted ? (es ? "Mostrar globos" : "Show all chats") : (es ? "Ocultar globos" : "Hide all chats")}</span>
              </button>
            </>);
          })()}
        </div>
        <h1 className={`pointer-events-none absolute transition-opacity duration-700 ${titleOn || (scene.section === "new" && !revealed.has(scene.id)) ? "opacity-100" : "opacity-0"} left-2 top-2 z-[400] font-mono text-[9px] uppercase tracking-[0.2em] sm:left-3 sm:top-3 sm:text-xs sm:tracking-[0.3em] text-white`}>
          <span className="peluche-rainbow bg-neutral-950/85 px-2 py-1"><span className="peluche-rainbow-text">{lang === "es" ? "Parque de Peluches" : "Peluche Park"}</span><span className="text-white/50"> · </span>{scene.section === "new" && !revealed.has(scene.id)
            ? <button type="button" onClick={() => reveal(scene.id)} className="peluche-reveal pointer-events-auto text-white" title={lang === "es" ? "Toca para revelar" : "Click to reveal"} aria-label={lang === "es" ? "Revelar el nombre del lugar" : "Reveal the place name"}><span aria-hidden>{t(scene.label)}</span></button>
            : <span className="text-white">{t(scene.label)} <span className="normal-case tracking-normal">{flagOf(scene)}</span></span>}</span>
        </h1>
        {plushies.map((p, i) => {
          const at = pos[i]!;
          const s = shown[p.id];
          const line = t(s?.text ?? base[p.id] ?? "");
          const wet = at.wetUntil > now;
          const inCar = !!scene.car && at.mode === "tub";
          const sunk = at.mode === "tub" ? "inset(0 0 38% 0)" : at.mode === "water" ? "inset(0 0 22% 0)" : undefined;
          const moving = at.mode === "drag" ? "none" : at.mode === "fall" ? "top 0.6s cubic-bezier(0.5, 0, 1, 1)" : at.mode === "slide" ? "left 1.1s ease-in, top 1.1s ease-in" : at.mode === "tunnel" ? "left 1.5s ease-in, top 1.5s ease-in, opacity 0.15s" : "left 2.4s ease-in-out, top 2.4s ease-in-out";
          return (
            <button
              key={p.id}
              type="button"
              aria-label={`${p.name} the ${p.species}. Drag to move.`}
              onMouseEnter={() => speak(p.id, pick(p.hoverLines), "hover")}
              onFocus={() => speak(p.id, pick(p.hoverLines), "hover")}
              onPointerDown={(e) => {
                if (e.button !== 0 || drag.current) return; // left button / one finger, one plushie at a time
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { i, id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false, wasTub: at.mode === "tub", x: at.x, y: at.y };
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (!d || d.i !== i || d.id !== e.pointerId) return;
                if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;
                d.moved = true;
                const { x, y } = toPct(e);
                d.x = x; d.y = y;
                patch(i, { x, y, mode: "drag", flip: x < at.x ? true : x > at.x ? false : at.flip });
              }}
              onPointerUp={(e) => {
                const d = drag.current;
                if (!d || d.i !== i || d.id !== e.pointerId) return;
                drag.current = null;
                if (d.moved) { const { x, y } = toPct(e); drop(i, x, y, d.wasTub); }
                else if (muted.has(p.id)) setMute(p.id, false);
                else speak(p.id, pick(p.hoverLines), "now");
              }}
              // browser took the pointer away (scroll gesture, alt-tab, etc.): put it down where it was, never leave it stuck mid-drag
              onPointerCancel={(e) => endDrag(i, e.pointerId)}
              onLostPointerCapture={(e) => endDrag(i, e.pointerId)}
              className={`absolute w-max touch-none select-none -translate-x-1/2 -translate-y-full ${at.mode === "drag" ? "cursor-grabbing" : "cursor-grab"}`}
              style={{ left: `${at.x}%`, top: `${at.y}%`, transition: moving, zIndex: at.mode === "drag" ? 300 : Math.round(at.y), opacity: at.mode === "tunnel" ? 0 : 1 }}
            >
              {!muted.has(p.id) && <span data-bubble className="pointer-events-none absolute bottom-full left-1/2 mb-1 w-max max-w-[16cqw]" style={{ translate: "-50% 0" }}>
                {/* a soft rainbow glow when they've just said something new */}
                {s && s.at > 0 && <span key={s.at} aria-hidden className="peluche-newline" />}
                <span className="relative block border-2 border-foreground bg-card px-[0.6cqw] py-[0.35cqw] text-left font-mono text-[max(7px,1.05cqw)] leading-snug text-card-foreground shadow-[2px_2px_0_0_var(--foreground)]">
                <span className="flex items-start justify-between gap-1 font-bold">
                  {p.name}
                  <span role="button" tabIndex={0} aria-label={`Hide ${p.name}'s speech`} title={lang === "es" ? "Silenciar" : "Mute"}
                    className="pointer-events-auto -mr-[0.3cqw] cursor-pointer px-[0.3cqw] leading-none text-muted-foreground hover:text-foreground"
                    onPointerDown={(e) => e.stopPropagation()}
                    onPointerUp={(e) => e.stopPropagation()}
                    onClick={(e) => { e.stopPropagation(); setMute(p.id, true); }}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); setMute(p.id, true); } }}>×</span>
                </span>
                {line}
                </span>
              </span>}
              {at.hearts > 0 && now - at.hearts < 6000 && (
                <span aria-hidden className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2">
                  {[0, 1, 2].map((k) => <span key={k} className="peluche-heart" style={{ left: `${(k - 1) * 18}px`, animationDelay: `${k * 0.35}s` }} />)}
                </span>
              )}
              <span className={`relative block ${at.mode === "swing" ? "peluche-swing" : ""}`} style={{ transform: at.mode === "tub" || at.mode === "water" ? "translateY(22%)" : undefined,
                ...(at.mode === "swing" ? { ["--swing-len" as string]: `${((at.y - 59.1) / 100) * box.h}px`, animationDelay: swingDelay() } : {}) }}>
                <img
                  src={p.sprite}
                  alt=""
                  draggable={false}
                  className={`pixelated block w-auto max-w-none shrink-0 drop-shadow-[0_4px_0_rgba(0,0,0,0.18)] ${at.mode === "drag" ? "peluche-wiggle" : dancing && (at.mode === "idle" || at.mode === "rest" || at.mode === "perch" || at.mode === "water" || at.mode === "tub") ? `peluche-dance peluche-dance-${moves[(i + (DANCE_MOVE[p.id] ?? 0)) % moves.length]}` : "peluche-bob"}`}
                  style={{ height: `${8.5 * (inCar ? CAR_SCALE * Math.min(p.scale ?? 1, 1.2) : p.scale ?? 1)}cqw`, scale: at.flip ? "-1 1" : undefined, clipPath: sunk, animationDelay: dancing ? "0s" : `${i * 0.23}s`, filter: [wet ? "saturate(1.15) brightness(0.92)" : "", light.night > 0.05 ? `brightness(${1 - light.night * 0.15}) saturate(${1 - light.night * 0.1})` : ""].join(" ").trim() || undefined }}
                />
                {wet && at.mode !== "tub" && (
                  <span aria-hidden className="pointer-events-none absolute inset-0">
                    {[18, 42, 66, 84].map((l, k) => <span key={l} className="peluche-drip" style={{ left: `${l}%`, animationDelay: `${k * 0.3}s` }} />)}
                  </span>
                )}
                {at.mode === "tub" && !scene.car && (
                  <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0">
                    {[25, 55, 80].map((l, k) => <span key={l} className="peluche-steam" style={{ left: `${l}%`, animationDelay: `${k * 0.6}s` }} />)}
                  </span>
                )}
                {at.mode === "water" && scene.floatPath && (
                  <svg aria-hidden viewBox="0 0 60 16" className="peluche-floatie pointer-events-none absolute left-1/2 w-[135%] -translate-x-1/2" style={{ bottom: "12%" }}>
                    <ellipse cx="30" cy="8" rx="28" ry="7" fill={FLOATIE[i % FLOATIE.length]} stroke="#3a2a2a" strokeWidth="1.2" />
                    <ellipse cx="30" cy="6" rx="16" ry="3" fill="rgba(0,0,0,0.25)" />
                    {[8, 22, 38, 52].map((x) => <rect key={x} x={x} y="3" width="4" height="10" fill="#fff" opacity="0.85" />)}
                  </svg>
                )}
                {scene.drinks && at.mode !== "drag" && <span aria-hidden className="pointer-events-none absolute bottom-[25%] right-[-10%] text-[max(10px,2.2cqw)] leading-none peluche-sip">🍸</span>}
                {at.mode === "perch" && box.w > 0 && (() => {
                  const sh = 0.085 * box.w * (p.scale ?? 1); // sprite height in px (8.5cqw)
                  const cw = sh * 1.7, ch = sh * 0.55;
                  const fx = (at.x / 100) * box.w, fy = (at.y / 100) * box.h;
                  return (
                    <span aria-hidden className="pointer-events-none absolute bottom-0 left-1/2 overflow-hidden" style={{ width: cw, height: ch, translate: "-50% 0", maskImage: "linear-gradient(to top, #000 62%, transparent)", WebkitMaskImage: "linear-gradient(to top, #000 62%, transparent)" }}>
                      <img src={scene.image} alt="" draggable={false} className="pixelated absolute max-w-none object-cover" style={{ width: box.w, height: box.h, left: -(fx - cw / 2), top: -(fy - ch) }} />
                    </span>
                  );
                })()}
                {at.splash > 0 && now - at.splash < 1500 && (
                  <span key={at.splash} aria-hidden className="peluche-splash pointer-events-none absolute bottom-[20%] left-1/2" />
                )}
              </span>
            </button>
          );
        })}
      </div>

      <form
        className="mx-auto grid max-w-3xl grid-cols-1 gap-2 px-4 pt-6 sm:grid-cols-[minmax(0,1fr)_auto] lg:max-w-[56rem]"
        onSubmit={(e) => {
          e.preventDefault();
          if (!pass) { const pw = passInput.trim(); if (pw) um.mutate({ data: { password: pw } }); return; }
          const v = prompt.trim(); if (v) m.mutate({ data: { prompt: v, place: scene.label, lang, password: pass, to: [...to] } });
        }}
      >
        {pass ? (<>
          <label htmlFor="peluche-prompt" className="sr-only">Say something to the plushies</label>
          <input
            id="peluche-prompt"
            value={prompt}
            maxLength={300}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={to.size === 0 ? (lang === "es" ? "Pregúntale lo que sea a los peluches…" : "Ask the plushies anything…")
              : (lang === "es" ? `Dile algo a ${plushies.filter((p) => to.has(p.id)).map((p) => p.name).join(" y ")}…` : `Say something to ${plushies.filter((p) => to.has(p.id)).map((p) => p.name).join(" & ")}…`)}
            className="min-w-0 border-2 border-foreground bg-card px-3 py-2 font-mono text-sm text-card-foreground outline-hidden focus:ring-3 focus:ring-ring"
          />
          <button type="submit" disabled={m.isPending || !prompt.trim()} className="w-full border-2 border-foreground bg-primary px-4 py-2 font-mono text-sm uppercase tracking-widest text-primary-foreground disabled:opacity-50">
            {m.isPending ? (lang === "es" ? "Pensando…" : "Thinking…") : lang === "es" ? "Dilo" : "Say it"}
          </button>
        </>) : (<>
          <label htmlFor="peluche-pass" className="sr-only">{lang === "es" ? "Di la palabra mágica para hablar con los peluches" : "Say the magic word to talk to the plushies"}</label>
          <div className="relative min-w-0">
            <Lock aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="peluche-pass"
              type="password"
              autoComplete="off"
              value={passInput}
              maxLength={200}
              onChange={(e) => setPassInput(e.target.value)}
              placeholder={lang === "es" ? "Di la palabra mágica para hablar con los peluches" : "Say the magic word to talk to the plushies"}
              aria-invalid={um.data?.ok === false || undefined}
              aria-describedby={um.data?.ok === false ? "peluche-pass-err" : undefined}
              className="w-full min-w-0 border-2 border-foreground bg-card py-2 pl-9 pr-3 font-mono text-sm text-card-foreground outline-hidden focus:ring-3 focus:ring-ring"
            />
          </div>
          <button type="submit" disabled={um.isPending || !passInput.trim()} className="w-full border-2 border-foreground bg-primary px-4 py-2 font-mono text-sm uppercase tracking-widest text-primary-foreground disabled:opacity-50">
            {um.isPending ? (lang === "es" ? "Revisando…" : "Checking…") : lang === "es" ? "Desbloquear" : "Unlock"}
          </button>
        </>)}
        <p className="order-last self-center text-center font-mono text-[11px] text-muted-foreground sm:order-none sm:text-left">{lang === "es" ? "Pasa el mouse o toca un peluche para oírlo. Arrástralos al agua, las tinas o las resbaladillas." : "Hover or tap a plushie to hear it. Drag them into water, tubs or slides."}</p>
          <button type="button" onClick={() => setShowLog((v) => !v)} aria-expanded={showLog} aria-controls="peluche-log"
            className="w-full border-2 border-foreground bg-card px-4 py-2 font-mono text-sm uppercase tracking-widest text-card-foreground hover:bg-muted">
            {lang === "es" ? "Transcripción" : "Transcript"}
          </button>
          {pass && (<>
          <div role="group" aria-label={lang === "es" ? "¿Con quién hablas?" : "Who are you talking to?"} className="order-last flex flex-wrap items-center gap-1.5 pt-1 font-mono text-[11px] sm:col-span-2 lg:flex-nowrap lg:justify-between lg:whitespace-nowrap">
            <span className="mr-1 uppercase tracking-widest text-muted-foreground">{lang === "es" ? "Para:" : "To:"}</span>
            {(() => {
              const chip = (on: boolean) => `flex items-center gap-1 border-2 px-2 py-0.5 transition-colors ${on ? "border-foreground bg-primary text-primary-foreground shadow-[2px_2px_0_0_var(--foreground)]" : "border-foreground/40 bg-card text-muted-foreground hover:border-foreground hover:text-foreground"}`;
              return (<>
                <button type="button" aria-pressed={to.size === 0} onClick={() => setTo(new Set())} className={chip(to.size === 0)}>
                  {lang === "es" ? "Todos" : "Everyone"}
                </button>
                {plushies.map((p) => (
                  <button key={p.id} type="button" aria-pressed={to.has(p.id)} onClick={() => toggleTo(p.id)} title={`${p.name} the ${p.species}`} className={chip(to.has(p.id))}>
                    <img src={p.sprite} alt="" className="pixelated h-4 w-4 object-contain" />{p.name}
                  </button>
                ))}
              </>);
            })()}
          </div>
          </>)}
      </form>
      {showLog && (
        <aside id="peluche-log" aria-label={lang === "es" ? "Transcripción" : "Transcript"}
          className="fixed inset-y-3 right-3 z-[500] flex w-[min(22rem,calc(100vw-1.5rem))] flex-col border-2 border-foreground bg-card font-mono text-card-foreground shadow-[4px_4px_0_0_var(--foreground)]">
          <div className="flex items-center justify-between border-b-2 border-dashed border-foreground px-3 py-2">
            <h2 className="text-xs uppercase tracking-[0.25em]">{lang === "es" ? "Transcripción" : "Transcript"}</h2>
            <button type="button" onClick={() => setShowLog(false)} aria-label={lang === "es" ? "Cerrar" : "Close"} className="p-1 hover:bg-muted"><X className="size-4" /></button>
          </div>
          <ol className="flex-1 space-y-2 overflow-y-auto px-3 py-3 text-xs leading-snug">
            {[...log].reverse().map((e, k) => {
              const pl = plushies.find((q) => q.id === e.id);
              return (
                <li key={log.length - k} className={`flex gap-2 border-b border-dotted border-muted-foreground/40 pb-2 ${e.muted ? "opacity-40 grayscale" : ""}`} title={e.muted ? (lang === "es" ? "Silenciado" : "Muted") : undefined} data-muted={e.muted || undefined}>
                  {pl && <img src={pl.sprite} alt="" className="pixelated h-6 w-6 shrink-0 object-contain" />}
                  <div className="min-w-0">
                    <div className="flex justify-between gap-2"><b>{pl?.name}</b><span className="text-muted-foreground">{new Date(e.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span></div>
                    <p>{t(e.text)}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </aside>
      )}
      {!pass && um.data?.ok === false && <p id="peluche-pass-err" role="alert" className="pt-2 text-center font-mono text-xs text-muted-foreground">{um.data.locked ? (lang === "es" ? "Demasiados intentos. Espera 10 minutos e intenta otra vez." : "Too many tries. Wait 10 minutes and try again.") : lang === "es" ? "Esa no es la palabra mágica." : "That's not the magic word."}</p>}
      {pass && m.data?.error && !m.data.locked && <p className="pt-2 text-center font-mono text-xs text-muted-foreground">{m.data.error}</p>}

    </main>
  );
}
