// A stage-select style place picker: a grid of little square snapshots grouped by section.
// Hovering (or focusing) a square shows its name on the plate at the top; clicking travels there.
import { useEffect, useRef, useState } from "react";
import { Map as MapIcon, X } from "lucide-react";
import { SECTIONS, scenes, thumbOf, flagOf, type Scene } from "@/lib/peluche-scenes";

const SECTION_ES: Record<string, string> = { New: "Nuevo", "Travel Log": "Bitácora", "???": "???", Home: "Casa" };

export function StageSelect({ current, onPick, t, lang, revealed }: { current: Scene; onPick: (i: number) => void; t: (s: string) => string; lang: string; revealed: Set<string> }) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<Scene | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", key);
    panel.current?.querySelector<HTMLButtonElement>("[aria-current=true]")?.focus();
    return () => window.removeEventListener("keydown", key);
  }, [open]);
  const es = lang === "es";
  const shown = hover ?? current;
  return (
    <>
      <button type="button" onClick={() => { setHover(null); setOpen(true); }} aria-haspopup="dialog" aria-expanded={open}
        className="flex min-w-0 items-center gap-2 border-2 border-foreground bg-card py-1 pl-1 pr-2.5 font-mono text-[11px] uppercase tracking-widest text-card-foreground shadow-[2px_2px_0_0_var(--foreground)] hover:bg-muted">
        <img src={thumbOf(current)} alt="" className="pixelated size-7 shrink-0 border border-foreground object-cover" />
        <MapIcon aria-hidden className="size-3.5 shrink-0" />
        <span>{es ? "Lugares" : "Places"}</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center bg-black/55 p-3 backdrop-blur-[2px]" onPointerDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div ref={panel} role="dialog" aria-modal="true" aria-label={es ? "Elige un lugar" : "Choose a place"}
            className="peluche-stage-panel relative flex max-h-[92vh] w-[min(64rem,100%)] flex-col border-4 border-foreground bg-background font-mono text-foreground shadow-[6px_6px_0_0_var(--foreground)]">
            <div className="flex items-center gap-3 border-b-4 border-foreground px-3 py-2">
              <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{es ? "Elige tu escenario" : "Select stage"}</span>
              <span aria-live="polite" className="peluche-rainbow min-w-0 flex-1 truncate bg-card px-2 py-1 text-center text-xs uppercase tracking-[0.2em] text-card-foreground sm:text-sm">
                <span className={shown.section === "new" && !revealed.has(shown.id) ? "inline-block select-none blur-[5px]" : undefined}>{t(shown.label)}</span>{(shown.section !== "new" || revealed.has(shown.id)) && <span className="ml-1.5 normal-case tracking-normal">{flagOf(shown)}</span>}
              </span>
              <button type="button" onClick={() => setOpen(false)} aria-label={es ? "Cerrar" : "Close"} className="p-1 hover:bg-muted"><X className="size-4" /></button>
            </div>
            <div className="overflow-y-auto px-3 pb-4 pt-2" onPointerLeave={() => setHover(null)}>
              {SECTIONS.map((sec) => {
                const list = sec.ids.map((id) => scenes.findIndex((s) => s.id === id)).filter((i) => i >= 0);
                if (!list.length) return null;
                return (
                  <section key={sec.id} className="mt-2">
                    <h3 className={`mb-1.5 text-[10px] uppercase tracking-[0.3em] ${sec.id === "new" ? "peluche-sparkle-text" : "text-muted-foreground"}`}>{es ? SECTION_ES[sec.label] : sec.label}</h3>
                    <ul className="grid grid-cols-[repeat(auto-fill,minmax(4.25rem,1fr))] gap-1.5 sm:grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))]">
                      {list.map((i) => {
                        const s = scenes[i]!;
                        const here = s.id === current.id;
                        const isNew = sec.id === "new";
                        return (
                          <li key={s.id} className="relative">
                            <button type="button" aria-current={here} aria-label={isNew && !revealed.has(s.id) ? (es ? "Lugar sorpresa" : "Surprise place") : t(s.label)}
                              onPointerEnter={() => setHover(s)} onFocus={() => setHover(s)}
                              onClick={() => { onPick(i); setOpen(false); }}
                              className={`group/tile relative block aspect-square w-full overflow-hidden border-2 outline-none transition-transform hover:z-10 hover:scale-110 focus-visible:z-10 focus-visible:scale-110 ${isNew ? "peluche-sparkle-border" : here ? "border-primary" : "border-foreground"} ${here ? "ring-4 ring-primary" : ""}`}>
                              <img src={thumbOf(s)} alt="" draggable={false} className={`pixelated size-full object-cover ${isNew && !here ? "saturate-150" : ""}`} />
                              {(!isNew || revealed.has(s.id)) && <span aria-hidden className="absolute bottom-0.5 right-0.5 text-[13px] leading-none drop-shadow-[0_1px_1px_rgb(0_0_0/0.6)]">{flagOf(s)}</span>}
                              {isNew && [0, 1, 2].map((k) => <span key={k} aria-hidden className="peluche-tile-spark" style={{ left: `${[14, 72, 40][k]}%`, top: `${[18, 30, 74][k]}%`, animationDelay: `${k * 0.55}s` }} />)}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
