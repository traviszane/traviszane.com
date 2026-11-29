# AGENTS.md
- Peluche playground lives at /peluche; the index route redirects hosts starting with "peluche." there. Why: one app serves the peluche.traviszane.com subdomain.
- Plushie greetings and hover lines live in src/lib/peluche.ts. Why: the owner edits what they say there.
- AI replies use @lovable.dev/ai-gateway server-side in src/lib/peluche.server.ts. Why: keeps the key off the client.
