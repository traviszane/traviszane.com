import { Link } from "@tanstack/react-router";
import { FooterPopover } from "@/components/FooterPopover";
import { prints, PRINT_TIERS } from "@/data/prints";

// Footer "Prints": a popup with three photos, a line about the prints and the starting price. Hover (mouse),
// click, tap or Enter opens it (see FooterPopover); the popup itself links to /prints.
const PICKS = ["tokyo-dance", "throne", "the-after"];
const from = Math.min(...Object.values(PRINT_TIERS).map((t) => t.printOnly.usd));

export function PrintsPreview({ className = "", side = "top" }: { className?: string; side?: "top" | "bottom" }) {
  const picks = PICKS.map((id) => prints.find((p) => p.id === id)!).filter(Boolean);
  return (
    <FooterPopover label="Prints" className={className} side={side}>
      {(close) => (
        <Link to="/prints" onClick={close} className="group block normal-case tracking-normal">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary">◆ Photography</p>
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {picks.map((p) => (
              <img key={p.id} src={p.image} alt="" draggable={false} loading="lazy"
                className="aspect-[4/5] w-full select-none object-cover" onContextMenu={(e) => e.preventDefault()} />
            ))}
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-foreground/80">
            Archival prints from Kyoto, Tokyo, Oaxaca, and more. Editions of five, unframed or framed.
          </p>
          <p className="mt-2 flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            <span>From ${from}</span>
            <span className="text-foreground transition-colors group-hover:text-primary">See all prints →</span>
          </p>
        </Link>
      )}
    </FooterPopover>
  );
}
