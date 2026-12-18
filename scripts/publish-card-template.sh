#!/usr/bin/env bash
# Upload one year's make-your-own holiday card template (public, no password).
#
#   YEAR=2026 scripts/publish-card-template.sh [template-folder]   (default: card-templates/$YEAR/)
#
# The template folder holds README.md and holiday-card/ (the sample card: placeholder names,
# lorem ipsum and placeholder photos only, never anything private). This zips both into
# holiday-card-template-$YEAR.zip and uploads to R2 tz-cards:
#   template/$YEAR/site/…                                the sample card, at cards.traviszane.com/template/$YEAR/
#   template/$YEAR/holiday-card-template-$YEAR.zip       the download, at cards.traviszane.com/template/$YEAR/holiday-card-template-$YEAR.zip
# Both are PUBLIC. The year must also be in TEMPLATES (src/cards/pages.ts). Run `bun run card-deploy`
# afterwards so the edge cache picks them up.
set -euo pipefail
source "$(dirname "$0")/cards-lib.sh"

YEAR="${YEAR:-2026}"
[[ "$YEAR" =~ ^[0-9]{4}$ ]] || die "YEAR must be a year like 2026"
SRC="${1:-$REPO_ROOT/card-templates/$YEAR}"
[[ -f "$SRC/README.md" && -f "$SRC/holiday-card/index.html" && -f "$SRC/holiday-card/my-card.js" ]] \
  || die "usage: YEAR=$YEAR scripts/publish-card-template.sh [folder with README.md and holiday-card/]"
need zip
SRC="$(cd "$SRC" && pwd)"
ZIP="holiday-card-template-$YEAR.zip"

OUT="$BUILD_ROOT/template-$YEAR"; rm -rf "$OUT"; mkdir -p "$OUT"
(cd "$SRC" && zip -rqX "$OUT/$ZIP" README.md holiday-card -x '*/.*' -x '.*')

echo "Uploading $SRC/holiday-card → R2 ($CARDS_R2) template/$YEAR/site/ …"
r2_put_dir "$SRC/holiday-card" "template/$YEAR/site/"
r2_put "$OUT/$ZIP" "template/$YEAR/$ZIP"
rm -rf "$OUT"
echo "Done: cards.traviszane.com/template/$YEAR/ serves it once deployed (bun run card-deploy)."
