import { createFileRoute, Link } from "@tanstack/react-router";
import { PeluchePlayground } from "@/components/PeluchePlayground";
import { getHost } from "@/lib/host.functions";
import { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SceneBackdrop } from "@/components/SceneBackdrop";
import { CharacterCard } from "@/components/CharacterCard";
import { characterList, type CharacterId } from "@/lib/characters";
import backdropUrl from "@/assets/scene-backdrop.jpg";
import { pelucheHead } from "@/lib/peluche-head";
import { NewsletterPopover } from "@/components/NewsletterPopover";
import { PrintsPreview } from "@/components/PrintsPreview";
import { CardsPreview } from "@/components/CardsPreview";

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    const host = typeof window === "undefined" ? await getHost() : window.location.host;
    return { isPeluche: host.startsWith("peluche.") };
  },
  // peluche.traviszane.com is served by this route too, so it gets its own icon and share card
  head: ({ match }) => (match.context.isPeluche ? pelucheHead() : {
    meta: [
      { title: "Choose your character. — Travis Zane" },
      {
        name: "description",
        content:
          "Pick a character—Marketer, Creator, or Writer—and explore the work behind each path of Travis Zane's portfolio.",
      },
      { property: "og:title", content: "Choose your character." },
      {
        property: "og:description",
        content:
          "A portfolio shaped like a character-select screen. Pick the Marketer, Creator, or Writer to explore each body of work.",
      },
      { property: "og:url", content: "https://traviszane.com/" },
      { name: "twitter:title", content: "Choose your character." },
      {
        name: "twitter:description",
        content:
          "A portfolio shaped like a character-select screen. Pick the Marketer, Creator, or Writer to explore each body of work.",
      },
    ],
    links: [
      { rel: "canonical", href: "https://traviszane.com/" },
      { rel: "preload", as: "image", href: backdropUrl, fetchpriority: "high" },
    ],
  }),
  component: Index,
});

function Index() {
  const { isPeluche } = Route.useRouteContext();
  if (isPeluche) return <PeluchePlayground />;
  return <PortfolioHome />;
}

function PortfolioHome() {
  const [hovered, setHovered] = useState<CharacterId | null>(null);

  return (
    <div className="relative min-h-screen overflow-hidden">
      <SceneBackdrop />
      <SiteHeader />

      <main className="relative z-10 mx-auto flex max-w-7xl flex-col px-4 pb-4 pt-2 md:min-h-[calc(100svh-5.5rem)] md:px-8">
        <section className="mb-4 max-w-3xl anim-fade-up md:mb-6">
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-primary">
            <span className="size-1.5 bg-primary anim-blink" />
            New Game
          </div>
          <h1 className="mt-2 font-display uppercase italic text-4xl md:text-7xl leading-[0.9] tracking-tight text-foreground">
            Choose your{" "}
            <span className="text-primary text-glow">character.</span>
          </h1>
        </section>

        <section
          aria-label="Character select"
          className="grid min-h-0 grid-cols-1 gap-3 sm:grid-cols-3 md:auto-rows-fr md:gap-5"
        >
          {characterList.map((c, i) => (
            <CharacterCard
              key={c.id}
              character={c}
              index={i}
              active={hovered === c.id}
              onHover={setHovered}
            />
          ))}
        </section>

        <footer className="relative z-20 mt-3 hidden shrink-0 items-center justify-between border-t border-border bg-background/70 pt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground backdrop-blur-sm md:flex">
          <div className="flex flex-wrap items-center gap-4 text-[8px] tracking-[0.15em] text-muted-foreground/70">
            <span><span className="text-foreground">↹</span> Tab to cycle</span>
            <span><span className="text-foreground">↵</span> Enter to select</span>
            <span className="text-primary anim-flicker">Hover to focus</span>
          </div>
          <nav className="flex gap-6">
            <NewsletterPopover className="uppercase hover:text-foreground data-[state=open]:text-foreground transition-colors" />
            <CardsPreview className="hover:text-foreground data-[state=open]:text-foreground transition-colors" />
            <PrintsPreview className="hover:text-foreground data-[state=open]:text-foreground transition-colors" />
          </nav>
          <span>© 2026 Travis Zane</span>
        </footer>
        <footer className="relative z-20 mt-3 flex shrink-0 flex-col items-center gap-2 border-t border-border bg-background/70 pt-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground backdrop-blur-sm md:hidden">
          <nav className="flex items-center justify-center gap-5">
            <NewsletterPopover className="uppercase hover:text-foreground data-[state=open]:text-foreground transition-colors" />
            <CardsPreview className="hover:text-foreground data-[state=open]:text-foreground transition-colors" />
            <PrintsPreview className="hover:text-foreground data-[state=open]:text-foreground transition-colors" />
          </nav>
          <span className="whitespace-nowrap text-center text-[8px] tracking-[0.15em] text-muted-foreground/70">© 2026 Travis Zane</span>
        </footer>
      </main>
    </div>
  );
}
