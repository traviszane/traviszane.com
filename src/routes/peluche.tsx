import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { plushies, type PlushId } from "@/lib/peluche";
import { askPlushies } from "@/lib/peluche.functions";
import meadow from "@/assets/peluche/meadow.jpg";

export const Route = createFileRoute("/peluche")({
  head: () => ({
    meta: [
      { title: "Peluche Playground · Travis Zane" },
      { name: "description", content: "A tiny pixel meadow where Travis's stuffed animals wander around and chat." },
      { property: "og:title", content: "Peluche Playground · Travis Zane" },
      { property: "og:description", content: "Say hi to Mr. Piggy, PenPen, Miffy, Davey and Cloudy." },
    ],
  }),
  component: Playground,
});

type Pos = { x: number; y: number; flip: boolean };
const START: Pos[] = [
  { x: 12, y: 62, flip: false }, { x: 28, y: 84, flip: false }, { x: 44, y: 58, flip: true },
  { x: 60, y: 84, flip: false }, { x: 76, y: 60, flip: true }, { x: 90, y: 86, flip: true },
];
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)]!;

function Playground() {
  const [pos, setPos] = useState<Pos[]>(START);
  const [lines, setLines] = useState<Record<PlushId, string>>(
    () => Object.fromEntries(plushies.map((p) => [p.id, p.greeting])) as Record<PlushId, string>,
  );
  const [hover, setHover] = useState<{ id: PlushId; line: string } | null>(null);
  const [prompt, setPrompt] = useState("");
  const ask = useServerFn(askPlushies);
  const m = useMutation({
    mutationFn: ask,
    onSuccess: (r) => { if (!r.error) setLines((l) => ({ ...l, ...r.replies })); },
  });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      setPos((ps) => ps.map((p, i) => {
        const home = START[i]!;
        if (Math.random() < 0.45) return p;
        const x = Math.min(home.x + 7, Math.max(home.x - 7, p.x + rand(-6, 6)));
        const y = Math.min(home.y + 6, Math.max(home.y - 6, p.y + rand(-5, 5)));
        return { x, y, flip: x < p.x };
      }));
    }, 2600);
    return () => clearInterval(t);
  }, []);

  return (
    <main className="min-h-screen bg-background">
      <section className="relative mx-auto aspect-[16/10] w-full max-w-6xl overflow-hidden border-b-4 border-foreground sm:mt-6 sm:border-4">
        <img src={meadow} alt="" className="pixelated absolute inset-0 h-full w-full object-cover" />
        <h1 className="absolute left-4 top-3 font-mono text-xs uppercase tracking-[0.3em] text-foreground sm:text-sm">
          <span className="bg-card px-2 py-1">Peluche Playground</span>
        </h1>
        {plushies.map((p, i) => {
          const at = pos[i]!;
          const line = hover?.id === p.id ? hover.line : lines[p.id];
          return (
            <button
              key={p.id}
              type="button"
              aria-label={`${p.name} the ${p.species}`}
              onMouseEnter={() => setHover({ id: p.id, line: pick(p.hoverLines) })}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover({ id: p.id, line: pick(p.hoverLines) })}
              onBlur={() => setHover(null)}
              onClick={() => setHover({ id: p.id, line: pick(p.hoverLines) })}
              className="absolute -translate-x-1/2 -translate-y-full transition-[left,top] duration-[2400ms] ease-in-out"
              style={{ left: `${at.x}%`, top: `${at.y}%`, zIndex: Math.round(at.y) + (hover?.id === p.id ? 100 : 0) }}
            >
              <span className="pointer-events-none absolute bottom-full left-1/2 mb-1 w-max max-w-[11rem] -translate-x-1/2 border-2 border-foreground bg-card px-2 py-1 text-left font-mono text-[10px] leading-snug text-card-foreground shadow-[3px_3px_0_0_var(--foreground)] sm:max-w-[14rem] sm:text-xs">
                <span className="block font-bold">{p.name}</span>
                {line}
              </span>
              <img
                src={p.sprite}
                alt=""
                className="pixelated peluche-bob h-14 w-auto drop-shadow-[0_4px_0_rgba(0,0,0,0.18)] sm:h-24 md:h-28"
                style={{ transform: at.flip ? "scaleX(-1)" : undefined, animationDelay: `${i * 0.23}s` }}
              />
            </button>
          );
        })}
      </section>

      <form
        className="mx-auto flex max-w-3xl flex-col gap-2 px-4 py-6 sm:flex-row"
        onSubmit={(e) => { e.preventDefault(); const v = prompt.trim(); if (v) m.mutate({ data: { prompt: v } }); }}
      >
        <label htmlFor="peluche-prompt" className="sr-only">Say something to the plushies</label>
        <input
          id="peluche-prompt"
          value={prompt}
          maxLength={300}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask the plushies anything…"
          className="min-w-0 flex-1 border-2 border-foreground bg-card px-3 py-2 font-mono text-sm text-card-foreground outline-hidden focus:ring-3 focus:ring-ring"
        />
        <button
          type="submit"
          disabled={m.isPending || !prompt.trim()}
          className="border-2 border-foreground bg-primary px-4 py-2 font-mono text-sm uppercase tracking-widest text-primary-foreground disabled:opacity-50"
        >
          {m.isPending ? "Thinking…" : "Say it"}
        </button>
      </form>
      {m.data?.error && <p className="text-center font-mono text-xs text-muted-foreground">{m.data.error}</p>}
      <p className="pb-8 text-center font-mono text-[11px] text-muted-foreground">Hover or tap a plushie to hear what's on its mind.</p>
    </main>
  );
}
