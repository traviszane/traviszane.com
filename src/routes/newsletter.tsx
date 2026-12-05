import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SceneBackdrop } from "@/components/SceneBackdrop";

// Sign-up posts straight to Substack (sleepoverxyz.substack.com, also at sleepover.life) and opens their confirmation in a new tab.
const SUBSTACK = "https://sleepoverxyz.substack.com";
const TITLE = "Sleepover Newsletter — Travis Zane";
const DESC = "Sleepover, a newsletter by Travis Zane about how we connect in modern life: to ourselves, to each other, and to the places we live.";

export const Route = createFileRoute("/newsletter")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "https://traviszane.com/newsletter" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: "https://traviszane.com/newsletter" }],
  }),
  component: NewsletterPage,
});

function NewsletterPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <SceneBackdrop />
      <SiteHeader />

      <main className="relative z-10 mx-auto max-w-2xl px-6 py-10 md:py-16">
        <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.35em] text-primary">☼ Newsletter</p>
        <h1 className="font-display uppercase italic text-4xl md:text-6xl leading-none tracking-tight">Sleepover</h1>
        <p className="mt-5 text-sm md:text-[15px] leading-relaxed text-foreground/80">
          A newsletter about how we connect in modern life: to ourselves, to each other, and to the places we live.
          Essays, a few recs, and photos that make me happy. Every other Thursday (…or something like that).
        </p>

        <form action={`${SUBSTACK}/api/v1/free?nojs=true`} method="post" target="_blank" className="mt-8 flex flex-col gap-3 sm:flex-row">
          <label htmlFor="nl-email" className="sr-only">Email</label>
          <input id="nl-email" type="email" name="email" required autoComplete="email" placeholder="you@email.com"
            className="min-w-0 flex-1 rounded-md border border-border bg-card/70 px-4 py-3 text-sm backdrop-blur-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none" />
          <button type="submit"
            className="rounded-md bg-primary px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] text-primary-foreground transition-colors hover:bg-primary/90">
            Join the sleepover →
          </button>
        </form>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Free · Sent by Substack · Or read it at{" "}
          <a href="https://sleepover.life" target="_blank" rel="noopener noreferrer" className="text-foreground underline-offset-4 hover:text-primary hover:underline">sleepover.life ↗</a>
        </p>

        <Link to="/" className="mt-12 inline-block border border-border px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.25em] text-foreground transition-colors hover:text-primary">
          ← Back to Character Select
        </Link>
      </main>
    </div>
  );
}
