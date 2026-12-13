---
name: add-holiday-card
description: Add a new year's holiday card to cards.traviszane.com, either a "zine" (design PDFs → page images + viewer) or a "site" (a built static site), behind the shared password. Use when asked to add, publish or update a holiday card.
---

# Add a holiday card

Read AGENTS.md → "Holiday cards" first. Everything here is plain shell, run from the repo root.
Card sources live in `~/Projects/holiday-cards/<year>/` (private, its own local git repo; read its AGENTS.md). If a source is somewhere macOS blocks (like ~/Documents), ask the owner to move it there.

## Privacy rules
- The repo is PUBLIC. Never commit card images, page text, print PDFs or the password.
- Card files go only to the private R2 bucket `tz-cards` via the scripts below. `.cards-build/` is gitignored and deleted after upload.
- The social image (/og/<year>.png) is public and shows the front cover by default. If the cover has photos of people, ask the owner before uploading (or use OG_PAGE=<n> / OG_PAGE=0).
- Never echo, log or write the password. The owner sets secrets in their own Terminal.

## Steps: zine card
1. Tools: `brew install poppler ghostscript webp librsvg node` (skip what's installed).
2. Look at the source folder: one design PDF per language (name has "design" + ENG/ESP) and one print PDF per language (name has "print"; Spanish has ESP).
3. Find the reading order: render page thumbnails (`pdftoppm -r 20 -png <design.pdf> /tmp/p`) and check which PDF page is the front cover, the inside pages and the back. 2025 was `8,1,2,3,4,5,6,7`.
4. Check the print sheet layout (`pdftoppm -r 30 -png <print.pdf> /tmp/s`). The fold guide (STEPS in src/cards/pages.ts) assumes 4 columns × 2 rows, top row upside down, cover bottom-right. If it differs, update the steps.
5. Add an entry to src/data/cards.json:
   `{ "year": 2026, "title": "Holiday Card 2026", "type": "zine", "languages": ["en","es"], "pageCount": 8, "pageOrder": [8,1,2,3,4,5,6,7], "ogImage": "/og/2026.png", "description": "<one line, no names>", "print": { "en": "US Letter", "es": "A4" }, "listed": true }`
6. Build and upload: `YEAR=2026 SRC="<source folder>" bun run card-build` (the owner may pick another page for the public preview with `OG_PAGE=<n>`; `OG_PAGE=0` = text only). If a folder holds two versions of a print file, pick one with `PRINT_EN=… PRINT_ES=…`.
7. `bun test && bun run build`, then deploy with the owner's OK: `bun run card-deploy`.
8. Check, logged out: https://cards.traviszane.com/2026 shows the gate with og tags; `curl -s -o /dev/null -w '%{http_code}' https://cards.traviszane.com/files/2026/cover.webp` prints 401.
9. `git status`: only cards.json (and any code) changed; commit.

## Steps: site card
1. Build the site elsewhere with base path `/<year>/` (Vite: `base: "/2026/"`); `index.html` at the top of the dist folder.
2. Add the cards.json entry with `"type": "site"` (no pageCount, pageOrder or print).
3. `YEAR=2026 DIST=<dist folder> COVER=<cover image> bun run card-publish-site`
4. Steps 7–9 above.

## Password
Ask the owner to run, in Terminal from the repo folder: `npx wrangler secret put CARDS_PASSWORD` (and `npx wrangler secret put CARDS_COOKIE_SECRET` to log everyone out). Don't run these for them.
