import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// The popup behind each footer link (Newsletter, Prints, Cards). It works the same with a mouse, a finger
// and a keyboard, and the way out is always a link inside the popup:
// - mouse: a short hover opens it as a preview (it doesn't grab focus); moving away closes it again,
// - click, tap, Enter or Space opens it and it stays (so does a hover preview you click or type into),
//   until the ×, Escape, a click or tap outside, or `close()` from inside (e.g. after a form is sent).
// Hover only counts for real mice (pointerType "mouse"), so on phones the first tap opens it instead
// of following a link.
const OPEN_DELAY = 150;
const CLOSE_DELAY = 300;

export function FooterPopover({
  label,
  className = "",
  side = "top",
  contentClassName = "w-[min(92vw,300px)] p-4",
  children,
}: {
  label: ReactNode;
  className?: string;
  side?: "top" | "bottom";
  contentClassName?: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pinned = useRef(false); // true once opened by click/tap/keys or engaged with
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
        className={`uppercase ${className}`}
        onPointerEnter={hoverIn}
        onPointerLeave={hoverOut}
        onClick={(e) => {
          // a click on an open hover preview keeps it open (pinned) instead of toggling it shut
          if (open && !pinned.current) { e.preventDefault(); pin(); return; }
          byHover.current = false;
          pinned.current = true;
        }}
      >
        {label}
      </PopoverTrigger>
      <PopoverContent
        side={side}
        sideOffset={10}
        collisionPadding={12}
        onPointerEnter={hoverIn}
        onPointerLeave={hoverOut}
        onPointerDown={pin}
        onFocusCapture={pin}
        onOpenAutoFocus={(e) => { if (byHover.current) e.preventDefault(); }}
        className={`relative rounded-md border-border bg-card/95 backdrop-blur-sm ${contentClassName}`}
      >
        <button type="button" onClick={() => set(false)} aria-label="Close"
          className="absolute right-2.5 top-2.5 z-10 rounded-sm p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
          <X className="h-3.5 w-3.5" />
        </button>
        {children(() => set(false))}
      </PopoverContent>
    </Popover>
  );
}
