#!/usr/bin/env bash
# Upload the make-your-own holiday card template (public, no password).
#
#   scripts/publish-card-template.sh <template-folder>
#   e.g. scripts/publish-card-template.sh ~/Projects/holiday-cards/template
#
# <template-folder> holds README.md and holiday-card/ (the sample card: placeholder names,
# lorem ipsum and placeholder photos only, never anything private). This zips both into
# holiday-card-template.zip and uploads to R2 tz-cards:
#   template/site/…                       the sample card, at cards.traviszane.com/template/
#   template/holiday-card-template.zip    the download, at cards.traviszane.com/template/holiday-card-template.zip
# Both are PUBLIC. Run `bun run card-deploy` afterwards so the edge cache picks them up.
set -euo pipefail
source "$(dirname "$0")/cards-lib.sh"

SRC="${1:-}"
[[ -f "$SRC/README.md" && -f "$SRC/holiday-card/index.html" && -f "$SRC/holiday-card/my-card.js" ]] \
  || die "usage: scripts/publish-card-template.sh <folder with README.md and holiday-card/>"
need zip
SRC="$(cd "$SRC" && pwd)"

OUT="$BUILD_ROOT/template"; rm -rf "$OUT"; mkdir -p "$OUT"
(cd "$SRC" && zip -rqX "$OUT/holiday-card-template.zip" README.md holiday-card -x '*/.*' -x '.*')

echo "Uploading $SRC/holiday-card → R2 ($CARDS_R2) template/site/ …"
r2_put_dir "$SRC/holiday-card" "template/site/"
r2_put "$OUT/holiday-card-template.zip" "template/holiday-card-template.zip"
rm -rf "$OUT"
echo "Done: cards.traviszane.com/template/ serves it once deployed (bun run card-deploy)."
