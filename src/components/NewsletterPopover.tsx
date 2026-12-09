import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// Footer "Newsletter" link: opens a small sign-up card in place, so nobody has to leave the page.
// The form posts straight to Substack, which confirms in a new tab. The full page at /newsletter stays for sharing.
//
// How it opens and closes:
// - a short hover opens it as a preview (it doesn't grab the cursor); moving the mouse away closes it again,
// - but once you click into it, type, or opened it with a click/tap, it stays until you close it
//   (the ×, Escape, clicking outside, or submitting), so it never vanishes halfway through an email.
export const SUBSTACK = "https://sleepoverxyz.substack.com";

const OPEN_DELAY = 150;
const CLOSE_DELAY = 300;

export function NewsletterPopover({ className = "", side = "top" }: { className?: string; side?: "top" | "bottom" }) {
  const [open, setOpen] = useState(false);
  const pinned = useRef(false); // true once opened by click or engaged with
  const byHover = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const set = (o: boolean) => {
    clearTimeout(timer.current);
    if (!o) pinned.current = false;
    setOpen(o);
  };
  const hoverIn = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    if (!open) timer.current = setTimeout(() => { byHover.current = true; setOpen(true); }, OPEN_DELAY);
  };
  const hoverOut = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    if (!pinned.current) timer.current = setTimeout(() => setOpen(false), CLOSE_DELAY);
  };
  const pin = () => { pinned.current = true; clearTimeout(timer.current); };

  return (
    <Popover open={open} onOpenChange={set}>
      <PopoverTrigger
        className={className}
        onPointerEnter={hoverIn}
        onPointerLeave={hoverOut}
        onClick={(e) => {
          // a click on an open hover preview keeps it open (pinned) instead of toggling it shut
          if (open && !pinned.current) { e.preventDefault(); pin(); return; }
          byHover.current = false;
          pinned.current = true;
        }}
      >
        Newsletter
      </PopoverTrigger>
      <PopoverContent
        side={side}
        sideOffset={10}
        onPointerEnter={hoverIn}
        onPointerLeave={hoverOut}
        onPointerDown={pin}
        onFocusCapture={pin}
        onOpenAutoFocus={(e) => { if (byHover.current) e.preventDefault(); }}
        className="relative w-[min(92vw,340px)] rounded-md border-border bg-card/95 p-5 backdrop-blur-sm"
      >
        <button type="button" onClick={() => set(false)} aria-label="Close"
          className="absolute right-2.5 top-2.5 rounded-sm p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
          <X className="h-3.5 w-3.5" />
        </button>
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary">☼ Newsletter</p>
        <p className="mt-1 font-display text-2xl uppercase italic leading-none tracking-tight">Sleepover</p>
        <p className="mt-2 text-[13px] normal-case leading-relaxed tracking-normal text-foreground/80">
          How we connect in modern life: to ourselves, to each other, and to the places we live. Every other Thursday
          (…or something like that).
        </p>
        <form action={`${SUBSTACK}/api/v1/free?nojs=true`} method="post" target="_blank" onSubmit={() => setTimeout(() => set(false), 300)}
          className="mt-4 flex flex-col gap-2">
          <label htmlFor="nl-pop-email" className="sr-only">Email</label>
          <input id="nl-pop-email" type="email" name="email" required autoComplete="email" placeholder="you@email.com"
            className="rounded-md border border-border bg-background/70 px-3 py-2.5 text-sm normal-case tracking-normal placeholder:text-muted-foreground focus:border-primary focus:outline-none" />
          <button type="submit"
            className="rounded-md bg-primary px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-primary-foreground transition-colors hover:bg-primary/90">
            Join the sleepover →
          </button>
        </form>
        <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
          Free · Or read it at{" "}
          <a href="https://www.sleepover.life/" target="_blank" rel="noopener noreferrer" className="text-foreground hover:text-primary">sleepover.life ↗</a>
        </p>
      </PopoverContent>
    </Popover>
  );
}
