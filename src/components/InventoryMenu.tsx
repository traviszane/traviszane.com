import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

const linkCls =
  "block px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors whitespace-nowrap";

const external = [
  { label: "Eyes on AI", href: "https://eyesonai.traviszane.com" },
  { label: "Marketing OS Kit", href: "https://kit.traviszane.com" },
  { label: "Zine Room", href: "https://zineroom.traviszane.com" },
  { label: "OCDJ", href: "https://ocdj.traviszane.com" },
  { label: "Peluche Playground", href: "https://peluche.traviszane.com" },
];

// Opens on hover (desktop) and on tap/click (phones, where hover and focus don't fire reliably).
export function InventoryMenu({ align = "left" }: { align?: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const shown = open ? "visible opacity-100" : "invisible opacity-0";
  return (
    <div ref={root} className="group relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`font-mono text-[9px] tracking-[0.12em] sm:text-[11px] sm:tracking-[0.18em] uppercase hover:text-foreground group-hover:text-foreground transition-colors ${open ? "text-foreground" : "text-muted-foreground"}`}
      >
        Inventory
      </button>
      <div
        className={`${shown} [@media(hover:hover)]:group-hover:visible [@media(hover:hover)]:group-hover:opacity-100 transition-opacity absolute top-full pt-2 z-50 ${align === "right" ? "right-0" : "left-1/2 -translate-x-1/2"}`}
      >
        <div
          role="menu"
          className="rounded-md border border-border bg-card/95 backdrop-blur-sm py-1 shadow-lg"
        >
          <Link to="/about" role="menuitem" className={linkCls} onClick={() => setOpen(false)}>
            About
          </Link>
          {external.map((e) => (
            <a
              key={e.href}
              href={e.href}
              target="_blank"
              rel="noopener noreferrer"
              role="menuitem"
              className={linkCls}
              onClick={() => setOpen(false)}
            >
              {e.label} ↗
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
