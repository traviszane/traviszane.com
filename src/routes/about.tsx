import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SceneBackdrop } from "@/components/SceneBackdrop";
import { FlipbookOrbit } from "@/components/FlipbookOrbit";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Origin Story — Travis Zane" },
      {
        name: "description",
        content:
          "The character autobio behind the three sprites: who Travis Zane is, what he does, and how to get in touch for collaborations.",
      },
      { property: "og:title", content: "Origin Story — Travis Zane" },
      {
        property: "og:description",
        content:
          "The character autobio behind the three sprites: who Travis Zane is, what he does, and how to get in touch for collaborations.",
      },
      { property: "og:url", content: "https://traviszane.com/about" },
      { name: "twitter:title", content: "Origin Story — Travis Zane" },
      {
        name: "twitter:description",
        content:
          "The character autobio behind the three sprites: who Travis Zane is, what he does, and how to get in touch for collaborations.",
      },
    ],
    links: [{ rel: "canonical", href: "https://traviszane.com/about" }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <SceneBackdrop />
      <SiteHeader />

      <main className="relative z-10 mx-auto max-w-5xl px-6 py-8 md:py-10">
        <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.35em] text-primary">
          Character Autobio
        </p>
        <h1 className="font-display uppercase italic text-4xl md:text-5xl leading-none tracking-tight">
          Origin Story
        </h1>

        <div className="mt-5 grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-start">
          <div className="space-y-4 text-sm md:text-[15px] leading-relaxed text-foreground/80">
            <p>
              In a bar in New York designed to look like a bathroom, a friend once screamed—at the pitch of a starving seagull—that she <em>knew</em> I was an Aquarius. She proceeded to don the voice of a 70 year old professor and summarize the Aquarius phenotype: Aquarius’, she said, with an unintelligible rasp, were known for making other people feel at home. They utilized their unique ways of thinking to bring people together who would have no reason to know each other otherwise. Though often called “the water bearer,” the Aquarius was an air sign, and akin to the ethereal element they bore mysterious, inventive, and abstract personalities. They were society’s powerhouses of creativity—<em>powerhouses of creativity</em>, she repeated. That’s good, she said to herself.
            </p>
            <p>
              Though I wanted to snap her out of our generational psychosis, I realized that she was right. I've spent my whole life connecting people with other people. It's my favorite thing to do. I suppose that's why I care about stories—why I craft them for brands, readers, and anyone willing to follow me down a rabbit hole.
            </p>
            <p>
              The character-select frame you see on the homepage is an honest map of my life. I have spent my professional and personal years obsessing over the stories we tell about ourselves, technology, and how the two relate to each other. In doing so, I have become an expert at telling stories about frontier technology and the human beings who use it. Owning brand narrative (The Marketer), writing literary prose (The Writer), and building creative systems (The Creator) are the three hats I wear the most, and each inform my way of thinking. Explore whichever one is most useful to you.
            </p>
          </div>

          <div className="md:sticky md:top-20 flex flex-col items-center">
            <FlipbookOrbit />
            <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
              ◆ Character Reel
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 font-mono text-[11px] uppercase tracking-[0.25em]">
          <a
            href="mailto:travis@traviszane.com"
            className="border border-primary/50 text-primary px-4 py-2.5 transition-colors hover:bg-primary/10"
          >
            Open Inbox →
          </a>
          <Link
            to="/resume"
            className="border border-border px-4 py-2.5 text-foreground transition-colors hover:text-primary"
          >
            Resume →
          </Link>
          <Link
            to="/"
            className="border border-border px-4 py-2.5 text-foreground transition-colors hover:text-primary"
          >
            ← Back to Character Select
          </Link>
        </div>
      </main>
    </div>
  );
}
