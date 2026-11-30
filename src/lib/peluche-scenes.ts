// Places for the peluche playground. Zones are in % of the scene (x left→right, y top→bottom),
// marking where a plushie's feet land. Edit `favorites` / `favoriteLine` to change who loves each place.
import cdmx from "@/assets/peluche/scene-cdmx.jpg";
import kyoto from "@/assets/peluche/scene-kyoto.jpg";
import shibuya from "@/assets/peluche/scene-shibuya.jpg";
import sweden from "@/assets/peluche/scene-sweden.jpg";
import rio from "@/assets/peluche/scene-rio.jpg";
import china from "@/assets/peluche/scene-china.jpg";
import shanghai from "@/assets/peluche/scene-shanghai.jpg";
import beijing from "@/assets/peluche/scene-beijing.jpg";
import sf from "@/assets/peluche/scene-sf.jpg";
import yacht from "@/assets/peluche/scene-yacht.jpg";
import playground from "@/assets/peluche/scene-playground.jpg";
import onsen from "@/assets/peluche/scene-onsen.jpg";
import juarez from "@/assets/peluche/scene-juarez.jpg";
import seoul from "@/assets/peluche/scene-seoul.jpg";
import shanghaiNight from "@/assets/peluche/scene-shanghai-night.jpg";
import beijingNight from "@/assets/peluche/scene-beijing-night.jpg";
import chinaNight from "@/assets/peluche/scene-china-night.jpg";
import kyotoNight from "@/assets/peluche/scene-kyoto-night.jpg";
import onsenNight from "@/assets/peluche/scene-onsen-night.jpg";
import rioNight from "@/assets/peluche/scene-rio-night.jpg";
import yachtNight from "@/assets/peluche/scene-yacht-night.jpg";
import sfNight from "@/assets/peluche/scene-sf-night.jpg";
import cdmxNight from "@/assets/peluche/scene-cdmx-night.jpg";
import playgroundNight from "@/assets/peluche/scene-playground-night.jpg";
import shibuyaDay from "@/assets/peluche/scene-shibuya-day.jpg";
import seoulDay from "@/assets/peluche/scene-seoul-day.jpg";
import swedenDay from "@/assets/peluche/scene-sweden-day.jpg";
import type { PlushId } from "./peluche";

export type Rect = { x1: number; y1: number; x2: number; y2: number };
export type Zone =
  | { kind: "water"; rect: Rect }
  | { kind: "tub"; rect: Rect }
  | { kind: "slide"; rect: Rect; from: { x: number; y: number }; to: { x: number; y: number }; tunnel?: boolean }
  | { kind: "swing"; rect: Rect; seat: { x: number; y: number } };

export type Ambient = "petals" | "jacaranda" | "snow" | "aurora" | "rain" | "neon" | "leaves" | "steam" | "mist" | "glow" | "sparkle" | "pixels" | "sunbeam" | "grass" | "candles" | "patrons" | "maple";

export type Scene = {
  id: string;
  label: string;
  image: string;
  walk: Rect;
  zones: Zone[];
  favorites: PlushId[] | "all";
  /** If set, plushies start the scene soaking in tubs at these spots (%). */
  /** Plushies dropped in water keep swimming around inside it. */
  swim?: boolean;
  /** Lightweight looping motion drawn over the picture. */
  ambient: Ambient[];
  /** Everyone holds a drink here. */
  drinks?: boolean;
  soakSpots?: { x: number; y: number }[];
  /** The same picture at the other time of day (scene-<id>-night.jpg / -day.jpg). */
  alt?: { night?: string; day?: string };
  /** Where plushies can perch (trees, mountains) and where the sky is, in % of the picture. See peluche-terrain.ts. */
  terrain?: { sky?: number; trees?: Rect[]; leafMax?: number; leafTex?: number; leaves?: ("green" | "blossom" | "autumn" | "pine")[]; waterByColor?: false; waterBelow?: number };
  favoriteLine: Partial<Record<PlushId, string>>;
};

const ALL: PlushId[] = ["tiger-piggy", "crab-piggy", "penguin", "miffy", "capybara", "seal", "big-penpen", "capychu"];

export const scenes: Scene[] = [
  {
    id: "shanghai", alt: { night: shanghaiNight }, label: "Shanghai, China", image: shanghai, ambient: [],
    terrain: { sky: 38, leaves: ["green"], trees: [{ x1: 12, y1: 36, x2: 30, y2: 62 }, { x1: 80, y1: 12, x2: 96, y2: 50 }] },
    walk: { x1: 24, y1: 70, x2: 76, y2: 94 },
    zones: [{ kind: "water", rect: { x1: 18, y1: 40, x2: 88, y2: 47 } }],
    favorites: ["tiger-piggy", "penguin"],
    favoriteLine: {
      "tiger-piggy": "Shanghai skyline + me = the most iconic photo ever taken.",
      penguin: "Dumplings! Do they have fish dumplings?!",
    },
  },
  {
    id: "beijing", alt: { night: beijingNight }, label: "Beijing, China", image: beijing, ambient: [],
    terrain: { sky: 22, leaves: ["green"], trees: [{ x1: 0, y1: 0, x2: 22, y2: 40 }, { x1: 72, y1: 4, x2: 100, y2: 42 }, { x1: 25, y1: 28, x2: 76, y2: 40 }] },
    walk: { x1: 28, y1: 62, x2: 72, y2: 94 },
    zones: [],
    favorites: ["crab-piggy", "big-penpen"],
    favoriteLine: {
      "crab-piggy": "Red walls, red lanterns, red me. Beijing gets it.",
      "big-penpen": "Peking duck AND tanghulu?! Group hug for Beijing!",
    },
  },
  {
    id: "china", alt: { night: chinaNight }, terrain: { sky: 50, waterBelow: 45, trees: [{ x1: 0, y1: 0, x2: 100, y2: 100 }], leafMax: 125 }, ambient: ["leaves"], label: "Huangshan, China", image: china,
    walk: { x1: 38, y1: 48, x2: 82, y2: 82 },
    zones: [{ kind: "water", rect: { x1: 6, y1: 52, x2: 30, y2: 98 } }],
    favorites: ["miffy", "penguin"],
    favoriteLine: {
      penguin: "GREEN! EVERYTHING IS GREEN! Best. Day. Ever.",
      miffy: "So green and so many hills to slide down! Wiiiiiii!!",
    },
  },
  {
    id: "shibuya", alt: { day: shibuyaDay }, terrain: { leaves: ["green"], trees: [{ x1: 18, y1: 45, x2: 36, y2: 76 }, { x1: 68, y1: 46, x2: 82, y2: 72 }, { x1: 86, y1: 55, x2: 100, y2: 92 }, { x1: 0, y1: 68, x2: 10, y2: 100 }, { x1: 40, y1: 18, x2: 50, y2: 40 }] }, ambient: [], label: "Shibuya, Tokyo", image: shibuya,
    walk: { x1: 10, y1: 66, x2: 90, y2: 95 },
    zones: [],
    favorites: ["capybara", "tiger-piggy"],
    favoriteLine: {
      capybara: "Shibuya! I ran these clerbs in '82. Shook my ass till sunrise.",
      "tiger-piggy": "My billboard is up there somewhere. I'm VERY famous here.",
    },
  },
  {
    id: "kyoto", alt: { night: kyotoNight }, terrain: { trees: [{ x1: 0, y1: 0, x2: 20, y2: 25 }, { x1: 28, y1: 3, x2: 46, y2: 36 }, { x1: 80, y1: 0, x2: 100, y2: 16 }, { x1: 0, y1: 68, x2: 30, y2: 100 }, { x1: 84, y1: 58, x2: 100, y2: 100 }] }, ambient: ["petals"], label: "Kyoto River", image: kyoto,
    walk: { x1: 15, y1: 45, x2: 90, y2: 62 },
    zones: [{ kind: "water", rect: { x1: 0, y1: 68, x2: 32, y2: 100 } }],
    favorites: "all",
    favoriteLine: {
      "tiger-piggy": "Kyoto is SO me. I basically own a temple here.",
      "crab-piggy": "The cherry blossoms are pink like ME. Coincidence? No.",
      penguin: "Kyoto! Do they have green tea fish sticks?",
      miffy: "Spring in Kyoto! Look at me: Wiiiiiii!!",
      capybara: "I meditated here in '79. Then I went to the clerb.",
      seal: "Everyone is so happy here. Me too!",
    },
  },
  {
    id: "onsen", alt: { night: onsenNight }, terrain: { trees: [{ x1: 0, y1: 0, x2: 100, y2: 18 }, { x1: 0, y1: 0, x2: 10, y2: 100 }, { x1: 91, y1: 0, x2: 100, y2: 100 }] }, ambient: ["steam", "maple"], label: "Hirayu, Takayama", image: onsen,
    walk: { x1: 25, y1: 28, x2: 75, y2: 40 },
    zones: [
      { kind: "tub", rect: { x1: 28, y1: 44, x2: 72, y2: 90 } },
      { kind: "tub", rect: { x1: 9, y1: 17, x2: 24, y2: 38 } },
      { kind: "tub", rect: { x1: 3, y1: 42, x2: 18, y2: 60 } },
      { kind: "tub", rect: { x1: 1, y1: 70, x2: 17, y2: 88 } },
      { kind: "tub", rect: { x1: 80, y1: 27, x2: 95, y2: 46 } },
      { kind: "tub", rect: { x1: 84, y1: 58, x2: 99, y2: 76 } },
    ],
    // where each plushie starts soaking (order of the cast), all inside a tub
    soakSpots: [
      { x: 40, y: 74 }, { x: 53, y: 72 }, { x: 14, y: 35 }, { x: 7.5, y: 56 }, { x: 64, y: 74 }, { x: 89, y: 39 }, { x: 48, y: 88 },
    ],
    favorites: ["capybara"],
    favoriteLine: { capybara: "Ahh, hot water and tangerines. This is the capybara way. I am home." },
  },
  {
    id: "seoul", alt: { day: seoulDay }, terrain: { leaves: ["green"], trees: [{ x1: 0, y1: 58, x2: 16, y2: 100 }, { x1: 86, y1: 45, x2: 100, y2: 100 }, { x1: 58, y1: 80, x2: 100, y2: 100 }] }, ambient: ["neon"], label: "Myeongdong, Seoul", image: seoul,
    walk: { x1: 10, y1: 68, x2: 90, y2: 95 },
    zones: [],
    favorites: ["tiger-piggy", "crab-piggy"],
    favoriteLine: {
      "tiger-piggy": "WONHO! Wonho is my best friend. He texts me every day. (He does not.)",
      "crab-piggy": "Wonho is cute... but I'm cuter. And smaller. Look at me.",
    },
  },
  {
    id: "rio", alt: { night: rioNight }, terrain: { sky: 22, leaves: ["green"], trees: [{ x1: 0, y1: 4, x2: 100, y2: 34 }] }, ambient: ["sparkle"], label: "Rio de Janeiro, Brazil", image: rio,
    walk: { x1: 12, y1: 45, x2: 88, y2: 66 },
    zones: [{ kind: "water", rect: { x1: 0, y1: 70, x2: 100, y2: 100 } }],
    favorites: ["tiger-piggy", "crab-piggy"],
    favoriteLine: {
      "tiger-piggy": "THE BEACH! It reminds me of Colombia. ¡Qué chimba!",
      "crab-piggy": "Beach day! Just like home in Mexico. ¡Órale!",
    },
  },
  {
    id: "sweden", alt: { day: swedenDay }, terrain: { waterByColor: false, sky: 26, trees: [{ x1: 0, y1: 0, x2: 26, y2: 100 }, { x1: 0, y1: 0, x2: 100, y2: 36 }, { x1: 76, y1: 18, x2: 100, y2: 46 }, { x1: 0, y1: 72, x2: 48, y2: 100 }] }, ambient: ["snow"], label: "Northern Sweden", image: sweden,
    walk: { x1: 15, y1: 40, x2: 62, y2: 80 },
    zones: [{ kind: "water", rect: { x1: 74, y1: 60, x2: 100, y2: 100 } }],
    favorites: ["seal"],
    favoriteLine: { seal: "Snow and aurora lights! This is my favorite place in the whole world." },
  },
  {
    id: "yacht", alt: { night: yachtNight }, terrain: { sky: 7 }, ambient: ["sparkle"], label: "The Bahamas", image: yacht,
    walk: { x1: 25, y1: 32, x2: 75, y2: 52 },
    zones: [{ kind: "water", rect: { x1: 0, y1: 70, x2: 100, y2: 100 } }],
    swim: true,
    favorites: ["penguin", "big-penpen"],
    favoriteLine: { "big-penpen": "So many fish! I'll share with everyone!", penguin: "So. Many. Fish. Fish sticks in the making!!" },
  },
  {
    id: "sf", alt: { night: sfNight }, label: "San Francisco, California", image: sf, ambient: [],
    terrain: { sky: 14, leaves: ["green"], trees: [{ x1: 0, y1: 52, x2: 26, y2: 100 }, { x1: 84, y1: 34, x2: 100, y2: 100 }, { x1: 26, y1: 36, x2: 84, y2: 56 }] },
    walk: { x1: 22, y1: 70, x2: 80, y2: 92 },
    zones: [{ kind: "water", rect: { x1: 12, y1: 16, x2: 100, y2: 30 } }],
    favorites: "all",
    favoriteLine: {
      capybara: "Our new home! I hear the clerbs here are LEGENDARY.",
      miffy: "So many hills to roll down! Wiiiiiii!!",
      capychu: "Golden Gate Bridge! Oops, I meant: I pity the fool!",
    },
  },
  {
    id: "cdmx", alt: { night: cdmxNight }, terrain: { trees: [{ x1: 0, y1: 0, x2: 100, y2: 35 }, { x1: 0, y1: 0, x2: 25, y2: 100 }, { x1: 80, y1: 0, x2: 100, y2: 70 }, { x1: 0, y1: 85, x2: 40, y2: 100 }] }, ambient: ["jacaranda"], label: "Parque México, CDMX", image: cdmx,
    walk: { x1: 20, y1: 40, x2: 55, y2: 90 },
    zones: [{ kind: "water", rect: { x1: 58, y1: 62, x2: 93, y2: 92 } }],
    favorites: [], favoriteLine: {},
  },
  {
    id: "playground", alt: { night: playgroundNight }, terrain: { trees: [{ x1: 0, y1: 0, x2: 14, y2: 100 }, { x1: 0, y1: 0, x2: 100, y2: 14 }, { x1: 86, y1: 0, x2: 100, y2: 100 }, { x1: 0, y1: 84, x2: 100, y2: 100 }], leafMax: 120, leaves: ["green"] }, ambient: ["sunbeam", "grass"], label: "Davis, California", image: playground,
    walk: { x1: 30, y1: 55, x2: 75, y2: 92 },
    zones: [
      { kind: "slide", rect: { x1: 8, y1: 10, x2: 24, y2: 55 }, from: { x: 18, y: 22 }, to: { x: 14, y: 54 }, tunnel: true },
      { kind: "swing", rect: { x1: 8, y1: 58, x2: 17, y2: 80 }, seat: { x: 13, y: 76 } },
      { kind: "swing", rect: { x1: 17, y1: 58, x2: 26, y2: 80 }, seat: { x: 21, y: 76 } },
      { kind: "slide", rect: { x1: 45, y1: 5, x2: 56, y2: 45 }, from: { x: 50, y: 14 }, to: { x: 50, y: 46 } },
      { kind: "slide", rect: { x1: 76, y1: 15, x2: 94, y2: 47 }, from: { x: 80, y: 24 }, to: { x: 89, y: 47 } },
    ],
    favorites: ["miffy"],
    favoriteLine: { miffy: "SO MANY SLIDES!!! Look at me: Wiiiiiii!!" },
  },
  {
    id: "juarez", ambient: ["candles", "patrons"], drinks: true, label: "Kentucky Club, Ciudad Juárez", image: juarez,
    walk: { x1: 15, y1: 62, x2: 85, y2: 90 },
    zones: [],
    favorites: "all",
    favoriteLine: {
      "tiger-piggy": "The margarita was invented HERE. For me, basically. I was the first customer.",
      "crab-piggy": "¡Salud! Extra salt on the rim, like my personality.",
      penguin: "Is there a green margarita? Extra lime please!",
      miffy: "Can I slide down the bar? Look at me: Wiiiiiii!!",
      capybara: "I drank here in '48. Then I went to the clerb next door.",
      seal: "Cheers, everyone! I love you all so much.",
      "big-penpen": "Big margarita, big hugs! Salud!",
    },
  },

];
// The order of the place buttons (Shanghai first).
const ORDER = ["shanghai", "beijing", "china", "shibuya", "kyoto", "onsen", "seoul", "rio", "sweden", "yacht", "sf", "cdmx", "playground", "juarez"];
scenes.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));

export const zoneAt = (s: Scene, x: number, y: number) =>
  s.zones.find((z) => x >= z.rect.x1 && x <= z.rect.x2 && y >= z.rect.y1 && y <= z.rect.y2);

export const isFavorite = (s: Scene, id: PlushId) => s.favorites === "all" || s.favorites.includes(id);
export { ALL };
