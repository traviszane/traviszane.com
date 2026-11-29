# AGENTS.md
- Peluche playground is src/components/PeluchePlayground.tsx, served at /peluche and rendered by the index route for hosts starting with "peluche." (no redirect). Why: peluche.traviszane.com must stay at its own root URL.
- Peluche places, interaction zones (% coords) and favorites live in src/lib/peluche-scenes.ts. Why: one place to add or tune scenes.
- Spanish mode translates all lines at once via AI (translatePlushLines) and caches client-side. Why: avoids hand-maintaining a second copy of every line.
- Plushie greetings and hover lines live in src/lib/peluche.ts. Why: the owner edits what they say there.
- AI replies use @lovable.dev/ai-gateway server-side in src/lib/peluche.server.ts. Why: keeps the key off the client.
- Peluche scene motion is CSS-only (transform/opacity, ~12 nodes per place) via Scene.ambient + .peluche-* classes in src/styles.css. Why: keeps the playground light on memory.
