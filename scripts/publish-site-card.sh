#!/usr/bin/env bash
# Upload a self-contained static site (built elsewhere) as a "site" holiday card.
#
#   scripts/publish-site-card.sh <year> <dist-folder> [cover-image]
#   e.g. scripts/publish-site-card.sh 2026 ~/Projects/holiday-card-2026/dist ~/Desktop/cover.png
#
# The site must be built for the base path /<year>/ (Vite: base: "/2026/") and
# have index.html at the top of <dist-folder>. The Worker serves it from R2
# tz-cards/cards/<year>/site/… after the password check, with an index.html fallback for
# client-side routes. cover-image (png/jpg/webp) becomes the hub thumbnail; without one,
# the hub thumbnail reuses the social image. The cover also appears on the PUBLIC social image.
set -euo pipefail
source "$(dirname "$0")/cards-lib.sh"

YEAR="${1:-}"; DIST="${2:-}"; COVER="${3:-}"
[[ "$YEAR" =~ ^[0-9]{4}$ && -f "$DIST/index.html" ]] || die "usage: scripts/publish-site-card.sh <year> <dist-folder with index.html> [cover-image]"
need node cwebp rsvg-convert
TYPE="$(card_field "$YEAR" c.type)" || die "no entry for $YEAR in src/data/cards.json — add it first (type: \"site\")"
[[ "$TYPE" == "site" ]] || die "card $YEAR is type '$TYPE', not 'site'"
DIST="$(cd "$DIST" && pwd)"

OUT="$BUILD_ROOT/$YEAR"; rm -rf "$OUT"; mkdir -p "$OUT"
# public social image: shows the cover image if given (it becomes public)
bash "$(dirname "$0")/card-og.sh" "$YEAR" "$OUT/og.png" ${COVER:+"$COVER"}
if [[ -n "$COVER" ]]; then
  cwebp -quiet -q 80 -resize 0 480 "$COVER" -o "$OUT/cover.webp"
else
  cwebp -quiet -q 80 -resize 0 480 "$OUT/og.png" -o "$OUT/cover.webp"
fi

echo "Uploading $DIST → R2 ($CARDS_R2) cards/$YEAR/site/ …"
r2_put_dir "$DIST" "cards/$YEAR/site/"
r2_put "$OUT/cover.webp" "cards/$YEAR/cover.webp"
r2_put "$OUT/og.png" "og/$YEAR.png"
rm -rf "$OUT"
echo "Done: cards.traviszane.com/$YEAR serves this site once deployed (bun run card-deploy)."
