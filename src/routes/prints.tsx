import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SceneBackdrop } from "@/components/SceneBackdrop";
import { ProtectedImage } from "@/components/ProtectedImage";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { prints, fromPrice, usd, mxn, editionBadge, tiersOf, type Format, type Print } from "@/data/prints";

const TITLE = "Prints — Travis Zane";
const DESC =
  "Fine-art photography prints by Travis Zane from Kyoto, Tokyo, Oaxaca, Mexico City, Iguazú and California, in small editions of five.";

export const Route = createFileRoute("/prints")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "https://traviszane.com/prints" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: "https://traviszane.com/prints" }],
  }),
  component: PrintsPage,
});

const inquiry = (p: Print, size: string) =>
  `mailto:travis@traviszane.com?subject=${encodeURIComponent(`Print: ${p.title} (${size})`)}&body=${encodeURIComponent(
    `Hi Travis,\n\nI'd love "${p.title}" (${p.location}, ${p.year}): ${size}.\nShip to (for print only): \n\nThanks!`,
  )}`;

// Hover (mouse) shows the details over the photo; touch screens show them under it.
const overlay =
  "pt-4 [@media(hover:hover)]:absolute [@media(hover:hover)]:inset-0 [@media(hover:hover)]:flex [@media(hover:hover)]:flex-col [@media(hover:hover)]:justify-end [@media(hover:hover)]:p-6 md:[@media(hover:hover)]:p-8 [@media(hover:hover)]:bg-gradient-to-t [@media(hover:hover)]:from-black/85 [@media(hover:hover)]:via-black/45 [@media(hover:hover)]:to-black/0 [@media(hover:hover)]:text-white [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:transition-opacity [@media(hover:hover)]:duration-300 group-hover:opacity-100 group-focus-visible:opacity-100";

function PrintCard({ p, onOpen, hero }: { p: Print; onOpen: () => void; hero?: boolean }) {
  return (
    <button type="button" onClick={onOpen} aria-label={`${p.title}: choose size and format`}
      className="group relative block w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-primary">
      <ProtectedImage src={p.image} alt={`${p.title}, ${p.location} (${p.year})`} eager={hero}
        className="w-full bg-muted/40" style={{ aspectRatio: String(p.ratio) }} />
      <div className={overlay}>
        <p className={`font-display uppercase italic leading-none tracking-tight ${hero ? "text-3xl md:text-5xl" : "text-2xl md:text-3xl"}`}>{p.title}</p>
        <p className={`mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground [@media(hover:hover)]:text-white/75`}>
          {p.location} · {p.year}
        </p>
        <p className={`mt-3 max-w-[52ch] text-sm leading-relaxed text-foreground/80 [@media(hover:hover)]:text-white/90`}>{p.description}</p>
        <p className={`mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground [@media(hover:hover)]:text-white/80`}>
          <span className={`text-sm normal-case tracking-normal text-foreground [@media(hover:hover)]:text-white`}>
            {p.soldOut ? "Sold out" : `From ${usd(fromPrice(p))}`}
          </span>
          <span className="border border-current px-1.5 py-0.5 text-[10px]">{editionBadge(p)}</span>
          <span className="text-primary underline underline-offset-4 [@media(hover:hover)]:text-white">Choose size &amp; format →</span>
        </p>
      </div>
    </button>
  );
}

function PrintsPage() {
  const [open, setOpen] = useState<Print | null>(null);
  const [hero, ...rest] = prints;
  return (
    <div className="relative min-h-screen overflow-hidden">
      <SceneBackdrop />
      <SiteHeader />

      <main className="relative z-10 mx-auto max-w-7xl px-6 pb-24 md:px-10">
        <header className="max-w-2xl py-6 md:py-10">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.35em] text-primary">◆ Photography</p>
          <h1 className="font-display uppercase italic text-4xl md:text-6xl leading-none tracking-tight">Prints</h1>
          <p className="mt-5 text-sm md:text-[15px] leading-relaxed text-foreground/80">
            Photos from the places I keep getting lost in—Kyoto, Tokyo, Oaxaca, a metro car in Mexico City—printed in
            editions of five (and one that's the only one in the world). Every print is an archival pigment print: unframed
            and shipped anywhere in the world, or with a custom frame and anti-reflective glass for pickup in Mexico City.
          </p>
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            Small 6 × 10" · Medium 16 × 24" · Large 24 × 36" · Prices in USD &amp; MXN
          </p>
        </header>

        {hero && (
          <div className="mb-8 md:mb-10">
            <PrintCard p={hero} hero onOpen={() => setOpen(hero)} />
          </div>
        )}
        {/* two big columns; masonry keeps every photo at its own shape (no cropping) */}
        <ul className="columns-1 md:columns-2 [column-gap:2rem] md:[column-gap:2.5rem]">
          {rest.map((p) => (
            <li key={p.id} className="mb-8 break-inside-avoid md:mb-10">
              <PrintCard p={p} onOpen={() => setOpen(p)} />
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-3 font-mono text-[11px] uppercase tracking-[0.25em]">
          <a href="mailto:travis@traviszane.com?subject=Prints" className="border border-primary/50 text-primary px-4 py-2.5 transition-colors hover:bg-primary/10">
            Ask about a print →
          </a>
          <Link to="/" className="border border-border px-4 py-2.5 text-foreground transition-colors hover:text-primary">
            ← Back to Character Select
          </Link>
        </div>
      </main>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[92vh] w-[94vw] max-w-5xl overflow-y-auto rounded-md border-border bg-card p-0 sm:rounded-md">
          {open && <PrintDetail p={open} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

const FORMATS: { id: Format; label: string }[] = [
  { id: "printOnly", label: "Print only" },
  { id: "framed", label: "Framed — frame & anti-reflective glass (pickup in Mexico City)" },
];

const choiceCls = (on: boolean) =>
  `border px-3 py-2 text-left font-mono text-[11px] uppercase tracking-[0.15em] transition-colors ${on ? "border-primary text-primary" : "border-border text-muted-foreground hover:text-foreground"}`;

function PrintDetail({ p }: { p: Print }) {
  const tiers = tiersOf(p);
  // opens on the smallest size (the card's "From" price); print only is the default format
  const [tierIdx, setTierIdx] = useState(0);
  const [format, setFormat] = useState<Format>("printOnly");
  const t = tiers[tierIdx]!;
  const price = t[format];
  const sizeText = `${t.sizeName} ${t.label}, ${t.edition}, ${format === "framed" ? "framed (pickup in Mexico City)" : "print only"}`;
  return (
    <div className={`grid gap-0 ${p.aspectRatio === "landscape" ? "" : "md:grid-cols-[1.3fr_1fr]"}`}>
      <div className="flex items-center justify-center bg-muted/40 p-4 md:p-6">
        <ProtectedImage src={p.image} alt={`${p.title}, ${p.location} (${p.year})`} eager
          className="max-h-[70vh] w-auto" style={{ aspectRatio: String(p.ratio), maxWidth: "100%" }} />
      </div>
      <div className="flex flex-col gap-5 p-6 md:p-8">
        <div>
          <DialogTitle className="font-display uppercase italic text-3xl leading-none tracking-tight">{p.title}</DialogTitle>
          <p className="mt-2 text-sm text-muted-foreground">
            {p.location} ({p.year}) · {editionBadge(p)}
          </p>
        </div>
        <DialogDescription className="text-sm leading-relaxed text-foreground/80">{p.description}</DialogDescription>
        <p lang="es" className="-mt-2 text-[13px] italic leading-relaxed text-muted-foreground">{p.descriptionEs}</p>

        <fieldset>
          <legend className="mb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Size</legend>
          <div className="flex flex-wrap gap-2">
            {tiers.map((z, i) => (
              <button key={z.id} type="button" onClick={() => setTierIdx(i)} aria-pressed={i === tierIdx} className={choiceCls(i === tierIdx)}>
                {z.sizeName} · {z.label} · {z.edition}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Format</legend>
          <div className="flex flex-col gap-2">
            {FORMATS.map((f) => (
              <button key={f.id} type="button" onClick={() => setFormat(f.id)} aria-pressed={format === f.id} className={choiceCls(format === f.id)}>
                {f.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="border-t border-border pt-4">
          <p className="font-mono text-lg tracking-wide" aria-live="polite">
            {usd(price.usd)} USD <span className="text-sm text-muted-foreground">/ {mxn(price.mxn)}</span>
          </p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {format === "framed"
              ? "Framed pieces come in a custom frame with anti-reflective glass and are available for local pickup in Mexico City only."
              : "Archival pigment print, unframed, shipped anywhere in the world."}
          </p>
        </div>

        {p.soldOut ? (
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">Sold out</p>
        ) : p.stripeUrl ? (
          <a href={p.stripeUrl} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center justify-center self-start rounded-md bg-primary px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] text-primary-foreground hover:bg-primary/90 transition-colors">
            Buy this print →
          </a>
        ) : (
          <a href={inquiry(p, sizeText)}
            className="inline-flex items-center justify-center self-start rounded-md bg-primary px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] text-primary-foreground hover:bg-primary/90 transition-colors">
            Inquire about this print →
          </a>
        )}
      </div>
    </div>
  );
}
