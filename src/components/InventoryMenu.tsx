import { Link } from "@tanstack/react-router";

const linkCls =
  "block px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors whitespace-nowrap";

const external = [
  { label: "Eyes on AI", href: "https://eyesonai.traviszane.com" },
  { label: "Zine Room", href: "https://zineroom.traviszane.com" },
  { label: "OCDJ", href: "https://ocdj.traviszane.com" },
];

export function InventoryMenu({ align = "left" }: { align?: "left" | "right" }) {
  return (
    <div className="group relative">
      <button
        type="button"
        aria-haspopup="menu"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground group-hover:text-foreground group-focus-within:text-foreground transition-colors"
      >
        Inventory
      </button>
      <div
        className={`invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity absolute top-full pt-2 z-50 ${align === "right" ? "right-0" : "left-1/2 -translate-x-1/2"}`}
      >
        <div role="menu" className="rounded-md border border-border bg-card/95 backdrop-blur-sm py-1 shadow-lg">
          <Link to="/about" role="menuitem" className={linkCls}>About</Link>
          {external.map((e) => (
            <a key={e.href} href={e.href} target="_blank" rel="noopener noreferrer" role="menuitem" className={linkCls}>
              {e.label} ↗
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
