import { ArrowRight } from "lucide-react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SceneBackdrop } from "@/components/SceneBackdrop";
import { CharacterSprite } from "@/components/CharacterSprite";
import { ChangeCharacterMenu } from "@/components/ChangeCharacterMenu";
import { characters, characterList, type Chapter, type CharacterId } from "@/lib/characters";
import { ReceiptIcon } from "@/components/ReceiptArtifacts";
import { ProtectedImage } from "@/components/ProtectedImage";
import { prints } from "@/data/prints";

const PREVIEW = ["tokyo-dance", "throne", "the-after", "meditation"];



export const Route = createFileRoute("/$character")({
  beforeLoad: ({ params }) => {
    if (!(params.character in characters)) throw notFound();
  },
  head: ({ params }) => {
    const c = characters[params.character as CharacterId];
    if (!c) return { meta: [{ title: "Not found" }] };
    const base = c.blurb.slice(0, 155);
    const desc = base.length >= 50 ? base : `${c.name}, ${c.className}—${base}`.slice(0, 160);
    const url = `https://traviszane.com/${params.character}`;
    return {
      meta: [
        { title: `${c.name} — Travis Zane` },
        { name: "description", content: desc },
        { property: "og:title", content: `${c.name} — Travis Zane` },
        { property: "og:description", content: desc },
        { property: "og:url", content: url },
        { name: "twitter:title", content: `${c.name} — Travis Zane` },
        { name: "twitter:description", content: desc },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: CharacterPage,
});

function CharacterPage() {
  const { character: id } = Route.useParams();
  const c = characters[id as CharacterId];
  const color = `var(${c.colorVar})`;
  const fileIndex = characterList.findIndex((ch) => ch.id === id);
  const fileNumber = String(fileIndex + 1).padStart(2, "0");

  return (
    <div className="relative min-h-screen overflow-hidden">
      <SceneBackdrop />
      <SiteHeader />

      <main className="relative z-10 mx-auto max-w-7xl px-6 pb-24 md:px-10">
        <div className="flex items-center justify-between gap-6 sm:gap-10">
          <ChangeCharacterMenu currentId={id as CharacterId} />
          <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted-foreground text-right shrink-0">
            Class <span style={{ color }}>{fileNumber}</span>
          </span>
        </div>


        <section className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.4fr] anim-fade-up">
          <div
            className="relative flex flex-col rounded-md border border-border bg-card/60 backdrop-blur-sm overflow-hidden min-h-[22rem] lg:min-h-[28rem]"
            style={{
              background: `radial-gradient(ellipse at 50% 80%, color-mix(in oklab, ${color} 30%, transparent) 0%, transparent 70%), color-mix(in oklab, var(--card) 80%, transparent)`,
            }}
          >
            <div
              aria-hidden
              className="absolute top-3 left-3 right-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground z-10"
            >
              <span>Profile</span>
              <span style={{ color }}>● Active</span>
            </div>
            <div className="relative flex-1 flex items-end justify-center px-4 pt-10 pb-4 min-h-0">
              <CharacterSprite character={c} size="lg" active playOnce />
            </div>
            <Brackets />
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
                Class <span style={{ color }}>{fileNumber}</span> · Lvl 99
              </div>
              <h1 className="mt-1 font-display uppercase italic text-4xl md:text-6xl leading-[0.9] tracking-tight text-foreground">
                {c.name}
              </h1>
              <p className="mt-2 italic text-base" style={{ color }}>
                {c.tagline}
              </p>
              <p className="mt-3 max-w-xl text-sm text-muted-foreground leading-relaxed">{c.blurb}</p>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-3">
                <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  Stats
                </div>
                <div className="font-mono text-[9px] uppercase tracking-[0.22em]" style={{ color }}>
                  MAX
                </div>
              </div>
              <div className="space-y-2">
                {c.stats.map((s) => (
                  <div key={s.label}>
                    <div className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
                      <span className="text-foreground/80">{s.label}</span>
                      <span style={{ color }}>{s.value}</span>
                    </div>
                    <div
                      className="mt-1 h-2 w-full overflow-hidden rounded-sm border"
                      style={{
                        borderColor: `color-mix(in oklab, ${color} 30%, transparent)`,
                        background: `color-mix(in oklab, ${color} 8%, transparent)`,
                      }}
                    >
                      <div
                        className="h-full"
                        style={{
                          width: `${s.value}%`,
                          background: `linear-gradient(90deg, color-mix(in oklab, ${color} 60%, transparent), ${color})`,
                          boxShadow: `0 0 12px color-mix(in oklab, ${color} 50%, transparent)`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-3">
                <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  XP Earned
                </div>
                <div className="font-mono text-[9px] uppercase tracking-[0.22em]" style={{ color }}>
                  ▲ Receipts
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {c.xp.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-sm border border-border bg-background/30 px-3 py-2.5"
                    style={{
                      boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${color} 10%, transparent)`,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground leading-tight">
                        {s.label}
                      </div>
                      {s.icon && <ReceiptIcon id={s.icon} color={color} />}
                    </div>
                    <div
                      className="mt-1 font-display italic text-3xl tabular-nums leading-none"
                      style={{ color }}
                    >
                      {s.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground mb-3">
                Equipped Abilities
              </div>
              <div className="flex flex-wrap gap-2">
                {c.abilities.map((a) => (
                  <span
                    key={a}
                    className="rounded-full border px-3 py-1 text-xs font-mono uppercase tracking-wider"
                    style={{
                      borderColor: `color-mix(in oklab, ${color} 50%, transparent)`,
                      color,
                    }}
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {questSections(c.chapters).map((sec, si) => (
          <section key={sec.group} className={si === 0 ? "mt-12" : "mt-14"}>
            <div className="flex items-end justify-between gap-6 border-b border-border pb-4">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
                  ◆ {si === 0 ? "Quest Log" : "Quest Log, continued"}
                </div>
                <h2 className="mt-2 font-display uppercase italic text-3xl md:text-5xl tracking-tight">{sec.group}</h2>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                {sec.quests.length} {sec.quests.length === 1 ? "quest" : "quests"}
              </span>
            </div>

            <ol className={sec.quests.some((q) => q.ch.featured) ? "mt-8 space-y-4" : "mt-6 grid gap-3 md:grid-cols-2"}>
              {sec.quests.map(({ ch, n }) => (
                <li key={ch.title} className="contents">
                  {ch.featured ? (
                    <QuestCard id={id} ch={ch} n={n} color={color} />
                  ) : (
                    <CompactQuestCard id={id} ch={ch} n={n} color={color} />
                  )}
                </li>
              ))}
            </ol>
          </section>
        ))}

        {id === "creator" && (
          <section className="mt-16">
            <Link to="/prints" className="group block">
              <div className="flex items-end justify-between gap-6 border-b border-border pb-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted-foreground transition-colors group-hover:text-primary">
                  Selected photography available as prints →
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {prints.filter((p) => PREVIEW.includes(p.id)).map((p) => (
                  <ProtectedImage key={p.id} src={p.image} alt={`${p.title}, ${p.location}`}
                    className="aspect-[4/5] overflow-hidden bg-muted/40 transition-opacity group-hover:opacity-90 [&_img]:object-cover" />
                ))}
              </div>
            </Link>
          </section>
        )}

        <section className="mt-20 rounded-md border border-border bg-card/60 p-8 backdrop-blur-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
                ☷ End of path
              </div>
              <h3 className="mt-2 font-display uppercase italic text-2xl md:text-4xl tracking-tight">
                Ready to start a quest together?
              </h3>
              <p className="mt-1 text-muted-foreground max-w-lg">
                If something here resonates—a project, a collaboration, a conversation—send a note. I read everything.
              </p>
            </div>
            <a
              href="mailto:travis@traviszane.com"
              className="inline-flex items-center justify-center self-start rounded-md bg-primary px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Send a letter →
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}





/** Quests grouped by their section, keeping their running number. */
function questSections(chapters: Chapter[]) {
  const out: { group: string; quests: { ch: Chapter; n: number }[] }[] = [];
  chapters.forEach((ch, i) => {
    const group = ch.group ?? "Experience";
    let sec = out.find((s) => s.group === group);
    if (!sec) out.push((sec = { group, quests: [] }));
    sec.quests.push({ ch, n: i + 1 });
  });
  return out;
}

const cardCls =
  "group relative rounded-md border border-border bg-card/60 backdrop-blur-sm transition-all hover:border-primary/70 hover:-translate-y-0.5 anim-fade-up";

function QuestLink({ id, ch, className, children }: { id: string; ch: Chapter; className: string; children: React.ReactNode }) {
  return ch.slug ? (
    <Link to="/$character/$quest" params={{ character: id, quest: ch.slug }} className={className}>
      {children}
    </Link>
  ) : (
    <div className={className}>{children}</div>
  );
}

/** Full card: goal, outcome and tags. The client is plain text here (the quest page links it), since a link can't sit inside the card's link. */
function QuestCard({ id, ch, n, color }: { id: string; ch: Chapter; n: number; color: string }) {
  return (
    <QuestLink id={id} ch={ch} className={`${cardCls} grid grid-cols-[auto_1fr] md:grid-cols-[auto_1fr_auto] items-center gap-4 md:gap-6 px-5 py-5 md:px-6`}>
      <div className="self-start font-display italic text-3xl tabular-nums" style={{ color }}>
        {String(n).padStart(2, "0")}
      </div>
      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">{ch.meta}</div>
        <h3 className="mt-1 font-display uppercase italic text-2xl text-foreground tracking-tight">{ch.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground max-w-2xl">{ch.description}</p>
        {ch.details?.client && (
          <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground max-w-2xl">
            Client: {ch.details.client}
          </div>
        )}
        {(ch.goal || ch.outcome) && (
          <dl className="mt-3 grid gap-2 sm:grid-cols-2 max-w-2xl">
            {ch.goal && (
              <div className="rounded-sm border border-border/70 bg-background/40 px-3 py-2">
                <dt className="font-mono text-[10px] uppercase tracking-[0.22em]" style={{ color }}>Goal</dt>
                <dd className="mt-0.5 text-xs text-foreground/85 leading-snug">{ch.cardGoal ?? ch.goal}</dd>
              </div>
            )}
            {ch.outcome && (
              <div className="rounded-sm border border-border/70 bg-background/40 px-3 py-2">
                <dt className="font-mono text-[10px] uppercase tracking-[0.22em]" style={{ color }}>Outcome</dt>
                <dd className="mt-0.5 text-xs text-foreground/85 leading-snug">{ch.outcome}</dd>
              </div>
            )}
          </dl>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          {ch.tags.map((t) => (
            <span key={t} className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground border border-border rounded px-2 py-0.5">
              {t}
            </span>
          ))}
        </div>
      </div>
      {ch.slug && (
        <div className="hidden md:block font-mono text-xs uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">
          Open →
        </div>
      )}
      {ch.slug && (
        <ArrowRight className="md:hidden absolute bottom-3 right-3 size-4 opacity-60 text-purple-500 dark:text-orange-400" strokeWidth={1.5} />
      )}
    </QuestLink>
  );
}

/** Compact card for side quests: number, title and the one-line description. */
function CompactQuestCard({ id, ch, n, color }: { id: string; ch: Chapter; n: number; color: string }) {
  return (
    <QuestLink id={id} ch={ch} className={`${cardCls} flex gap-4 px-4 py-4 pr-9`}>
      <div className="font-display italic text-xl tabular-nums leading-tight" style={{ color }}>
        {String(n).padStart(2, "0")}
      </div>
      <div className="min-w-0">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {ch.meta.replace(/^Quest\s+[IVXLC]+\s*—\s*/, "")}
          {ch.details?.client ? ` · ${ch.details.client}` : ""}
        </div>
        <h3 className="mt-1 font-display uppercase italic text-lg leading-tight text-foreground tracking-tight">{ch.title}</h3>
        <p className="mt-1 text-xs text-muted-foreground leading-snug line-clamp-2">{ch.description}</p>
      </div>
      {ch.slug && (
        <ArrowRight className="absolute top-1/2 -translate-y-1/2 right-3 size-4 opacity-50 group-hover:opacity-100 group-hover:text-primary transition" strokeWidth={1.5} />
      )}
    </QuestLink>
  );
}

function Brackets() {
  const cls = "absolute size-4 border-primary/70";
  return (
    <>
      <span aria-hidden className={`${cls} top-2 left-2 border-t border-l`} />
      <span aria-hidden className={`${cls} top-2 right-2 border-t border-r`} />
      <span aria-hidden className={`${cls} bottom-2 left-2 border-b border-l`} />
      <span aria-hidden className={`${cls} bottom-2 right-2 border-b border-r`} />
    </>
  );
}
