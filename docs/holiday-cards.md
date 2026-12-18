# Holiday cards: by hand

cards.traviszane.com is the hub; cards.traviszane.com/<year> is each card. The hub page (titles, descriptions, preview pictures, About) is public; every card and its files are behind one shared password, and one sign-in opens them all. Card files live in the private Cloudflare R2 bucket `tz-cards`, never in this (public) repo.

## Once per computer
```bash
brew install poppler ghostscript webp librsvg node
bun install
npx wrangler login
```

## Add a zine card (design PDFs)
1. Put the PDFs in a folder (e.g. `~/Projects/holiday-cards/2026`, the private sources folder): a design PDF per language (name has "Design" and "ENG" / "ESP") and a print PDF per language (name has "Print"; Spanish one has "ESP").
2. Open `src/data/cards.json` and copy last year's entry. Change `year`, `title`, `ogImage`, `description` (one line, no names), and `pageOrder`: the design-PDF page numbers in reading order (front cover first, back cover last).
3. Build and upload:
   ```bash
   YEAR=2026 SRC="$HOME/Projects/holiday-cards/2026" bun run card-build
   ```
   The public link-preview image shows the front cover. To show another page instead, add `OG_PAGE=8` (any page number in reading order) or `OG_PAGE=0` (text only) at the start of that command. If the folder has two versions of a print file, choose with `PRINT_EN="/path/en.pdf" PRINT_ES="/path/es.pdf"`.
4. Deploy: `bun run card-deploy`
5. Commit `src/data/cards.json`.

## Add a site card (an interactive site built elsewhere)
1. Build it with the base path `/2026/`.
2. Add an entry to `src/data/cards.json` with `"type": "site"` (no pageCount / pageOrder / print).
3. Upload and deploy:
   ```bash
   YEAR=2026 DIST="$HOME/Projects/holiday-card-2026/dist" COVER="$HOME/Desktop/cover.png" bun run card-publish-site
   bun run card-deploy
   ```

## Update the make-your-own templates
The hub's "Make your own" section shows one glass panel per year's template, two per row. Each year has a sample card at cards.traviszane.com/template/<year>/ and a zip at /template/<year>/holiday-card-template-<year>.zip. Both are public (no password) and hold sample content only: placeholder names, lorem ipsum and placeholder photos. Each year's source is `card-templates/<year>/` in this repo (README.md and holiday-card/).

Merging a change to `main` publishes it: the GitHub workflow `.github/workflows/publish.yml` uploads each year's template whose folder changed and deploys the site. To do it by hand instead:
```bash
YEAR=2026 bun run card-publish-template
bun run card-deploy
```

To add a year (say 2027): copy the template into `card-templates/2027/`, add a 2027 entry at the top of `TEMPLATES` in `src/cards/pages.ts` (one-line description in English, Spanish and Japanese, three rim colours), and merge.

### One-time setup for publishing from GitHub
1. In Cloudflare: My Profile → API Tokens → Create Token → "Edit Cloudflare Workers" template. Under Permissions, add Account → Workers R2 Storage → Edit. Under Zone Resources, pick traviszane.com. Create it and copy the token.
2. In GitHub: this repo → Settings → Secrets and variables → Actions → New repository secret. Name `CLOUDFLARE_API_TOKEN`, paste the token, save.

## Change the password
```bash
npx wrangler secret put CARDS_PASSWORD
```
To also log everyone out, set a new cookie secret too (paste something from `openssl rand -base64 48`):
```bash
npx wrangler secret put CARDS_COOKIE_SECRET
```

## Check it's private
Logged out, this should print `401`:
```bash
curl -s -o /dev/null -w '%{http_code}\n' https://cards.traviszane.com/files/2026/cover.webp
```

## Costs

R2's free tier is 10 GB storage, 1M writes and 10M reads a month; a card is about 9 MB. The Worker keeps every R2 file in Cloudflare's edge cache for 6 hours (after the password check), so even heavy traffic reads the bucket only a few times per file per day. The cache is keyed by the deployed Worker version, so `bun run card-deploy` after a rebuild makes a zine card (and the hub thumbnail) show right away; without a deploy it can take up to 6 hours. Site cards (like 2026) are cached for 1 minute only, so their edits show within about a minute.
