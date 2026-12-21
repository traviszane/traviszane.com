import { FooterPopover } from "@/components/FooterPopover";

// Footer "Cards" (after "Prints"): a small festive popup about the holiday cards. Hover (mouse), click, tap or
// Enter opens it (see FooterPopover); the popup links to cards.traviszane.com in a new tab, which asks for the password.
// Nothing private here.
const CARDS_URL = "https://cards.traviszane.com";

const Icon = ({ children, label }: { children: React.ReactNode; label: string }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4"
    strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={label}>
    {children}
  </svg>
);

const ICONS = [
  <Icon key="ornament" label="Ornament"><circle cx="12" cy="14" r="6.5" /><path d="M10.5 7.5h3V6h-3z M12 6V3.5 M5.5 14h13" /></Icon>,
  <Icon key="star" label="Star"><path d="M12 3.5l2.4 5.2 5.6.6-4.2 3.8 1.2 5.5L12 15.8l-5 2.8 1.2-5.5L4 9.3l5.6-.6z" /></Icon>,
  <Icon key="gift" label="Gift"><rect x="4" y="9" width="16" height="11" /><path d="M3 9h18v-3H3z M12 6v14 M12 6c-1-3-5-3-5-1s3 1 5 1c2 0 5 1 5-1s-4-2-5 1" /></Icon>,
  <Icon key="snowflake" label="Snowflake"><path d="M12 3v18 M4.2 7.5l15.6 9 M19.8 7.5l-15.6 9 M9.5 4.5L12 6l2.5-1.5 M9.5 19.5L12 18l2.5 1.5" /></Icon>,
  <Icon key="envelope" label="Envelope"><rect x="3.5" y="6" width="17" height="12" /><path d="M3.5 6l8.5 7 8.5-7" /></Icon>,
];

export function CardsPreview({ className = "", side = "top" }: { className?: string; side?: "top" | "bottom" }) {
  return (
    <FooterPopover label="Cards" className={className} side={side}>
      {(close) => (
        <a href={CARDS_URL} target="_blank" rel="noopener noreferrer" onClick={close} className="group block normal-case tracking-normal">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary">◆ Holiday cards</p>
          <div className="mt-3 flex items-center justify-between text-foreground/80" aria-hidden="true">
            {ICONS}
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-foreground/80">
            Every year I make a holiday card for friends and family. Zines, letters, and little surprises,
            all in one place.
          </p>
          <p className="mt-2 flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            <span>Password only</span>
            <span className="text-foreground transition-colors group-hover:text-primary whitespace-nowrap">Open the cards ↗</span>
          </p>
        </a>
      )}
    </FooterPopover>
  );
}
