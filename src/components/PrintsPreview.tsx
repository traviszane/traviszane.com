import { Link } from "@tanstack/react-router";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { prints, PRINT_TIERS } from "@/data/prints";

// Footer "Prints" link: hovering shows a small preview (three photos, sizes, starting price); clicking or tapping
// goes to /prints. It's a preview with nothing to fill in, so it simply closes when the mouse leaves.
const PICKS = ["tokyo-dance", "throne", "the-after"];
const from = Math.min(...Object.values(PRINT_TIERS).map((t) => t.printOnly.usd));

export function PrintsPreview({ className = "", side = "top" }: { className?: string; side?: "top" | "bottom" }) {
  const picks = PICKS.map((id) => prints.find((p) => p.id === id)!).filter(Boolean);
  return (
    <HoverCard openDelay={150} closeDelay={150}>
      <HoverCardTrigger asChild>
        <Link to="/prints" className={className}>Prints</Link>
      </HoverCardTrigger>
      <HoverCardContent side={side} sideOffset={10} className="w-[300px] rounded-md border-border bg-card/95 p-4 backdrop-blur-sm">
        <Link to="/prints" className="group block normal-case tracking-normal">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary">◆ Photography</p>
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {picks.map((p) => (
              <img key={p.id} src={p.image} alt="" draggable={false} loading="lazy"
                className="aspect-[4/5] w-full select-none object-cover" onContextMenu={(e) => e.preventDefault()} />
            ))}
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-foreground/80">
            Archival prints from Kyoto, Tokyo, Oaxaca and more. Editions of five, unframed or framed.
          </p>
          <p className="mt-2 flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            <span>From ${from}</span>
            <span className="text-foreground transition-colors group-hover:text-primary">See all prints →</span>
          </p>
        </Link>
      </HoverCardContent>
    </HoverCard>
  );
}
