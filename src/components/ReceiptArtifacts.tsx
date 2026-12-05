import type { ReactNode } from "react";

// Code-drawn "receipt" cards for quest case studies (no screenshots or embeds): press clippings,
// a script slate, award certificates, a museum wall label and an essay card. Every color comes from the
// theme (border, card, foreground, muted) plus the character's accent `color`, so light and dark mode just work.

export type ReceiptArtifact =
  | { kind: "press"; eyebrow: string; title: string; summary: string; tags: string[]; href?: string }
  | { kind: "slate"; header: string; title: string; role: string; beats: string[] }
  | { kind: "award"; institution: string; title: string; citation: string }
  | { kind: "placard"; eyebrow: string; title: string; note: string }
  | { kind: "essay"; eyebrow: string; title: string; dek: string; quote?: string; href?: string };

const mix = (color: string, pct: number) => `color-mix(in oklab, ${color} ${pct}%, transparent)`;
const eyebrowCls = "font-mono text-[10px] uppercase tracking-[0.22em]";
const titleCls = "font-display uppercase italic tracking-tight text-foreground leading-[0.95]";
const cardCls = "relative h-full overflow-hidden rounded-md border border-border bg-card/60 backdrop-blur-sm";

function MaybeLink({ href, children, className }: { href?: string; children: ReactNode; className: string }) {
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${className} block transition hover:border-foreground/40`}>{children}</a>
  ) : (
    <div className={className}>{children}</div>
  );
}

function Press({ a, color }: { a: Extract<ReceiptArtifact, { kind: "press" }>; color: string }) {
  return (
    <MaybeLink href={a.href} className={cardCls}>
      {/* masthead rules */}
      <div className="h-1" style={{ background: color }} />
      <div className="mx-5 mt-3 border-b border-foreground/15 pb-2">
        <p className={`${eyebrowCls} text-muted-foreground`}>{a.eyebrow}</p>
      </div>
      <div className="px-5 pb-5 pt-4">
        <h3 className={`${titleCls} text-2xl md:text-3xl`}>{a.title}</h3>
        <p className="mt-3 font-serif text-[15px] leading-relaxed text-foreground/85" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
          {a.summary}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {a.tags.map((t) => (
            <span key={t} className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest"
              style={{ borderColor: mix(color, 45), color }}>{t}</span>
          ))}
        </div>
      </div>
    </MaybeLink>
  );
}

function Slate({ a, color }: { a: Extract<ReceiptArtifact, { kind: "slate" }>; color: string }) {
  return (
    <div className={cardCls}>
      {/* clapper stripes */}
      <svg aria-hidden viewBox="0 0 240 14" preserveAspectRatio="none" className="block h-3.5 w-full">
        <rect width="240" height="14" className="fill-foreground" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M${i * 20} 14 L${i * 20 + 10} 0 H${i * 20 + 20} L${i * 20 + 10} 14Z`} fill={color} />
        ))}
      </svg>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border px-5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        <span className="whitespace-nowrap">{a.header}</span>
        <span className="whitespace-nowrap tabular-nums">Reel 01 · 01:00:00:00</span>
      </div>
      <div className="px-5 pb-5 pt-4">
        <h3 className={`${titleCls} text-2xl md:text-3xl`}>{a.title}</h3>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-foreground/80">{a.role}</p>
        <ol className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 font-mono text-[10px] uppercase tracking-[0.18em]">
          {a.beats.map((b, i) => (
            <li key={b} className="flex items-center gap-2">
              <span className="whitespace-nowrap rounded-sm border px-2 py-1" style={{ borderColor: mix(color, 45), color }}>
                <span className="mr-1.5 text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>{b}
              </span>
              {i < a.beats.length - 1 && <span aria-hidden className="text-muted-foreground">→</span>}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function Seal({ color }: { color: string }) {
  // a 12-point rosette with two ribbon tails
  const pts = Array.from({ length: 24 }, (_, i) => {
    const r = i % 2 ? 15 : 19;
    const t = (i / 24) * Math.PI * 2 - Math.PI / 2;
    return `${(24 + r * Math.cos(t)).toFixed(2)},${(22 + r * Math.sin(t)).toFixed(2)}`;
  }).join(" ");
  return (
    <svg aria-hidden viewBox="0 0 48 56" className="h-14 w-12 shrink-0">
      <path d="M15 34 L10 54 L17 49 L21 55 L24 37Z M33 34 L38 54 L31 49 L27 55 L24 37Z" fill={mix(color, 55)} />
      <polygon points={pts} fill={color} />
      <circle cx="24" cy="22" r="11" fill="none" className="stroke-background" strokeWidth="1.4" />
      <path d="M19.5 22.5l3 3 6-6.5" fill="none" className="stroke-background" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Award({ a, color }: { a: Extract<ReceiptArtifact, { kind: "award" }>; color: string }) {
  return (
    <div className={`${cardCls} p-1.5`}>
      {/* double certificate border */}
      <div className="flex h-full flex-col rounded-[3px] border px-4 py-4" style={{ borderColor: mix(color, 35) }}>
        <div className="flex items-start justify-between gap-3">
          <p className={`${eyebrowCls} text-muted-foreground`}>{a.institution}</p>
          <Seal color={color} />
        </div>
        <h3 className={`${titleCls} mt-1 text-xl md:text-2xl`}>{a.title}</h3>
        <p className="mt-2 text-sm italic leading-snug text-foreground/75" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>{a.citation}</p>
      </div>
    </div>
  );
}

function Placard({ a, color }: { a: Extract<ReceiptArtifact, { kind: "placard" }>; color: string }) {
  return (
    <div className={`${cardCls} flex flex-col justify-between p-6`}>
      <div>
        <p className={eyebrowCls} style={{ color }}>{a.eyebrow}</p>
        <div className="mt-3 h-px w-10" style={{ background: color }} />
        <h3 className="mt-4 text-xl font-semibold leading-snug text-foreground md:text-2xl">{a.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-foreground/75">{a.note}</p>
      </div>
      <div className="mt-6 flex items-start justify-between gap-4 border-t border-border pt-3 font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
        <span>Writing · Documentary photography</span>
        <span className="shrink-0 whitespace-nowrap">Los Angeles, CA</span>
      </div>
    </div>
  );
}

function Essay({ a, color }: { a: Extract<ReceiptArtifact, { kind: "essay" }>; color: string }) {
  return (
    <MaybeLink href={a.href} className={`${cardCls} p-6`}>
      <div className="absolute inset-y-0 left-0 w-[3px]" style={{ background: color }} />
      <svg aria-hidden viewBox="0 0 32 24" className="h-6 w-8" fill={color}>
        <path d="M0 24V14C0 6 4 1 12 0l1 3C8 5 6 8 6 12h6v12Zm18 0V14c0-8 4-13 12-14l1 3c-5 2-7 5-7 9h6v12Z" />
      </svg>
      <p className={`${eyebrowCls} mt-4 text-muted-foreground`}>{a.eyebrow}</p>
      <h3 className={`${titleCls} mt-2 text-2xl md:text-3xl`}>{a.title}</h3>
      {a.quote && (
        <blockquote className="mt-3 text-lg italic leading-snug text-foreground/90" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
          “{a.quote}”
        </blockquote>
      )}
      <p className="mt-3 text-sm leading-relaxed text-foreground/75">{a.dek}</p>
      {a.href && <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.22em]" style={{ color }}>Read the essay ↗</p>}
    </MaybeLink>
  );
}

// awards sit three to a row; everything else two to a row
const span: Record<ReceiptArtifact["kind"], string> = {
  press: "lg:col-span-3", slate: "lg:col-span-3", placard: "lg:col-span-3", essay: "lg:col-span-3", award: "lg:col-span-2",
};

export function ReceiptArtifacts({ items, color }: { items: ReceiptArtifact[]; color: string }) {
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
      {items.map((a, i) => (
        <div key={i} className={`${span[a.kind]} ${a.kind === "award" ? "" : "sm:col-span-1"}`}>
          {a.kind === "press" && <Press a={a} color={color} />}
          {a.kind === "slate" && <Slate a={a} color={color} />}
          {a.kind === "award" && <Award a={a} color={color} />}
          {a.kind === "placard" && <Placard a={a} color={color} />}
          {a.kind === "essay" && <Essay a={a} color={color} />}
        </div>
      ))}
    </div>
  );
}

// Small RPG-style badges for the hero receipt cards on a character page.
export type ReceiptIconId = "print-run" | "rank" | "laurel" | "streak";

export function ReceiptIcon({ id, color }: { id: ReceiptIconId; color: string }) {
  const paths: Record<ReceiptIconId, ReactNode> = {
    // a stack of printed copies with a check
    "print-run": (<>
      <path d="M6 7.5h10.5v12H6z" /><path d="M8.5 5h10.5v12" /><path d="M8.5 11h5M8.5 14h3.5" />
    </>),
    // a #1 medal on a ribbon
    rank: (<>
      <path d="M8.5 3.5 12 9l3.5-5.5" /><circle cx="12" cy="14.5" r="5.5" /><path d="M11 13l1.5-1v5.5" />
    </>),
    // a laurel wreath
    laurel: (<>
      <path d="M8 19.5C4.5 17 3.5 12 5.5 7.5M16 19.5c3.5-2.5 4.5-7.5 2.5-12" />
      <path d="M5.2 11.5c1.6.2 2.6 1.2 2.8 2.6M4.8 8.2c1.4.5 2.2 1.5 2.2 2.8M6.5 15.4c1.5-.2 2.6.5 3.1 1.8M18.8 11.5c-1.6.2-2.6 1.2-2.8 2.6M19.2 8.2c-1.4.5-2.2 1.5-2.2 2.8M17.5 15.4c-1.5-.2-2.6.5-3.1 1.8" />
      <path d="M10 20.5h4" />
    </>),
    // a flame for an unbroken streak
    streak: (<>
      <path d="M12 21c-3.6 0-6-2.4-6-5.6 0-3.4 2.8-5 3.4-8.4 2.2 1.3 3 3.2 2.8 5 1-.5 1.8-1.6 2-3 1.9 1.6 3.8 3.8 3.8 6.4 0 3.2-2.4 5.6-6 5.6Z" />
      <path d="M12 21c-1.4 0-2.4-1-2.4-2.3 0-1.4 1.2-2.1 2-3.6 1.4 1 2.8 2.2 2.8 3.6 0 1.3-1 2.3-2.4 2.3Z" />
    </>),
  };
  return (
    <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-sm border"
      style={{ color, borderColor: mix(color, 40), background: mix(color, 10) }}>
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {paths[id]}
      </svg>
    </span>
  );
}
