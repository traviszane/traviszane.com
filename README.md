# traviszane.com

Travis Zane's personal site, including Peluche Park (peluche.traviszane.com). Built with
TanStack Start and Vite, deployed to Cloudflare (`wrangler.jsonc`).

## Run it

Needs [Bun](https://bun.sh).

```bash
bun install
cp .env.example .env   # add GEMINI_API_KEY (free: https://aistudio.google.com/apikey)
bun run dev
bun run build          # the check to run before calling a change done
```

## Open this in any coding agent

This repo works the same in Google Antigravity, Gemini CLI, Claude Code or any agent that reads
`AGENTS.md`. Nothing here needs a Claude account.

- **Instructions:** [AGENTS.md](AGENTS.md) holds the project's rules and where things live.
- **Check command:** `bun install && bun run build`. There is no test suite yet.
- **AI calls:** Peluche replies use Gemini server-side (`src/lib/ai.server.ts`). Put
  `GEMINI_API_KEY` in `.env` locally and in the Cloudflare Worker's secrets for the live site.
