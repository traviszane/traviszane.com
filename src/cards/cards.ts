// Holiday cards: shared metadata + URL helpers. Cards live at cards.traviszane.com, served
// entirely by src/cards/worker.ts (own look, no site branding). src/data/cards.json is committed,
// so it holds only non-private metadata. Images, page text and print PDFs live in the private
// R2 bucket and are only served after the password check. See AGENTS.md → "Holiday cards".
import data from "@/data/cards.json";

export type CardLang = "en" | "es";
export type CardType = "zine" | "site";

export interface Card {
  year: number;
  title: string;
  type: CardType;
  languages: CardLang[];
  /** zine only: number of pages */
  pageCount?: number;
  /** zine only: design-PDF page numbers in reading order (used by scripts/build-card.sh) */
  pageOrder?: number[];
  /** public social image path on the cards host (R2 og/<year>.png, no gate) */
  ogImage: string;
  /** one-line note for the hub and link previews: no names or personal details */
  description: string;
  /** zine only: paper size of each language's print sheet */
  print?: Partial<Record<CardLang, string>>;
  /** show on the hub */
  listed: boolean;
}

export const CARDS_HOST = "cards.traviszane.com";
export const cards: Card[] = (data.cards as Card[]).slice().sort((a, b) => b.year - a.year);
export const listedCards = cards.filter((c) => c.listed);
export const cardByYear = (year: number | string) =>
  cards.find((c) => String(c.year) === String(year));

/** Names shown on the gate, hub and social previews. */
export const CARD_FROM = "Travis & Mijael";
export const ogTitle = (c?: Card) =>
  c ? `${CARD_FROM} · Holiday Card ${c.year}` : `${CARD_FROM} · Holiday Cards`;

/** Gated URL of a file in R2 at cards/<year>/<rest>. */
export const cardFile = (year: number, rest: string) => `/files/${year}/${rest}`;
export const coverThumb = (year: number) => cardFile(year, "cover.webp");
export const printPdf = (year: number, lang: CardLang) => cardFile(year, `print/${lang}.pdf`);

/** manifest.json written by scripts/build-card.sh (in R2, gated). */
export interface ZineManifest {
  year: number;
  /** build id, changes on every build (cache-busting for page images) */
  version: string;
  languages: CardLang[];
  pageCount: number;
  width: number;
  height: number;
  /** page text per language, in reading order, for screen readers */
  text: Partial<Record<CardLang, string[]>>;
}

/** [[1],[2,3],[4,5],…,[n]] on wide screens; [[1],[2],…] on phones. Mirrored in viewer-client.ts. */
export function zineViews(pageCount: number, single: boolean): number[][] {
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);
  if (single || pageCount < 3) return pages.map((p) => [p]);
  const views: number[][] = [[1]];
  for (let p = 2; p < pageCount; p += 2) views.push(p + 1 < pageCount ? [p, p + 1] : [p]);
  views.push([pageCount]);
  return views;
}
