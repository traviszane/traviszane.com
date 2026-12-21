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
import enoden from "@/assets/peluche/vehicles/enoden.png";
import xolo1 from "@/assets/peluche/critters/xolo-1.png";
import xolo2 from "@/assets/peluche/critters/xolo-2.png";
import xolo3 from "@/assets/peluche/critters/xolo-3.png";
import skel1 from "@/assets/peluche/critters/skel-1.png";
import skel2 from "@/assets/peluche/critters/skel-2.png";
import skel3 from "@/assets/peluche/critters/skel-3.png";
import axo1 from "@/assets/peluche/critters/axo-1.png";
import axo2 from "@/assets/peluche/critters/axo-2.png";
import axo3 from "@/assets/peluche/critters/axo-3.png";
import type { PlushId } from "./peluche";
import type { Genre } from "./peluche-music";

// Pictures for the newer places: scene-<id>.jpg (day) and scene-<id>-night.jpg, plus a small menu thumbnail.
const PICS = import.meta.glob("../assets/peluche/scene-*.jpg", { eager: true, import: "default" }) as Record<string, string>;
const THUMBS = import.meta.glob("../assets/peluche/thumbs/*.jpg", { eager: true, import: "default" }) as Record<string, string>;
const pic = (name: string) => PICS[`../assets/peluche/scene-${name}.jpg`] ?? "";
export const thumbOf = (s: Scene) => THUMBS[`../assets/peluche/thumbs/${s.id}.jpg`] ?? s.image;

export type Rect = { x1: number; y1: number; x2: number; y2: number };
export type Zone =
  | { kind: "water"; rect: Rect }
  | { kind: "tub"; rect: Rect }
  | { kind: "slide"; rect: Rect; from: { x: number; y: number }; to: { x: number; y: number }; tunnel?: boolean }
  | { kind: "swing"; rect: Rect; seat: { x: number; y: number } };

export type Ambient = "confetti" | "petals" | "jacaranda" | "snow" | "aurora" | "rain" | "neon" | "leaves" | "steam" | "mist" | "glow" | "sparkle" | "pixels" | "sunbeam" | "grass" | "candles" | "patrons" | "maple";

/** Which part of the stage-select menu a place is in. */
export type Section = "new" | "log" | "dream" | "home";

/** Motion read from the picture's own pixels (see PixelMotion). `test` picks which pixels move. */
export type FxLayer = {
  rects: Rect[];
  test: "blue" | "teal" | "river" | "ocean" | "foam" | "mist" | "leaves" | "palms" | "white" | "nightwater";
  kind: "ripple" | "flow" | "surf" | "sparkle" | "sway";
  dir?: [number, number]; amount?: number; speed?: number; freq?: number; grow?: number; erode?: number;
};
export type Fx = {
  layers?: FxLayer[];
  /** steam puffs (food stalls, hot tubs), in % */
  steam?: [number, number][];
  /** cars / bikes driving along an empty road */
  traffic?: { road: Rect; erase?: Rect[]; /** picture bits drawn back over passing vehicles */ front?: Rect[]; lanes: { y: number; dir: "l" | "r"; kinds: "cars" | "bikes" | "mixed" | "motos"; count: number; dur: number }[] };
  /** little birds hopping between these perches */
  birds?: [number, number][];
  /** little characters (sprites): feet at x,y and h tall, in % of the picture. `walk` = % they stroll to the right
   *  and back (they face their way), else they stay put and bob; `sip` tips them back for a drink now and then. */
  critters?: { src: string; x: number; y: number; h: number; walk?: number; dur?: number; delay?: number; sip?: boolean; flip?: boolean }[];
  /** a train sprite that crosses the picture now and then: wheels on `y`, `h` tall (% of the picture), once every `every` s;
   *  crossing `lights` blink while it passes and thin `front` strips (poles) stay drawn in front of it */
  train?: { src: string; y: number; h: number; every: number; lights?: [number, number][]; front?: Rect[] };
};

export type Scene = {
  id: string;
  label: string;
  section?: Section;
  /** IANA time zone of the place (for "Local Time"). */
  tz?: string;
  /** Party music style. */
  music?: Genre;
  fx?: Fx;
  /** where the "candles" ambient flickers (defaults to the Kentucky Club lamps) */
  candles?: [number, number][];
  /** Road trip: the plushies ride in a car (center x, top y, width in %) in its lane; tar seams rush by on the road (x from–to %) and one sign per stop (where each post ends) counts down the miles. */
  car?: { x: number; top: number; w: number; road: [number, number]; signs: { x: number; y: number }[] };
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
  /** Pool floaties: plushies dropped in the water ride an inflatable ring that drifts along this loop (picture %). */
  floatPath?: [number, number][];
  /** Ambient used instead of `ambient` once it is night (e.g. sunny days, rainy nights). */
  ambientNight?: Ambient[];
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
    id: "shanghai", section: "new", tz: "Asia/Shanghai", music: "guzheng", alt: { night: shanghaiNight }, label: "The Bund, Shanghai", image: shanghai, ambient: [],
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
    id: "beijing", section: "new", tz: "Asia/Shanghai", music: "beijing", alt: { night: beijingNight }, label: "Tiananmen, Beijing", image: beijing, ambient: [],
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
    id: "china", section: "new", tz: "Asia/Shanghai", music: "china", alt: { night: chinaNight }, terrain: { sky: 50, waterBelow: 45, trees: [{ x1: 0, y1: 0, x2: 100, y2: 100 }], leafMax: 125 }, ambient: ["leaves"], label: "Yellow Mountains, Huangshan", image: china,
    walk: { x1: 38, y1: 48, x2: 82, y2: 82 },
    zones: [{ kind: "water", rect: { x1: 6, y1: 52, x2: 30, y2: 98 } }],
    favorites: ["miffy", "penguin"],
    favoriteLine: {
      penguin: "GREEN! EVERYTHING IS GREEN! Best. Day. Ever.",
      miffy: "So green and so many hills to slide down! Wiiiiiii!!",
    },
  },
  {
    id: "shibuya", section: "new", tz: "Asia/Tokyo", music: "jpop", alt: { day: shibuyaDay }, terrain: { leaves: ["green"], trees: [{ x1: 18, y1: 45, x2: 36, y2: 76 }, { x1: 68, y1: 46, x2: 82, y2: 72 }, { x1: 86, y1: 55, x2: 100, y2: 92 }, { x1: 0, y1: 68, x2: 10, y2: 100 }, { x1: 40, y1: 18, x2: 50, y2: 40 }] }, ambient: [], label: "Shibuya Crossing, Tokyo", image: shibuya,
    walk: { x1: 10, y1: 66, x2: 90, y2: 95 },
    zones: [],
    favorites: ["capybara", "tiger-piggy"],
    favoriteLine: {
      capybara: "Shibuya! I ran these clerbs in '82. Shook my ass till sunrise.",
      "tiger-piggy": "My billboard is up there somewhere. I'm VERY famous here.",
    },
  },
  {
    id: "kyoto", section: "log", tz: "Asia/Tokyo", music: "koto", alt: { night: kyotoNight }, terrain: { trees: [{ x1: 0, y1: 0, x2: 20, y2: 25 }, { x1: 28, y1: 3, x2: 46, y2: 36 }, { x1: 80, y1: 0, x2: 100, y2: 16 }, { x1: 0, y1: 68, x2: 30, y2: 100 }, { x1: 84, y1: 58, x2: 100, y2: 100 }] }, ambient: ["petals"], label: "Kamo River, Kyoto", image: kyoto,
    walk: { x1: 15, y1: 45, x2: 90, y2: 62 },
    zones: [{ kind: "water", rect: { x1: 0, y1: 68, x2: 32, y2: 100 } }],
    favorites: "all",
    favoriteLine: {
      "tiger-piggy": "Remember biking along the river? I was in front. Obviously.",
      penguin: "I biked the whole way! The cherry blossoms smelled like… not fish. Still nice.",
      capychu: "Kyoto bike gang! I pity the fool who wasn't on a bike!",
      "crab-piggy": "I was totally on that bike ride too. I was… in the basket. Hiding.",
      capybara: "I was there. Spiritually. Also in '79.",
      "big-penpen": "The little old train through the green fields! Just like a storybook. I was there! (I was not there.)",
      miffy: "The Game Boys came all the way from China! Can I play first?",
      seal: "The river boat ride was so peaceful. I napped. Then I napped again.",
    },
  },
  {
    id: "onsen", section: "log", tz: "Asia/Tokyo", music: "onsen", alt: { night: onsenNight }, terrain: { trees: [{ x1: 0, y1: 0, x2: 100, y2: 18 }, { x1: 0, y1: 0, x2: 10, y2: 100 }, { x1: 91, y1: 0, x2: 100, y2: 100 }] }, ambient: ["steam", "maple"], label: "Hirayu Onsen, Takayama", image: onsen,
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
    favorites: ["capybara", "penguin", "miffy"],
    favoriteLine: {
      capybara: "A private onsen just for us. Hot water, tangerines… this is the capybara way. I am home.",
      penguin: "We hiked through the snow to a frozen waterfall. Now: hot bath. Then snacks. Fish snacks?",
      miffy: "Can we get the little Japanese snacks from the shop again? All of them? Wiiiiii!!",
    },
  },
  {
    id: "seoul", section: "log", tz: "Asia/Seoul", music: "kpop", alt: { day: seoulDay }, terrain: { leaves: ["green"], trees: [{ x1: 0, y1: 58, x2: 16, y2: 100 }, { x1: 86, y1: 45, x2: 100, y2: 100 }, { x1: 58, y1: 80, x2: 100, y2: 100 }] }, ambient: ["neon"], label: "Myeongdong, Seoul", image: seoul,
    walk: { x1: 10, y1: 68, x2: 90, y2: 95 },
    zones: [],
    favorites: ["tiger-piggy", "crab-piggy", "seal", "miffy", "penguin"],
    favoriteLine: {
      "tiger-piggy": "WONHO! Wonho is my best friend. He texts me every day. (He does not.)",
      "crab-piggy": "Wonho is cute... but I'm cuter. And smaller. Look at me.",
      seal: "Mijael ordered everything in Korean! I just smiled and said 'ne' a lot.",
      miffy: "The light show on the river, then skincare shopping. My face is SO glowy now!",
      penguin: "Korean BBQ, a hike, then more Korean BBQ. Perfect day.",
    },
  },
  {
    id: "rio", section: "log", tz: "America/Sao_Paulo", music: "funk", alt: { night: rioNight }, terrain: { sky: 22, leaves: ["green"], trees: [{ x1: 0, y1: 4, x2: 100, y2: 34 }] }, ambient: ["sparkle"], label: "Copacabana, Rio de Janeiro", image: rio,
    walk: { x1: 12, y1: 45, x2: 88, y2: 66 },
    zones: [{ kind: "water", rect: { x1: 0, y1: 70, x2: 100, y2: 100 } }],
    favorites: ["tiger-piggy", "crab-piggy", "capybara", "capychu"],
    favoriteLine: {
      "tiger-piggy": "Carnaval with Thomas and Justin! I was the best-dressed one. Obviously.",
      "crab-piggy": "Caipirinhas in the park, caipirinhas on the beach… saúde!",
      capybara: "A party on top of a mountain? I've been training for this since '82.",
      capychu: "So many tall, handsome men… I pity the fool who doesn't dance!",
    },
  },
  {
    id: "sweden", section: "dream", tz: "Europe/Stockholm", music: "nordic", alt: { day: swedenDay }, terrain: { waterByColor: false, sky: 26, trees: [{ x1: 0, y1: 0, x2: 26, y2: 100 }, { x1: 0, y1: 0, x2: 100, y2: 36 }, { x1: 76, y1: 18, x2: 100, y2: 46 }, { x1: 0, y1: 72, x2: 48, y2: 100 }] }, ambient: ["snow"], label: "Lapland, Northern Sweden", image: sweden,
    walk: { x1: 15, y1: 40, x2: 62, y2: 80 },
    zones: [{ kind: "water", rect: { x1: 74, y1: 60, x2: 100, y2: 100 } }],
    favorites: ["seal", "big-penpen", "tiger-piggy"],
    favoriteLine: {
      seal: "Snow and aurora lights! This is my favorite place in the whole world.",
      "big-penpen": "Travis saw these lights back in 2016. This time we ALL go. Group hug under the aurora!",
      "tiger-piggy": "The northern lights are just copying my stripes. I'm flattered.",
    },
  },
  {
    id: "yacht", section: "dream", tz: "America/Nassau", music: "calypso", alt: { night: yachtNight }, terrain: { sky: 7 }, ambient: ["sparkle"], label: "Yacht, The Bahamas", image: yacht,
    walk: { x1: 25, y1: 32, x2: 75, y2: 52 },
    zones: [{ kind: "water", rect: { x1: 0, y1: 70, x2: 100, y2: 100 } }],
    swim: true,
    favorites: ["tiger-piggy", "crab-piggy", "penguin", "big-penpen"],
    favoriteLine: {
      "tiger-piggy": "Welcome to the Bahamas, where I am from. I was born on this yacht. True story.",
      "crab-piggy": "I'm flying back to the Bahamas next week. For business. Bahamas business.",
      "big-penpen": "So many fish! I'll share with everyone!",
      penguin: "So. Many. Fish. Fish sticks in the making!!",
    },
  },
  {
    id: "sf", section: "home", tz: "America/Los_Angeles", music: "house", alt: { night: sfNight }, label: "Alamo Square, San Francisco", image: sf, ambient: [],
    terrain: { sky: 14, leaves: ["green"], trees: [{ x1: 0, y1: 52, x2: 26, y2: 100 }, { x1: 84, y1: 34, x2: 100, y2: 100 }, { x1: 26, y1: 36, x2: 84, y2: 56 }] },
    walk: { x1: 22, y1: 70, x2: 80, y2: 92 },
    zones: [{ kind: "water", rect: { x1: 12, y1: 16, x2: 100, y2: 30 } }],
    favorites: "all",
    favoriteLine: {
      capybara: "Our new home! I hear the clerbs here are LEGENDARY.",
      seal: "Our future home! Mijael styling the rich and famous, Travis signing his books down the street.",
      "tiger-piggy": "Mijael's clients will all be famous. Not as famous as me, but close.",
      miffy: "So many hills to roll down! Wiiiiiii!!",
      capychu: "Golden Gate Bridge! Oops, I meant: I pity the fool!",
      "crab-piggy": "Fog for breakfast, sourdough for lunch, and the painted ladies all day. Fancy, like me.",
      penguin: "Chilly breeze! Finally a city that dresses for my weather.",
      "big-penpen": "So many hills! Big hug at the top of every single one.",
    },
  },
  {
    id: "cdmx", section: "home", tz: "America/Mexico_City", music: "cumbia", alt: { night: cdmxNight }, terrain: { trees: [{ x1: 0, y1: 0, x2: 100, y2: 35 }, { x1: 0, y1: 0, x2: 25, y2: 100 }, { x1: 80, y1: 0, x2: 100, y2: 70 }, { x1: 0, y1: 85, x2: 40, y2: 100 }] }, ambient: ["jacaranda"], label: "Parque México, Mexico City", image: cdmx,
    walk: { x1: 20, y1: 40, x2: 55, y2: 90 },
    zones: [{ kind: "water", rect: { x1: 58, y1: 62, x2: 93, y2: 92 } }],
    favorites: ["miffy", "penguin", "capybara"],
    favoriteLine: {
      miffy: "Shiba Inu spotted! No wait, that's a squirrel. No wait, it IS a Shiba!",
      penguin: "Our Sunday walk! Let's count the Shiba Inus. I'm at three.",
      capybara: "I count Shibas here every Sunday. My record is eleven.",
    },
  },
  {
    id: "playground", section: "home", tz: "America/Los_Angeles", music: "jazz", alt: { night: playgroundNight }, terrain: { trees: [{ x1: 0, y1: 0, x2: 14, y2: 100 }, { x1: 0, y1: 0, x2: 100, y2: 14 }, { x1: 86, y1: 0, x2: 100, y2: 100 }, { x1: 0, y1: 84, x2: 100, y2: 100 }], leafMax: 120, leaves: ["green"] }, ambient: ["sunbeam", "grass"], label: "Sycamore Park, Davis", image: playground,
    walk: { x1: 30, y1: 55, x2: 75, y2: 92 },
    zones: [
      { kind: "slide", rect: { x1: 8, y1: 8, x2: 24, y2: 52 }, from: { x: 19, y: 15 }, to: { x: 14.5, y: 50 }, tunnel: true },
      { kind: "swing", rect: { x1: 8, y1: 58, x2: 17, y2: 80 }, seat: { x: 13.18, y: 74.6 } },
      { kind: "swing", rect: { x1: 17, y1: 58, x2: 26, y2: 80 }, seat: { x: 20.78, y: 74.6 } },
      { kind: "slide", rect: { x1: 45, y1: 5, x2: 56, y2: 44 }, from: { x: 50.5, y: 13 }, to: { x: 50.5, y: 44 } },
      { kind: "slide", rect: { x1: 76, y1: 14, x2: 94, y2: 45 }, from: { x: 80, y: 22 }, to: { x: 90, y: 44 } },
    ],
    favorites: ["miffy", "seal", "crab-piggy"],
    favoriteLine: {
      miffy: "SO MANY SLIDES!!! Look at me: Wiiiiiii!!",
      seal: "Travis grew up here! Imagine tiny Travis on these swings.",
      "crab-piggy": "Weird that Nan and Nolan aren't out here drinking wine, right?",
    },
  },
  {
    id: "juarez", section: "home", tz: "America/Ciudad_Juarez", music: "norteno", ambient: ["candles", "patrons"], drinks: true, label: "Kentucky Club, Ciudad Juárez", image: juarez,
    walk: { x1: 15, y1: 62, x2: 85, y2: 90 },
    zones: [],
    favorites: "all",
    favoriteLine: {
      "tiger-piggy": "The margarita was invented HERE. For me, basically. I was the first customer.",
      "crab-piggy": "Travis tried the original margarita here and fell in love. Extra salt on the rim, like my personality.",
      penguin: "Is there a green margarita? Extra lime please!",
      miffy: "Can I slide down the bar? Look at me: Wiiiiiii!!",
      capybara: "I drank here in '48. Then I went to the clerb next door.",
      seal: "Mijael grew up right here in Juárez! Cheers to the hometown!",
      "big-penpen": "Big margarita, big hugs! Salud!",
      capychu: "Original margarita, original me. I pity the fool who skips the salt!",
    },
  },

];
// The newer places all follow the same pattern: scene-<id>.jpg + scene-<id>-night.jpg.
type PlaceRest = Omit<Scene, "id" | "label" | "image" | "section" | "tz" | "music" | "alt">;
const place = (id: string, label: string, section: Section, tz: string, music: Genre, rest: PlaceRest): Scene => {
  const night = pic(`${id}-night`);
  return { id, label, section, tz, music, image: pic(id), ...(night ? { alt: { night } } : {}), ...rest };
};
const MX = "America/Mexico_City";
const r = (x1: number, y1: number, x2: number, y2: number): Rect => ({ x1, y1, x2, y2 });
/** white clouds in the sky band (top `to` %) drift slowly sideways */
const clouds = (to: number, x1 = 0, x2 = 100): FxLayer => ({ rects: [r(x1, 0, x2, to)], test: "white", grow: 1, kind: "flow", dir: [1, 0], amount: 2.5, speed: 0.015 });

scenes.push(
  place("mazamitla", "Main Square, Mazamitla", "log", MX, "mazamitla", {
    ambient: ["sunbeam"], ambientNight: ["rain"], terrain: { sky: 12, leaves: ["pine"], trees: [r(0, 0, 100, 24)] },
    walk: r(18, 62, 82, 90), zones: [],
    fx: { layers: [clouds(14), { rects: [r(0, 10, 100, 26)], test: "mist", grow: 2, kind: "flow", dir: [1, 0.03], amount: 2.5, speed: 0.04 }] },
    favorites: ["penguin", "seal", "capybara"],
    favoriteLine: {
      penguin: "Wooden cabins, pine trees, and a burger upstairs. Cozy level: maximum.",
      seal: "A wedding in the mountains! Even the rain came to celebrate.",
      capybara: "Mazamitla, the Switzerland of Mexico. I yodeled here in '64.",
    },
  }),
  place("guadalajara", "Cathedral, Guadalajara", "log", MX, "mariachi", {
    ambient: ["confetti"], terrain: {},
    walk: r(20, 76, 85, 94), zones: [{ kind: "water", rect: r(43, 64, 57, 78) }],
    fx: { layers: [{ rects: [r(42, 62, 58, 80)], test: "blue", kind: "ripple", amount: 0.3, speed: 0.2, freq: 60 }] },
    favorites: ["tiger-piggy", "crab-piggy", "capychu"],
    favoriteLine: {
      "tiger-piggy": "Tequila from tequila country! I'll have the tallest one.",
      "crab-piggy": "Torta ahogada: a sandwich that takes a bath. Like me at the onsen.",
      capychu: "Confetti everywhere! I pity the fool who isn't celebrating!",
    },
  }),
  place("buenosaires", "Nordelta, Buenos Aires", "log", "America/Argentina/Buenos_Aires", "tango", {
    ambient: ["sunbeam"], terrain: { leaves: ["green"] },
    walk: r(10, 62, 92, 94), zones: [{ kind: "water", rect: r(4, 20, 64, 50) }], swim: true,
    fx: { layers: [
      { rects: [r(0, 14, 96, 58)], test: "blue", kind: "ripple", amount: 0.25, speed: 0.12, freq: 50 },
      { rects: [r(0, 30, 100, 92)], test: "leaves", erode: 1, kind: "sway", amount: 0.25, speed: 0.12, freq: 26 },
    ] },
    favorites: ["capybara", "tiger-piggy", "miffy"],
    favoriteLine: {
      capybara: "Nordelta! My cousins run this whole neighborhood. Respect the capybara.",
      "tiger-piggy": "A Campari by the lake. Very chic. Very me.",
      miffy: "Capybaras napping in the sun everywhere! Can I nap with them?",
    },
  }),
  place("iguazu", "Iguazú Falls, Puerto Iguazú", "log", "America/Argentina/Buenos_Aires", "samba", {
    ambient: ["mist"], terrain: { sky: 10, leaves: ["green"] },
    walk: r(20, 76, 88, 92), zones: [{ kind: "water", rect: r(10, 58, 100, 72) }], swim: true,
    fx: { layers: [
      { rects: [r(5, 12, 98, 58)], test: "white", grow: 1, kind: "flow", dir: [0, 1], amount: 2.5, speed: 0.35 },
      { rects: [r(0, 55, 100, 75)], test: "white", kind: "ripple", amount: 0.4, speed: 0.3, freq: 40 },
    ] },
    favorites: ["penguin", "seal", "big-penpen"],
    favoriteLine: {
      penguin: "SO MUCH WATER. Somewhere in there are a million fish.",
      seal: "The mist feels like a giant hug from the waterfall.",
      "big-penpen": "A rainbow! Group hug under the rainbow!",
    },
  }),
  place("saopaulo", "Avenida Paulista, São Paulo", "log", "America/Sao_Paulo", "bossa", {
    ambient: [], terrain: { leaves: ["green"] },
    walk: r(22, 72, 92, 94), zones: [],
    fx: { traffic: { road: r(0, 40.5, 100, 62), lanes: [
      { y: 45, dir: "l", kinds: "mixed", count: 3, dur: 12 },
      { y: 49.3, dir: "l", kinds: "cars", count: 2, dur: 10 },
      { y: 56.6, dir: "r", kinds: "cars", count: 3, dur: 11 },
      { y: 61, dir: "r", kinds: "motos", count: 2, dur: 9 },
    ] } },
    favorites: ["penguin", "capybara", "tiger-piggy"],
    favoriteLine: {
      penguin: "Sukiyaki in São Paulo! Is there fish in it? There should be fish in it.",
      capybara: "The queer bars here go until sunrise. I would know.",
      "tiger-piggy": "Avenida Paulista is a runway, and I'm the model.",
    },
  }),
  place("honolulu", "Waikīkī, Honolulu", "log", "Pacific/Honolulu", "hawaiian", {
    ambient: [], terrain: { sky: 8, leaves: ["green"] },
    walk: r(18, 60, 82, 92), zones: [{ kind: "water", rect: r(70, 30, 100, 58) }], swim: true,
    fx: { layers: [clouds(12),
      { rects: [r(58, 24, 100, 64)], test: "ocean", kind: "ripple", amount: 0.25, speed: 0.14, freq: 50 },
      { rects: [r(58, 24, 100, 64)], test: "foam", grow: 1, kind: "surf", amount: 2, speed: 0.14, freq: 5 },
      { rects: [r(0, 0, 22, 60), r(0, 60, 22, 100), r(82, 68, 100, 100), r(30, 6, 42, 30)], test: "palms", erode: 1, kind: "sway", amount: 0.3, speed: 0.15, freq: 28 },
    ] },
    favorites: ["tiger-piggy", "seal", "crab-piggy"],
    favoriteLine: {
      "tiger-piggy": "Happy hour on Waikīkī! Two mai tais please. One for each hoof.",
      seal: "Aloha! A pink hotel, like a giant strawberry cake. And shave ice!",
      "crab-piggy": "Diamond Head is pretty, but have you seen MY head?",
    },
  }),
  place("kona", "Kailua Bay, Kona", "log", "Pacific/Honolulu", "kona", {
    ambient: [], terrain: { sky: 12, leaves: ["green"] },
    walk: r(28, 72, 92, 94), zones: [{ kind: "water", rect: r(0, 26, 22, 60) }], swim: true,
    fx: { layers: [clouds(14), 
      { rects: [r(0, 22, 32, 100)], test: "ocean", kind: "ripple", amount: 0.25, speed: 0.14, freq: 50 },
      { rects: [r(0, 40, 30, 100)], test: "foam", grow: 1, kind: "surf", amount: 2, speed: 0.15, freq: 5 },
    ] },
    favorites: ["crab-piggy", "seal", "penguin"],
    favoriteLine: {
      "crab-piggy": "Rum bar by the lava rocks. Salt water, salt rim, salty me.",
      seal: "Kitties sipping mai tais by the sea? Same, kitties. Same.",
      penguin: "Black rocks, blue water, and maybe a fish or two?",
    },
  }),
  place("queretaro", "Aqueduct, Querétaro", "log", MX, "queretaro", {
    ambient: ["jacaranda"], terrain: { sky: 14 },
    walk: r(22, 74, 74, 94), zones: [{ kind: "water", rect: r(57, 82, 68, 92) }],
    fx: { layers: [clouds(14), { rects: [r(56, 80, 69, 93)], test: "blue", kind: "ripple", amount: 0.3, speed: 0.2, freq: 60 }] },
    favorites: ["tiger-piggy", "crab-piggy", "miffy"],
    favoriteLine: {
      "tiger-piggy": "That aqueduct has 74 arches. I counted. Twice.",
      "crab-piggy": "Wine bar time! Queso, vino, and me.",
      miffy: "The market has so many fruits! Can I have a mango?",
    },
  }),
  place("okinawa", "Beach House, Okinawa", "log", "Asia/Tokyo", "ryukyu", {
    ambient: [], terrain: { sky: 6, leaves: ["green"] },
    walk: r(22, 58, 82, 92), zones: [{ kind: "water", rect: r(62, 10, 100, 40) }], swim: true,
    fx: { layers: [clouds(9), 
      { rects: [r(55, 5, 100, 45)], test: "ocean", kind: "ripple", amount: 0.25, speed: 0.12, freq: 50 },
      { rects: [r(55, 5, 100, 45)], test: "foam", grow: 1, kind: "surf", amount: 2, speed: 0.14, freq: 5 },
      { rects: [r(0, 18, 20, 75)], test: "leaves", erode: 1, kind: "sway", amount: 0.3, speed: 0.15, freq: 30 },
    ] },
    favorites: ["penguin", "miffy", "capychu"],
    favoriteLine: {
      penguin: "The water is SO clear! I can see the fish waving at me.",
      miffy: "Shīsā lions! They're guarding our little apartment.",
      capychu: "Sugarcane as far as I can see! I pity the fool who doesn't like sweets!",
    },
  }),
  place("osaka", "Dōtonbori, Osaka", "log", "Asia/Tokyo", "osaka", {
    ambient: ["sunbeam"], ambientNight: ["rain"], terrain: {},
    walk: r(16, 64, 84, 84), zones: [{ kind: "water", rect: r(36, 46, 88, 62) }], swim: true,
    fx: { steam: [[38, 66], [61, 70], [66, 70]], layers: [
      { rects: [r(42, 0, 92, 62), r(0, 88, 32, 100)], test: "teal", kind: "ripple", amount: 0.3, speed: 0.12, freq: 55 },
    ] },
    favorites: ["crab-piggy", "penguin", "tiger-piggy"],
    favoriteLine: {
      "crab-piggy": "Drinks and fried things at a tiny shop. Everyone here is so friendly!",
      penguin: "Fried things on sticks! Is there fried fish on a stick?",
      "tiger-piggy": "Osaka neon looks better with me in front of it.",
    },
  }),
  place("takayama", "Old Town, Takayama", "log", "Asia/Tokyo", "takayama", {
    ambient: ["maple"], terrain: { sky: 8, leaves: ["autumn"] },
    walk: r(14, 70, 70, 94), zones: [{ kind: "water", rect: r(52, 46, 74, 62) }],
    fx: { layers: [{ rects: [r(48, 38, 80, 70)], test: "river", kind: "flow", dir: [0.6, 1], amount: 1, speed: 0.1 }] },
    favorites: ["seal", "capybara", "big-penpen"],
    favoriteLine: {
      seal: "This little coffee shop is the coziest place in Japan.",
      capybara: "Old wooden streets, quiet temples. Very zen. Then karaoke.",
      "big-penpen": "Red leaves and a red bridge! Group photo!",
    },
  }),
  place("kamakura", "Kamakurakōkō-mae Crossing, Kamakura", "log", "Asia/Tokyo", "kamakura", {
    ambient: [], terrain: { sky: 6 },
    walk: r(22, 64, 74, 94), zones: [{ kind: "water", rect: r(0, 14, 100, 33) }], swim: true,
    fx: { layers: [clouds(7), { rects: [r(0, 12, 100, 36)], test: "ocean", kind: "sparkle", amount: 0.12, speed: 0.15, freq: 80 }],
      train: { src: enoden, y: 58, h: 24, every: 20, lights: [[67.1, 49.6], [70.4, 49.6], [62.1, 40.6], [65, 40.6]], front: [r(19.3, 20, 20.1, 71), r(77.6, 19, 78.7, 82)] } },
    favorites: ["tiger-piggy", "miffy", "penguin"],
    favoriteLine: {
      "tiger-piggy": "THE crossing! I'm basically the main character. Cue the anime opening.",
      miffy: "The little green train! Can I ride it? Wiiiiiii!!",
      penguin: "Ocean right there! Basketball? No. Fish? Yes.",
    },
  }),
  place("ikebukuro", "Ikebukuro, Tokyo", "log", "Asia/Tokyo", "ikebukuro", {
    ambient: ["petals"], terrain: { leaves: ["blossom"] },
    walk: r(30, 64, 90, 90), zones: [],
    fx: { steam: [[10, 30], [16, 40], [34, 12]] },
    favorites: ["penguin", "miffy", "tiger-piggy"],
    favoriteLine: {
      penguin: "Ramen first, then a beer, then more ramen.",
      miffy: "Cherry blossoms AND snow?! Spring is confused and I love it.",
      "tiger-piggy": "New outfit from GU. Fashion is my passion.",
    },
  }),
  place("bahidora", "Bahidora, Las Estacas", "log", MX, "bahidora", {
    ambient: [], terrain: { leaves: ["green"] },
    walk: r(14, 84, 92, 95), swim: true,
    zones: [{ kind: "water", rect: r(26, 12, 80, 30) }, { kind: "water", rect: r(10, 30, 32, 80) }, { kind: "water", rect: r(32, 66, 66, 82) }, { kind: "water", rect: r(66, 30, 84, 66) }],
    floatPath: [[24, 66], [36, 76], [50, 75], [62, 71], [70, 62], [74, 50], [70, 38], [61, 29], [50, 26], [40, 28], [29, 36], [24, 50]],
    fx: { layers: [
      { rects: [r(5, 5, 90, 85)], test: "teal", kind: "ripple", amount: 0.3, speed: 0.15, freq: 50 },
      { rects: [r(78, 45, 100, 75), r(5, 62, 30, 92)], test: "palms", erode: 1, kind: "sway", amount: 0.3, speed: 0.15, freq: 28 },
      { rects: [r(0, 0, 100, 14)], test: "leaves", erode: 1, kind: "sway", amount: 0.25, speed: 0.12, freq: 26 },
    ] },
    favorites: ["capybara", "capychu", "crab-piggy"],
    favoriteLine: {
      capybara: "A music festival in a river? This is my natural habitat.",
      capychu: "DJ Shiba is spinning! I pity the fool who isn't dancing!",
      "crab-piggy": "Floaties! Push me around the DJ island, please. Slowly.",
    },
  }),
  place("bogota", "La Candelaria, Bogotá", "log", "America/Bogota", "bogota", {
    ambient: [], terrain: { sky: 12, leaves: ["green"] },
    walk: r(18, 74, 60, 95), zones: [{ kind: "water", rect: r(60, 82, 69, 90) }],
    fx: { layers: [{ rects: [r(0, 0, 100, 32)], test: "mist", grow: 2, kind: "flow", dir: [1, 0.02], amount: 2.5, speed: 0.03 }] },
    favorites: ["tiger-piggy", "capybara", "seal"],
    favoriteLine: {
      "tiger-piggy": "Bogotá! I'm Colombian, you know. ¡Qué chimba!",
      capybara: "Up Monserrate by cable car, then back down to the clerb. Classic.",
      seal: "So many colors on every wall. It's like a hug for your eyes.",
    },
  }),
  place("tayrona", "Tayrona Park, Santa Marta", "log", "America/Bogota", "tayrona", {
    ambient: [], terrain: { leaves: ["green"] },
    walk: r(16, 64, 74, 90), zones: [{ kind: "water", rect: r(0, 10, 44, 58) }, { kind: "tub", rect: r(62, 36, 72, 46) }], swim: true,
    fx: { layers: [
      { rects: [r(0, 0, 52, 62)], test: "ocean", kind: "ripple", amount: 0.25, speed: 0.13, freq: 50 },
      { rects: [r(0, 0, 52, 62)], test: "foam", grow: 1, kind: "surf", amount: 1.8, speed: 0.14, freq: 5 },
      { rects: [r(0, 25, 18, 60), r(48, 8, 100, 50)], test: "palms", erode: 1, kind: "sway", amount: 0.3, speed: 0.15, freq: 28 },
    ], steam: [[66, 38]] },
    favorites: ["miffy", "crab-piggy", "penguin"],
    favoriteLine: {
      miffy: "Monkeys!! Hi monkeys!! Can I climb up with you?",
      "crab-piggy": "A bathtub on a hill in the jungle. I'm never leaving.",
      penguin: "Warm Caribbean water. Warm Caribbean fish!",
    },
  }),
  place("minca", "Sintropía, Minca", "log", "America/Bogota", "minca", {
    ambient: [], terrain: { leaves: ["green"] },
    walk: r(10, 64, 90, 92), zones: [{ kind: "water", rect: r(57, 51, 72, 60) }],
    fx: { layers: [
      { rects: [r(50, 0, 100, 50)], test: "mist", grow: 2, kind: "flow", dir: [1, 0.02], amount: 3, speed: 0.03 },
      { rects: [r(61, 38, 67, 53)], test: "white", kind: "flow", dir: [0, 1], amount: 1.5, speed: 0.3 },
      { rects: [r(55, 49, 74, 62)], test: "teal", kind: "ripple", amount: 0.3, speed: 0.2, freq: 60 },
    ] },
    favorites: ["seal", "big-penpen", "miffy"],
    favoriteLine: {
      seal: "We're above the clouds! I'm a cloud too, technically. Cloudy!",
      "big-penpen": "Hammocks for everyone! Group nap!",
      miffy: "Toucans! Their beaks are rainbows!",
    },
  }),
  place("medellin", "Provenza, Medellín", "log", "America/Bogota", "reggaeton", {
    ambient: ["jacaranda"], terrain: { sky: 8, leaves: ["green"] },
    walk: r(25, 76, 72, 95), zones: [],
    fx: { layers: [clouds(12), { rects: [r(48, 0, 82, 48)], test: "leaves", erode: 1, kind: "sway", amount: 0.3, speed: 0.12, freq: 26 }] },
    favorites: ["tiger-piggy", "capybara", "penguin"],
    favoriteLine: {
      "tiger-piggy": "A bougie hotel in Provenza. Finally, a place that meets my standards.",
      capybara: "Medellín nights, eternal spring. I danced here in '86 and never really stopped.",
      penguin: "Colombian coffee! With a fish pastry?",
    },
  }),
  place("tequisquiapan", "Main Square, Tequisquiapan", "log", MX, "tequisquiapan", {
    ambient: [], terrain: { sky: 8, leaves: ["green"] },
    walk: r(24, 64, 80, 92), zones: [],
    fx: { layers: [{ rects: [r(20, 28, 72, 56)], test: "leaves", erode: 1, kind: "sway", amount: 0.25, speed: 0.12, freq: 26 }] },
    favorites: ["crab-piggy", "miffy", "seal"],
    favoriteLine: {
      "crab-piggy": "Sparkling wine on a rooftop. Pop, fizz, salud!",
      miffy: "The bakery! I want the pink concha.",
      seal: "A pink church and rows of grapevines. So peaceful.",
    },
  }),
  place("healdsburg", "Wine Country, Healdsburg", "log", "America/Los_Angeles", "healdsburg", {
    ambient: [], terrain: { sky: 12, leaves: ["green"] },
    walk: r(28, 62, 72, 92), zones: [],
    fx: { layers: [clouds(12), { rects: [r(0, 58, 11, 70)], test: "blue", kind: "ripple", amount: 0.3, speed: 0.2, freq: 60 }] },
    favorites: ["crab-piggy", "seal", "capybara"],
    favoriteLine: {
      "crab-piggy": "Three wineries in one day? Darling, that's called a warm-up.",
      seal: "Wisteria on the patio, a pond, a glass of Pinot. Healdsburg feels like a hug.",
      capybara: "Wine tasting is just sitting in the sun with snacks. I've trained my whole life for this.",
    },
  }),
  place("russianriver", "Russian River, Guerneville", "log", "America/Los_Angeles", "yacht", {
    ambient: [], terrain: { leaves: ["pine"], trees: [r(0, 0, 100, 30)] },
    walk: r(15, 72, 85, 92), zones: [{ kind: "water", rect: r(0, 38, 100, 66) }], swim: true,
    fx: { layers: [{ rects: [r(0, 32, 100, 72)], test: "river", kind: "flow", dir: [1, 0.04], amount: 1, speed: 0.06 }] },
    favorites: ["penguin", "capybara", "big-penpen"],
    favoriteLine: {
      penguin: "Floating down the river in a tube. Fish below, sun above.",
      capybara: "A lazy river float is basically a summer onsen.",
      "big-penpen": "The tallest trees in the world! Almost as tall as my hugs.",
    },
  }),
  place("elpaso", "Downtown, El Paso", "log", "America/Denver", "elpaso", {
    ambient: [], terrain: { sky: 12 },
    walk: r(16, 72, 84, 92), zones: [],
    fx: { layers: [clouds(12)], traffic: { road: r(0, 50, 100, 61), erase: [r(58.5, 48.5, 66.5, 57)], lanes: [
      { y: 55, dir: "l", kinds: "mixed", count: 3, dur: 10 },
      { y: 59.6, dir: "r", kinds: "cars", count: 3, dur: 9 },
    ] }, birds: [[9, 80], [20, 82], [58, 78], [86, 80], [40, 90], [70, 88]] },
    favorites: ["crab-piggy", "tiger-piggy", "capychu"],
    favoriteLine: {
      "crab-piggy": "El Paso! Juárez is right across the bridge. Mijael's other backyard.",
      "tiger-piggy": "The star on the mountain lights up for me every night.",
      capychu: "Desert town! I pity the fool without sunscreen!",
    },
  }),
  place("samalayuca", "Samalayuca Dunes, Ciudad Juárez", "log", "America/Ciudad_Juarez", "samalayuca", {
    ambient: ["sunbeam"], terrain: { sky: 12 },
    walk: r(12, 60, 88, 92), zones: [
      { kind: "slide", rect: r(14, 16, 34, 42), from: { x: 25, y: 22 }, to: { x: 37, y: 60 } },
      { kind: "slide", rect: r(54, 18, 76, 40), from: { x: 65, y: 24 }, to: { x: 57, y: 60 } },
      { kind: "slide", rect: r(78, 24, 100, 50), from: { x: 87, y: 31 }, to: { x: 79, y: 62 } },
    ],
    fx: { layers: [clouds(14)] },
    favorites: ["miffy", "penguin", "seal"],
    favoriteLine: {
      miffy: "Sand dunes = sand slides! Wiiiiiii!!",
      penguin: "So much sand… where's the ocean?",
      seal: "It's so quiet out here. Just us and the dunes.",
    },
  }),
  place("tahoe", "Fallen Leaf Lake, South Lake Tahoe", "log", "America/Los_Angeles", "tahoe", {
    ambient: [], terrain: { sky: 10, leaves: ["pine"], trees: [r(0, 56, 9, 100), r(90, 40, 100, 80)] },
    walk: r(28, 78, 84, 93), zones: [{ kind: "water", rect: r(4, 46, 44, 76) }], swim: true,
    fx: { layers: [clouds(12), { rects: [r(0, 38, 72, 88)], test: "teal", kind: "sparkle", amount: 0.12, speed: 0.12, freq: 70 },
      { rects: [r(0, 38, 72, 88)], test: "blue", kind: "ripple", amount: 0.2, speed: 0.1, freq: 50 }] },
    favorites: ["penguin", "seal", "capybara"],
    favoriteLine: {
      penguin: "Water so clear I can count every fish!",
      seal: "Mount Tallac and a quiet blue lake. Postcard perfect.",
      capybara: "Mountain lake: very cold water. I'll be in the hot tub.",
    },
  }),
  place("oaxaca", "Santo Domingo, Oaxaca", "log", MX, "oaxaca", {
    ambient: ["sunbeam"], ambientNight: ["candles"], terrain: {}, candles: [[34, 46.5], [35.5, 47], [45.5, 54], [46.5, 55], [52.5, 57], [61, 53], [69.5, 40], [74.5, 40], [72, 54], [76, 54], [78.5, 52.5], [12.8, 93.5], [13.8, 94.5], [8.5, 97.5], [84.8, 88], [88.6, 90.5], [93, 96.5]],
    walk: r(20, 62, 82, 90), zones: [],
    // little sugar-skull skeletons strolling around the plaza
    fx: { critters: [
      { src: skel1, x: 22, y: 71, h: 11, walk: 28, dur: 18 },
      { src: skel2, x: 33, y: 85, h: 11, walk: 34, dur: 22, delay: 7 },
      { src: skel3, x: 58, y: 65, h: 11, walk: 20, dur: 15, delay: 3 },
    ] },
    favorites: ["crab-piggy", "big-penpen", "seal"],
    favoriteLine: {
      "crab-piggy": "Mezcal with orange and sal de gusano. Very Oaxaca, very me.",
      "big-penpen": "Día de Muertos! We remember everyone we love. Group hug for all of them.",
      seal: "The marigolds light the way home. So beautiful.",
    },
  }),
  place("guanajuato", "Callejones, Guanajuato", "log", MX, "guanajuato", {
    ambient: [], terrain: { leaves: ["green"] },
    walk: r(8, 70, 92, 94), zones: [{ kind: "water", rect: r(73, 40, 83, 46) }], swim: true,
    fx: { layers: [
      { rects: [r(72, 38, 84, 48), r(29, 58, 41, 68)], test: "teal", kind: "sparkle", amount: 0.12, speed: 0.12, freq: 70 },
      { rects: [r(19, 44, 50, 62)], test: "leaves", erode: 1, kind: "sway", amount: 0.25, speed: 0.12, freq: 26 },
    ] },
    favorites: ["miffy", "tiger-piggy", "penguin"],
    favoriteLine: {
      miffy: "Crayon houses! Every color in the box lives here.",
      "tiger-piggy": "GTO! And we stopped in San Miguel on the way. Tiger approves.",
      penguin: "A rooftop pool and a cold beer. Penguin paradise.",
    },
  }),
  place("artesa", "Artesa Winery, Napa", "log", "America/Los_Angeles", "artesa", {
    ambient: [], terrain: { sky: 12, leaves: ["green"] },
    walk: r(34, 66, 70, 90), zones: [],
    fx: { layers: [
      clouds(12),
      { rects: [r(16, 40, 53, 70), r(52, 42, 77, 61)], test: "teal", kind: "ripple", amount: 0.3, speed: 0.2, freq: 60 },
      { rects: [r(55, 16, 100, 26)], test: "blue", kind: "ripple", amount: 0.2, speed: 0.1, freq: 40 },
    ] },
    favorites: ["miffy", "tiger-piggy", "penguin"],
    favoriteLine: {
      miffy: "Fountain stairs! Water slides all the way down! Wiiiiiii!!",
      "tiger-piggy": "A castle hidden inside a hill. Obviously my summer palace.",
      penguin: "A GREEN roof! The greenest winery in Napa. I'm moving in.",
    },
  }),
  place("culdesac", "The Cul-de-sac, Davis", "log", "America/Los_Angeles", "culdesac", {
    ambient: [], terrain: { sky: 10, leaves: ["autumn"] },
    walk: r(20, 74, 80, 94), zones: [],
    // birds hop between the autumn trees by day (they sleep at night, when the Christmas lights come on)
    fx: { layers: [clouds(8)], birds: [[12, 22], [22, 16], [29, 14], [71, 12], [80, 18], [88, 30]] },
    favorites: ["capybara", "crab-piggy", "penguin", "miffy", "seal", "big-penpen"],
    favoriteLine: {
      capybara: "Aaron sleeps till 4pm here. Finally, somebody who understands me.",
      "crab-piggy": "Nolan and Nan already opened the wine. Pour me a glass, darling.",
      penguin: "Nolan's inside watching TV. I'll join him if there's a show about fish.",
      miffy: "Nan's sorting through her clothes again! Can I try on the sparkly ones?",
      seal: "Mijael's first real Christmas! His own stocking and all the presents under the tree. My heart!",
      "big-penpen": "The best time of the year is Christmas! Big Christmas hugs for everyone!",
    },
  }),
  // Ah-Mah's family room: a mid-century house drawn from a text description only (no family photos uploaded, no address)
  place("willowglen", "Ah-Mah's House, Willow Glen, San Jose", "log", "America/Los_Angeles", "willowglen", {
    ambient: ["sunbeam"], terrain: {},
    walk: r(8, 74, 92, 94), zones: [],
    favorites: ["seal", "big-penpen", "tiger-piggy", "crab-piggy", "miffy", "capybara"],
    favoriteLine: {
      seal: "This is where Mijael met Travis's grandma, Ah-Mah! I cried a little. Happy tears.",
      "big-penpen": "Ah-Mah is the peluches' best friend in the whole world. We miss her and love her so much. Biggest hug for Ah-Mah!",
      "tiger-piggy": "Ah-Mah is a mahjong LEGEND. I let her win. ...Every single game.",
      "crab-piggy": "We also went to Adrienne's wedding this trip! I cried, I danced, I wore my best claws, darling.",
      miffy: "Click click click go the tiles! Ah-Mah, deal me in! Wiiiiiii!!",
      capybara: "Ah-Mah always saves us a seat at the table. We miss you, Ah-Mah. Love you lots.",
    },
  }),
  place("caroadtrip", "Highway 1, Big Sur", "log", "America/Los_Angeles", "caroadtrip", {
    ambient: [], terrain: { leaves: ["pine"] },
    walk: r(72, 76, 96, 94), zones: [{ kind: "tub", rect: r(34, 20, 51, 70) }],
    car: { x: 42.3, top: 22, w: 13, road: [32.5, 67.5], signs: [{ x: 78, y: 30 }, { x: 81, y: 52 }, { x: 78, y: 74 }] },
    fx: { layers: [
      { rects: [r(0, 0, 28, 100)], test: "ocean", kind: "ripple", amount: 0.25, speed: 0.13, freq: 50 },
      { rects: [r(0, 0, 28, 100)], test: "foam", grow: 1, kind: "surf", amount: 2, speed: 0.14, freq: 5 },
    ] },
    favorites: ["tiger-piggy", "penguin", "miffy"],
    favoriteLine: {
      "tiger-piggy": "Shotgun! I call shotgun forever.",
      penguin: "Next stop: Carmel! Then Santa Barbara, then LA!",
      miffy: "Are we there yet? ...How about now?",
    },
  }),
  place("puebla", "Cathedral, Puebla", "log", MX, "puebla", {
    ambient: [], terrain: { sky: 10 },
    walk: r(10, 72, 90, 94), zones: [{ kind: "tub", rect: r(84, 39, 97, 46) }],
    fx: { layers: [clouds(10)], steam: [[27, 12], [88, 40], [94, 41]] },
    favorites: ["capybara", "crab-piggy", "seal"],
    favoriteLine: {
      capybara: "A heated pool with a view of the volcano. Peak capybara.",
      "crab-piggy": "Mole poblano. I would swim in it.",
      seal: "Blue and white Talavera tiles everywhere. So pretty!",
    },
  }),
  place("valle", "Lakeside, Valle de Bravo", "log", MX, "valle", {
    ambient: ["sunbeam"], terrain: { sky: 8, leaves: ["green"] },
    walk: r(28, 66, 90, 92), zones: [{ kind: "tub", rect: r(12, 50, 27, 60) }],
    fx: { layers: [clouds(10), { rects: [r(28, 14, 100, 40)], test: "blue", kind: "ripple", amount: 0.22, speed: 0.1, freq: 50 }], steam: [[17, 52], [22, 53]] },
    favorites: ["miffy", "capybara", "big-penpen"],
    favoriteLine: {
      miffy: "Paragliders! Can I fly too? Wiiiiiii!!",
      capybara: "Hot tub with a lake view. I'm not getting out until Tuesday.",
      "big-penpen": "Doggies!! Who wants a big hug? Everyone? Okay!",
    },
  }),
  place("malinalco", "Villa, Malinalco", "log", MX, "malinalco", {
    ambient: [], terrain: { sky: 10, leaves: ["green"] },
    walk: r(28, 72, 86, 92), zones: [{ kind: "tub", rect: r(13, 60, 26, 70) }],
    fx: { layers: [clouds(10), { rects: [r(0, 36, 22, 62), r(62, 30, 76, 56)], test: "leaves", erode: 1, kind: "sway", amount: 0.25, speed: 0.12, freq: 26 }], steam: [[18, 61], [23, 62]] },
    favorites: ["capybara", "crab-piggy", "tiger-piggy"],
    favoriteLine: {
      capybara: "DJ Capybara on the decks! This one goes out to the birthday girl.",
      "crab-piggy": "Hot tub, drinks, and the whole crew. Best birthday weekend ever.",
      "tiger-piggy": "A trip with everyone! Next stop: everywhere! ...Or maybe just here.",
    },
  }),
  place("tepoztlan", "Main Square, Tepoztlán", "log", MX, "tepoztlan", {
    ambient: [], terrain: { sky: 12, leaves: ["green"] },
    walk: r(20, 74, 80, 94), zones: [{ kind: "water", rect: r(81, 59, 98, 66) }], swim: true,
    fx: { layers: [clouds(18),
      { rects: [r(79, 57, 100, 68)], test: "teal", kind: "sparkle", amount: 0.12, speed: 0.12, freq: 70 },
      { rects: [r(45, 84, 56, 94)], test: "blue", kind: "ripple", amount: 0.3, speed: 0.2, freq: 60 },
    ],
    // little axolotls partying with beers by the fountain
    critters: [
      { src: axo1, x: 39, y: 87, h: 10.5, sip: true },
      { src: axo2, x: 61, y: 90, h: 10.5, sip: true },
      { src: axo3, x: 70, y: 82, h: 10, flip: true },
    ] },
    favorites: ["miffy", "tiger-piggy", "crab-piggy"],
    favoriteLine: {
      miffy: "Horsies!! The hike was closed, so we came to see the horses instead.",
      "tiger-piggy": "I climbed the whole Tepozteco! ...Okay, someone carried me. Still counts.",
      "crab-piggy": "Market snacks and a michelada with chamoy. Tepoz, I love you.",
    },
  }),
  place("zipolite", "Beach Bars, Zipolite", "log", MX, "tropical", {
    ambient: [], terrain: { leaves: ["green"] },
    walk: r(6, 58, 94, 94), zones: [{ kind: "water", rect: r(0, 12, 60, 33) }], swim: true,
    fx: { layers: [clouds(8),
      { rects: [r(0, 5, 75, 38)], test: "ocean", kind: "ripple", amount: 0.25, speed: 0.13, freq: 50 },
      { rects: [r(0, 5, 75, 38)], test: "foam", grow: 1, kind: "surf", amount: 2, speed: 0.14, freq: 5 },
      { rects: [r(0, 25, 8, 65), r(40, 14, 72, 40), r(82, 12, 100, 45)], test: "palms", erode: 1, kind: "sway", amount: 0.3, speed: 0.15, freq: 28 },
    ] },
    favorites: ["seal", "capybara", "crab-piggy"],
    favoriteLine: {
      seal: "These waves are big! I'm a seal, so I'm allowed in. You stay on the sand.",
      capybara: "Hammock. Sunset. Rainbow flags. This is my beach now.",
      "crab-piggy": "I'm DJing on the beach until sunrise. Requests go through Mijael.",
    },
  }),
  place("hcmc", "District 1, Ho Chi Minh City", "dream", "Asia/Ho_Chi_Minh", "vpop", {
    ambient: [], terrain: { leaves: ["green"] },
    walk: r(4, 76, 96, 95), zones: [],
    fx: {
      steam: [[26, 73], [28, 72]],
      traffic: { road: r(0, 53, 100, 74), front: [r(19.5, 59, 44.5, 75)], lanes: [
        { y: 63, dir: "l", kinds: "motos", count: 4, dur: 8 },
        { y: 71, dir: "r", kinds: "motos", count: 4, dur: 7 },
      ] },
    },
    favorites: ["penguin", "tiger-piggy", "miffy"],
    favoriteLine: {
      penguin: "Pho for breakfast, pho for lunch, pho for dinner. Extra herbs, please!",
      "tiger-piggy": "I want a pink motorbike so I can zoom with all the other motorbikes!",
      miffy: "Finally, stools my size! Saigon was made for me.",
    },
  }),
  place("berlin", "East Side Gallery, Berlin", "dream", "Europe/Berlin", "techno", {
    ambient: [], terrain: { sky: 22, leaves: ["green"] },
    walk: r(4, 72, 96, 94), zones: [],
    fx: { layers: [clouds(22),
      { rects: [r(0, 33, 100, 44)], test: "blue", kind: "ripple", amount: 0.3, speed: 0.12, freq: 50 },
      { rects: [r(74, 45, 86, 72), r(94, 60, 100, 90), r(0, 78, 16, 100)], test: "leaves", kind: "sway", amount: 0.5, speed: 0.3 },
    ] },
    favorites: ["capybara", "crab-piggy", "big-penpen"],
    favoriteLine: {
      capybara: "Untz untz untz. I've been partying here since '89.",
      "crab-piggy": "A pretzel as big as my head. I'm eating it with my claws.",
      "big-penpen": "This wall used to keep people apart. Now it's covered in art, so I'm hugging it.",
    },
  }),
  place("reforma", "Paseo de la Reforma, Mexico City", "home", MX, "reforma", {
    ambient: [], terrain: { sky: 12, leaves: ["green"] },
    walk: r(6, 79, 94, 94), zones: [],
    fx: {
      layers: [clouds(14), { rects: [r(0, 33, 100, 62), r(18, 50, 40, 74), r(62, 50, 84, 72)], test: "leaves", kind: "sway", amount: 0.4, speed: 0.3 }],
      traffic: { road: r(0, 62, 100, 77), front: [r(28.5, 60, 32, 89), r(68, 60, 71.5, 89), r(57.5, 72, 63.5, 82)], lanes: [
        { y: 67.5, dir: "l", kinds: "bikes", count: 3, dur: 14 },
        { y: 75.5, dir: "r", kinds: "bikes", count: 4, dur: 12 },
      ] },
    },
    favorites: ["miffy", "tiger-piggy", "penguin"],
    favoriteLine: {
      miffy: "No cars on Sunday, only bikes! I'm the smallest cyclist on Reforma.",
      "tiger-piggy": "The Ángel is all gold! Just like me. Shiny and important.",
      penguin: "Bike ride first, then tacos. That's the deal.",
    },
  }),
  place("lagunilla", "La Lagunilla, Mexico City", "home", MX, "lagunilla", {
    ambient: [], terrain: {},
    walk: r(30, 62, 74, 94), zones: [],
    // little xolos selling beer and micheladas at the stalls
    fx: { critters: [
      { src: xolo1, x: 40, y: 63, h: 11, sip: true },
      { src: xolo2, x: 60, y: 98, h: 12.5 },
      { src: xolo3, x: 24, y: 98, h: 12.5, flip: true },
    ] },
    favorites: ["crab-piggy", "tiger-piggy", "capybara"],
    favoriteLine: {
      "crab-piggy": "One caguama, two micheladas, and I'm bargaining for a lamp I don't need.",
      "tiger-piggy": "Look at this vintage jacket! It's giving rich tiger.",
      capybara: "I found a disco ball. It's coming home with us. No discussion.",
    },
  }),
  place("rome", "Trevi Fountain, Rome", "dream", "Europe/Rome", "italo", {
    ambient: [], terrain: { sky: 10 },
    walk: r(14, 80, 86, 96), zones: [{ kind: "water", rect: r(27, 64, 74, 77) }], swim: true,
    fx: { layers: [
      { rects: [r(44, 53, 58, 68)], test: "white", grow: 1, kind: "flow", dir: [0, 1], amount: 2, speed: 0.3 },
      { rects: [r(24, 60, 77, 79)], test: "teal", kind: "ripple", amount: 0.3, speed: 0.15, freq: 55 },
    ] },
    favorites: ["tiger-piggy", "penguin", "seal"],
    favoriteLine: {
      "tiger-piggy": "Kneel before Emperor Tiger Piggy! ...Or just pass me a supplì.",
      penguin: "Three scoops of gelato for breakfast. When in Rome!",
      seal: "I tossed a coin over my shoulder, so we have to come back. That's the rule.",
    },
  }),
);

// Every place is named "Spot, City" and shows its country's flag (two-letter codes; Iguazú sits on a border).
const COUNTRY: Record<string, string> = {
  shibuya: "JP",
  shanghai: "CN",
  china: "CN",
  beijing: "CN",
  mazamitla: "MX",
  guadalajara: "MX",
  buenosaires: "AR",
  iguazu: "AR BR",
  rio: "BR",
  saopaulo: "BR",
  honolulu: "US",
  kona: "US",
  queretaro: "MX",
  seoul: "KR",
  okinawa: "JP",
  osaka: "JP",
  kyoto: "JP",
  takayama: "JP",
  onsen: "JP",
  kamakura: "JP",
  ikebukuro: "JP",
  bahidora: "MX",
  bogota: "CO",
  tayrona: "CO",
  minca: "CO",
  medellin: "CO",
  tequisquiapan: "MX",
  healdsburg: "US",
  russianriver: "US",
  elpaso: "US",
  samalayuca: "MX",
  tahoe: "US",
  willowglen: "US",
  oaxaca: "MX",
  guanajuato: "MX",
  artesa: "US",
  culdesac: "US",
  caroadtrip: "US",
  puebla: "MX",
  valle: "MX",
  malinalco: "MX",
  tepoztlan: "MX",
  zipolite: "MX",
  sf: "US",
  cdmx: "MX",
  reforma: "MX",
  lagunilla: "MX",
  playground: "US",
  juarez: "MX",
  rome: "IT",
  hcmc: "VN",
  yacht: "BS",
  sweden: "SE",
  berlin: "DE",
};
const flagEmoji = (cc: string) => String.fromCodePoint(...[...cc].map((c) => 0x1f1a5 + c.charCodeAt(0)));
export const flagOf = (s: Scene) => (COUNTRY[s.id] ?? "").split(" ").filter(Boolean).map(flagEmoji).join("");

// Stage-select order: New, Travel Log, Home, then ??? — each in the owner's order. Places without a picture yet are left out.
export const SECTIONS: { id: Section; label: string; ids: string[] }[] = [
  { id: "new", label: "New", ids: ["shibuya", "shanghai", "china", "beijing"] },
  { id: "log", label: "Travel Log", ids: ["mazamitla", "guadalajara", "malinalco", "buenosaires", "iguazu", "rio", "saopaulo", "honolulu", "kona", "queretaro", "seoul", "okinawa", "osaka", "kyoto", "takayama", "onsen", "kamakura", "ikebukuro", "bahidora", "bogota", "tayrona", "minca", "medellin", "tequisquiapan", "healdsburg", "russianriver", "elpaso", "samalayuca", "willowglen", "tahoe", "oaxaca", "guanajuato", "artesa", "caroadtrip", "culdesac", "puebla", "valle", "tepoztlan", "zipolite"] },
  { id: "home", label: "Home", ids: ["sf", "cdmx", "reforma", "lagunilla", "playground", "juarez"] },
  { id: "dream", label: "???", ids: ["rome", "hcmc", "yacht", "sweden", "berlin"] },
];
const ORDER = SECTIONS.flatMap((x) => x.ids);
for (let i = scenes.length - 1; i >= 0; i--) if (!scenes[i]!.image || !ORDER.includes(scenes[i]!.id)) scenes.splice(i, 1);
scenes.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));

export const zoneAt = (s: Scene, x: number, y: number) =>
  s.zones.find((z) => x >= z.rect.x1 && x <= z.rect.x2 && y >= z.rect.y1 && y <= z.rect.y2);

export const isFavorite = (s: Scene, id: PlushId) => s.favorites === "all" || s.favorites.includes(id);
export { ALL };
