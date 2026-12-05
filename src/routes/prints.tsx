import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SceneBackdrop } from "@/components/SceneBackdrop";
import { ProtectedImage } from "@/components/ProtectedImage";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { prints, fromPrice, mxn, type Print } from "@/data/prints";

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
    `Hi Travis,\n\nI'd love "${p.title}" (${p.location}, ${p.year}), ${size}.\nFramed or unframed: \nPickup in CDMX or shipping to: \n\nThanks!`,
  )}`;

function PrintsPage() {
  const [open, setOpen] = useState<Print | null>(null);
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
            editions of five (and one that's the only one in the world). Framed or unframed, whichever your wall prefers.
          </p>
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            Pickup in Mexico City · Shipping worldwide · Prices in MXN
          </p>
        </header>

        {/* masonry columns keep every photo at its own shape (no cropping) */}
        <ul className="columns-1 gap-8 sm:columns-2 lg:columns-3 [column-gap:2.5rem]">
          {prints.map((p) => (
            <li key={p.id} className="mb-10 break-inside-avoid">
              <button type="button" onClick={() => setOpen(p)} className="group block w-full text-left" aria-label={`${p.title}: select size or inquire`}>
                <ProtectedImage
                  src={p.image}
                  alt={`${p.title}, ${p.location} (${p.year})`}
                  className="w-full overflow-hidden bg-muted/40 transition-opacity duration-300 group-hover:opacity-90"
                  style={{ aspectRatio: String(p.ratio) }}
                />
                <div className="mt-3 space-y-1">
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="font-mono text-[12px] uppercase tracking-[0.2em] text-foreground">{p.title}</h2>
                    <p className="shrink-0 font-mono text-[12px] tracking-wide text-foreground">
                      {p.soldOut ? "Sold out" : `${p.sizes.length > 1 ? "From " : ""}${mxn(fromPrice(p))}`}
                    </p>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="text-[13px] text-muted-foreground">{p.location} ({p.year})</p>
                    <p className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors group-hover:text-primary">
                      Select size / Inquire →
                    </p>
                  </div>
                </div>
              </button>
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

function PrintDetail({ p }: { p: Print }) {
  const [size, setSize] = useState(0);
  const s = p.sizes[size]!;
  const sizeText = s.dimensions ? `${s.label}, ${s.dimensions}` : s.label;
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
            {p.location} ({p.year}) · {p.editionNote}
          </p>
        </div>
        <DialogDescription className="text-sm leading-relaxed text-foreground/80">{p.description}</DialogDescription>
        <p lang="es" className="-mt-2 text-[13px] italic leading-relaxed text-muted-foreground">{p.descriptionEs}</p>

        {p.sizes.length > 1 && (
          <fieldset>
            <legend className="mb-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Size</legend>
            <div className="flex flex-wrap gap-2">
              {p.sizes.map((z, i) => (
                <button key={z.label} type="button" onClick={() => setSize(i)} aria-pressed={i === size}
                  className={`border px-3 py-2 font-mono text-[11px] uppercase tracking-[0.15em] transition-colors ${i === size ? "border-primary text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>
                  {z.label}{z.dimensions ? ` · ${z.dimensions}` : ""}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="border-t border-border pt-4">
          <p className="font-mono text-lg tracking-wide">{mxn(s.priceMXN)}{s.priceUSD ? <span className="ml-2 text-sm text-muted-foreground">(~{s.priceUSD} USD)</span> : null}</p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {sizeText}. Available framed or unframed; pickup in Mexico City or shipping worldwide.
          </p>
        </div>

        {p.soldOut ? (
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">Sold out</p>
        ) : s.stripeUrl ? (
          <a href={s.stripeUrl} target="_blank" rel="noopener noreferrer"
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
