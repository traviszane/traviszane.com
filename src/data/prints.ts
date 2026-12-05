// Prints for sale on /prints, in the order they appear. Edit freely: titles and notes live here; prices live in PRINT_TIERS.
// Pictures are small web copies (1200px, metadata stripped) in src/assets/prints/<id>.jpg; the full-size files never go online.
// Add a `stripeUrl` to a print to show a Buy button; without one, every size gets an email inquiry instead.
import tokyoDance from "@/assets/prints/tokyo-dance.jpg";
import sakuraI from "@/assets/prints/sakura-i.jpg";
import layers from "@/assets/prints/layers.jpg";
import throne from "@/assets/prints/throne.jpg";
import unassumingGreen from "@/assets/prints/unassuming-green.jpg";
import alternatePaths from "@/assets/prints/alternate-paths.jpg";
import connections from "@/assets/prints/connections.jpg";
import motoSong from "@/assets/prints/moto-song.jpg";
import mahJong from "@/assets/prints/mah-jong-waterfall.jpg";
import theAfter from "@/assets/prints/the-after.jpg";
import teleportation from "@/assets/prints/teleportation.jpg";
import meditation from "@/assets/prints/meditation.jpg";
import elevation from "@/assets/prints/elevation.jpg";
import cloryphyll from "@/assets/prints/cloryphyll-stars.jpg";

export type Price = { usd: number; mxn: number };
export type Format = "printOnly" | "framed";

/** Every size and edition we print, with one price each for print only and framed. Prices live here, not on the photos. */
export const PRINT_TIERS = {
  "large-ed5": { label: "24 × 36\"", sizeName: "Large", edition: "Edition of 5", printOnly: { usd: 250, mxn: 4500 }, framed: { usd: 450, mxn: 8000 } },
  "medium-unique": { label: "16 × 24\"", sizeName: "Medium", edition: "Unique print (1 of 1)", printOnly: { usd: 200, mxn: 3500 }, framed: { usd: 350, mxn: 6000 } },
  "medium-ed5": { label: "16 × 24\"", sizeName: "Medium", edition: "Edition of 5", printOnly: { usd: 150, mxn: 2500 }, framed: { usd: 300, mxn: 5000 } },
  "small-ed5": { label: "6 × 10\"", sizeName: "Small", edition: "Edition of 5", printOnly: { usd: 50, mxn: 800 }, framed: { usd: 100, mxn: 1500 } },
} as const satisfies Record<string, { label: string; sizeName: string; edition: string; printOnly: Price; framed: Price }>;

export type TierId = keyof typeof PRINT_TIERS;
export type Tier = (typeof PRINT_TIERS)[TierId];

export type Print = {
  id: string;
  title: string;
  location: string;
  year: number;
  image: string;
  aspectRatio: "portrait" | "landscape" | "square";
  /** exact pixel ratio of the picture (width / height), so the grid never crops it */
  ratio: number;
  description: string;
  descriptionEs: string;
  /** sizes and editions this photo is printed in, smallest first */
  availableTiers: TierId[];
  /** Stripe Payment Link; when missing the print is sold by inquiry */
  stripeUrl?: string;
  soldOut: boolean;
};

// Each photo's largest tier comes from the price sheet (framed MXN: 8,000 large, 6,000 unique, 5,000 medium,
// 1,500 small); edition-of-5 photos are also offered in the smaller edition-of-5 sizes.
const UP_TO_LARGE: TierId[] = ["small-ed5", "medium-ed5", "large-ed5"];
const UP_TO_MEDIUM: TierId[] = ["small-ed5", "medium-ed5"];
const SMALL: TierId[] = ["small-ed5"];

export const prints: Print[] = [
  {
    id: "tokyo-dance", title: "Tokyo Dance", location: "Tokyo, Japan", year: 2025, image: tokyoDance,
    aspectRatio: "landscape", ratio: 1200 / 676, availableTiers: UP_TO_LARGE, soldOut: false,
    description: "The living colors of Tokyo's inner streets, where light from both the sky and screens illuminates the daily rhythm of urban life.",
    descriptionEs: "Los colores vivos de las calles interiores de Tokio, donde la luz del cielo y las pantallas revelan el ritmo diario de la vida urbana.",
  },
  {
    id: "sakura-i", title: "Sakura I", location: "Kyoto, Japan", year: 2025, image: sakuraI,
    aspectRatio: "landscape", ratio: 1200 / 676, availableTiers: UP_TO_LARGE, soldOut: false,
    description: "Sakura blossoms at the peak of the season, in which thousands of different shades of pink unfurl across Japan, the rarest trees blooming the most saturated flowers.",
    descriptionEs: "En el apogeo de la temporada de sakura, miles de tonos de rosa se despliegan por todo Japón, con los árboles más raros revelando los pétalos más intensos.",
  },
  {
    id: "layers", title: "Layers", location: "Kyoto, Japan", year: 2025, image: layers,
    aspectRatio: "portrait", ratio: 676 / 1200, availableTiers: UP_TO_MEDIUM, soldOut: false,
    description: "A quiet glimpse of Kyoto's historic Baoshan temple, where history, nature, and the bustle of modern life converge.",
    descriptionEs: "Una mirada serena al histórico templo Baoshan de Kioto, donde la historia, la naturaleza y el ritmo de la vida moderna convergen.",
  },
  {
    id: "throne", title: "Throne", location: "Kyoto, Japan", year: 2025, image: throne,
    aspectRatio: "portrait", ratio: 694 / 1200, availableTiers: UP_TO_MEDIUM, soldOut: false,
    description: "The royalty of Arashiyama sitting on a motorcycle—the wild Japanese macaques (snow monkeys) live freely on the mountains of Kyoto.",
    descriptionEs: "La realeza de Arashiyama sobre una motocicleta: los macacos japoneses salvajes (monos de nieve) recorren libremente las montañas de Kioto.",
  },
  {
    id: "unassuming-green", title: "Unassuming Green", location: "Tokyo, Japan", year: 2025, image: unassumingGreen,
    aspectRatio: "portrait", ratio: 676 / 1200, availableTiers: UP_TO_MEDIUM, soldOut: false,
    description: "Shoots of bamboo springing up from the Arashiyama groves, a reminder of nature's resilience; hidden underground networks allow it to endure testing weather and reshape the earth.",
    descriptionEs: "Bambú de Arashiyama, símbolo de resiliencia: sus redes subterráneas le permiten transformar el paisaje.",
  },
  {
    id: "alternate-paths", title: "Alternate Paths", location: "Tokyo, Japan", year: 2025, image: alternatePaths,
    aspectRatio: "portrait", ratio: 676 / 1200, availableTiers: UP_TO_MEDIUM, soldOut: false,
    description: "Steps on the sacred journey that connects the Kifune Shinto shrine and the Kurama-dera Buddhist temple, representing the coexistence of Shintoism and Buddhism.",
    descriptionEs: "El sendero sagrado de Kibune a Kurama, donde el sintoísmo y el budismo convergen.",
  },
  {
    id: "connections", title: "Connections", location: "Tokyo, Japan", year: 2025, image: connections,
    aspectRatio: "portrait", ratio: 676 / 1200, availableTiers: UP_TO_MEDIUM, soldOut: false,
    description: "A view of the Shitamachi neighborhood on the outskirts of Tokyo, where the smallness of life feels intimate and expansive amidst the serenity of old Japan.",
    descriptionEs: "Una vista de Shitamachi, donde los pequeños momentos de la vida cotidiana se sienten íntimos y vastos, rodeados por la serenidad del Japón antiguo.",
  },
  {
    id: "moto-song", title: "Moto Song", location: "Tokyo, Japan", year: 2025, image: motoSong,
    aspectRatio: "landscape", ratio: 1200 / 676, availableTiers: UP_TO_MEDIUM, soldOut: false,
    description: "Life on the outer streets of Tokyo, where the bicycle bells, footsteps, and passing motorcycle compose a kind of weekday song.",
    descriptionEs: "La vida en las calles periféricas de Tokio, donde los timbres de las bicicletas, los pasos y las motocicletas componen una canción cotidiana.",
  },
  {
    id: "mah-jong-waterfall", title: "Mah Jong Waterfall", location: "San Jose, California", year: 2018, image: mahJong,
    aspectRatio: "portrait", ratio: 800 / 1200, availableTiers: UP_TO_MEDIUM, soldOut: false,
    description: "My grandmother's hand, forever associated with the click of resin, followed by a bright laugh that dazzled like a shooting star whenever she drew a winning tile.",
    descriptionEs: "La mano de mi abuela, que siempre asociaré con el chasquido de la resina y una risa que brillaba como una estrella fugaz cada vez que sacaba una ficha ganadora.",
  },
  {
    id: "the-after", title: "The After", location: "Oaxaca, Mexico", year: 2024, image: theAfter,
    aspectRatio: "portrait", ratio: 900 / 1200, availableTiers: UP_TO_MEDIUM, soldOut: false,
    description: "A party the morning after Oaxaca's Day of the Dead, capturing the Mexican tradition of honoring those who have passed while embracing the lives that continue.",
    descriptionEs: "Una fiesta callejera después del Día de Muertos en Oaxaca de Juárez, honrando a quienes han partido y celebrando la vida que continúa.",
  },
  {
    id: "teleportation", title: "Teleportation", location: "Mexico City, Mexico", year: 2019, image: teleportation,
    aspectRatio: "landscape", ratio: 1200 / 800, availableTiers: SMALL, soldOut: false,
    description: "The Mexico City Metro photographed as a living beast, its many bellies carrying millions of passengers every day.",
    descriptionEs: "El Metro de la CDMX retratado como una bestia viviente, cuyos múltiples vientres transportan a millones de personas por la ciudad cada día.",
  },
  {
    id: "meditation", title: "Meditation", location: "Iguaçu River, Brazil", year: 2024, image: meditation,
    aspectRatio: "landscape", ratio: 1200 / 766, availableTiers: SMALL, soldOut: false,
    description: "A white egret bathes in the Iguazu Falls, the world's largest waterfall system braiding between the borders of Brazil and Argentina.",
    descriptionEs: "Una garza blanca se baña en las Cataratas del Iguazú, las cascadas más grandes del mundo, entrelazándose entre Brasil y Argentina.",
  },
  {
    id: "elevation", title: "Elevation", location: "California, USA", year: 2018, image: elevation,
    aspectRatio: "landscape", ratio: 1200 / 800, availableTiers: SMALL, soldOut: false,
    description: "The roads of Northern California wind like rivers of light through mountain landscapes explored year-round. Among them, Lake Berryessa rests as one of Napa Valley's most iconic bodies of water.",
    descriptionEs: "Los caminos del norte de California serpentean como ríos de luz entre montañas, hasta el lago Berryessa.",
  },
  {
    id: "cloryphyll-stars", title: "Cloryphyll Stars", location: "New York, USA", year: 2018, image: cloryphyll,
    aspectRatio: "portrait", ratio: 800 / 1200, availableTiers: ["medium-unique"], soldOut: false,
    description: "The transition from summer to autumn in New York City births leaves as bright as constellations, covering the city in color.",
    descriptionEs: "La transición del verano al otoño en Nueva York hace nacer hojas tan luminosas como constelaciones, cubriendo la ciudad de color.",
  },
];

export const tiersOf = (p: Print) => p.availableTiers.map((id) => ({ id, ...PRINT_TIERS[id] }));
/** lowest print-only price for a photo */
export const fromPrice = (p: Print) => Math.min(...p.availableTiers.map((id) => PRINT_TIERS[id].printOnly.usd));
/** badge for the grid: "Unique print" when every size is one of a kind, otherwise "Edition of 5" */
export const editionBadge = (p: Print) =>
  p.availableTiers.every((id) => id === "medium-unique") ? "Unique print" : "Edition of 5";
export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
export const mxn = (n: number) => `${n.toLocaleString("en-US")} MXN`;
