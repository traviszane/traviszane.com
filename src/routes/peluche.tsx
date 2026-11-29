import { createFileRoute } from "@tanstack/react-router";
import { PeluchePlayground } from "@/components/PeluchePlayground";

export const Route = createFileRoute("/peluche")({
  head: () => ({
    meta: [
      { title: "Peluche Playground · Travis Zane" },
      { name: "description", content: "Travis's stuffed animals wander, splash, slide and chat in eight pixel-art places." },
      { property: "og:title", content: "Peluche Playground · Travis Zane" },
      { property: "og:description", content: "Say hi to Mr. Piggy, PenPen, Miffy, Davey and Cloudy." },
    ],
  }),
  component: PeluchePlayground,
});
