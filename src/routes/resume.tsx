import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SceneBackdrop } from "@/components/SceneBackdrop";
import { BUILDS, EARLIER, EDUCATION, EXPERTISE, HEADLINE, PUBLISHED, ROLE_LINE, ROLES, SAMPLES } from "@/data/resume";
import { WorkSamples } from "@/components/WorkSamples";

const TITLE = "Resume — Travis Zane";
const DESC = "Brand and product marketing lead for AI, developer, and research products: roles, results, published work, and builds.";

export const Route = createFileRoute("/resume")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "https://traviszane.com/resume" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: "https://traviszane.com/resume" }],
  }),
  component: Resume,
});

const label = "font-mono text-[10px] uppercase tracking-[0.3em] text-primary print:text-black";
const h2 = "mt-1 font-display uppercase italic text-2xl md:text-3xl tracking-tight print:text-xl";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

function Resume() {
  return (
    <div className="relative min-h-screen overflow-hidden print:overflow-visible">
      <div className="print:hidden">
        <SceneBackdrop />
        <SiteHeader />
      </div>

      <main className="relative z-10 mx-auto max-w-4xl px-6 pb-24 pt-2 md:px-10 print:max-w-none print:p-0 print:text-black">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <p className={label}>◆ Resume</p>
            <h1 className="title-arcade mt-2 inline-block font-display uppercase italic text-4xl md:text-6xl leading-[0.9] tracking-tight">Travis Zane</h1>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{ROLE_LINE}</p>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-[11px] uppercase tracking-[0.2em] print:hidden">
            {/* The owner's designed one-page résumé (public/travis-zane-resume.pdf); replace that file to update it. */}
            <a
              href="/travis-zane-resume.pdf"
              download="Travis Zane Resume.pdf"
              className="border border-primary/50 px-4 py-2.5 text-primary transition-colors hover:bg-primary/10"
            >
              Download PDF ↓
            </a>
            <a
              href="mailto:travis@traviszane.com"
              className="bg-primary px-4 py-2.5 text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Send a letter →
            </a>
          </div>
        </div>

        <p className="mt-5 max-w-3xl text-[15px] leading-relaxed text-foreground/85 md:text-base">{HEADLINE}</p>
        <p className="mt-2 font-mono text-[11px] leading-relaxed tracking-[0.08em] text-muted-foreground">
          San Francisco, CA · travis@traviszane.com ·{" "}
          <a href="https://www.linkedin.com/in/traviszane/" {...ext} className="underline underline-offset-4 hover:text-primary">LinkedIn</a> ·{" "}
          <a href="https://github.com/traviszane" {...ext} className="underline underline-offset-4 hover:text-primary">GitHub</a> ·{" "}
          <a href="https://x.com/travontheweb" {...ext} className="underline underline-offset-4 hover:text-primary">X</a>
        </p>

        <section className="mt-10 print:mt-6">
          <p className={label}>Quest History</p>
          <h2 className={h2}>Experience</h2>
          <ol className="mt-5 space-y-7 print:space-y-3">
            {ROLES.map((r) => (
              <li key={r.org} className="grid gap-1 md:grid-cols-[10rem_1fr] md:gap-6 print:break-inside-avoid">
                <div className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground md:pt-1">{r.years}</div>
                <div>
                  <h3 className="font-semibold text-foreground">
                    {r.title},{" "}
                    {r.url ? (
                      <a href={r.url} {...ext} className="underline decoration-dotted underline-offset-4 hover:text-primary">{r.org}</a>
                    ) : (
                      r.org
                    )}
                  </h3>
                  {r.about && <p className="mt-0.5 text-xs italic text-muted-foreground">{r.about}</p>}
                  <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-foreground/80">
                    {r.points.map((p) => (
                      <li key={p.text} className="flex gap-2">
                        <span aria-hidden className="text-primary">▸</span>
                        <span>
                          {p.text} {p.quest && <QuestLink path={p.quest} />}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
            <li className="grid gap-1 md:grid-cols-[10rem_1fr] md:gap-6 print:break-inside-avoid">
              <div className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground md:pt-1">2017 – 2020</div>
              <div>
                <h3 className="font-semibold text-foreground">Earlier</h3>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-foreground/80">
                  {EARLIER.map((e) => (
                    <li key={e.org} className="flex gap-2">
                      <span aria-hidden className="text-primary">▸</span>
                      <span>
                        <span className="text-foreground">{e.title}, {e.org}</span>: {e.note}. {e.quest && <QuestLink path={e.quest} />}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          </ol>
        </section>

        <section id="samples" className="mt-12 scroll-mt-6 print:mt-6">
          <p className={label}>Loot</p>
          <h2 className={h2}>Work Samples</h2>
          <WorkSamples groups={SAMPLES} />
        </section>

        <div className="mt-12 grid gap-10 md:grid-cols-2 print:mt-6 print:gap-6">
          <section>
            <p className={label}>Published</p>
            <h2 className={h2}>Writing & Exhibitions</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed">
              {PUBLISHED.map((p) => (
                <li key={p.title}>
                  <span className="font-semibold">{p.title}.</span> <span className="text-foreground/80">{p.note}</span>{" "}
                  <QuestLink path={p.quest} />
                </li>
              ))}
            </ul>
          </section>
          <section>
            <p className={label}>Inventory</p>
            <h2 className={h2}>Builds</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed">
              {BUILDS.map((b) => (
                <li key={b.title}>
                  <a href={b.url} {...ext} className="font-semibold underline decoration-dotted underline-offset-4 hover:text-primary">{b.title}</a>
                  <span className="font-semibold">.</span>{" "}
                  <span className="text-foreground/80">{b.note}.</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <p className={label}>Training Grounds</p>
            <h2 className={h2}>Education</h2>
            <p className="mt-4 text-sm font-semibold">{EDUCATION.degree}</p>
            <p className="mt-1 text-sm text-foreground/80">{EDUCATION.school}</p>
            <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-foreground/80">
              {EDUCATION.honors.map((h) => (
                <li key={h} className="flex gap-2">
                  <span aria-hidden className="text-primary">▸</span>
                  {h}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <p className={label}>Equipped Abilities</p>
            <h2 className={h2}>Expertise</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {EXPERTISE.map((s) => (
                <span key={s} className="rounded-full border border-border px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-foreground/80">
                  {s}
                </span>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-14 flex flex-wrap gap-3 font-mono text-[11px] uppercase tracking-[0.25em] print:hidden">
          <Link to="/" className="border border-border px-4 py-2.5 text-foreground transition-colors hover:text-primary">
            ← Back to Character Select
          </Link>
        </div>
      </main>
    </div>
  );
}

function QuestLink({ path }: { path: string }) {
  const [character, quest] = path.split("/");
  return (
    <Link
      to="/$character/$quest"
      params={{ character, quest }}
      target="_blank"
      rel="noopener noreferrer"
      className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.18em] text-primary hover:underline underline-offset-4 print:hidden"
    >
      Quest ↗
    </Link>
  );
}
