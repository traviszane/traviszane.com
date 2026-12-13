#!/usr/bin/env bash
# Build a "zine" holiday card from its design PDFs and upload it to the private R2 bucket.
#
#   scripts/build-card.sh <year> <source-folder> [page-order]
#   e.g. scripts/build-card.sh 2025 "$HOME/Documents/Personal/Holiday Cards/2025"
#
# page-order: comma-separated design-PDF page numbers in reading order (e.g. 8,1,2,3,4,5,6,7).
#             Defaults to the card's "pageOrder" in src/data/cards.json.
# Source folder must hold, per language in the card's "languages":
#   a design PDF  (name contains "design" and ENG/EN or ESP/ES)  → page images + page text
#   a print PDF   (name contains "print"; Spanish one contains ESP/ES) → 300 dpi print sheet
# Override detection with DESIGN_EN=… DESIGN_ES=… PRINT_EN=… PRINT_ES=… (full paths).
#
# Writes to .cards-build/<year>/ (gitignored), uploads to R2 tz-cards/cards/<year>/…,
# plus the public social image og/<year>.png, then deletes the local build folder.
# Env: OG_PAGE=<n> page shown on the public social image (default 1 = cover; 0 = text only);
#      CARDS_R2=local to upload to wrangler dev's local bucket; KEEP_BUILD=1 to keep files;
#      NO_UPLOAD=1 to only build.
set -euo pipefail
source "$(dirname "$0")/cards-lib.sh"

YEAR="${1:-}"; SRC="${2:-}"; ORDER="${3:-}"
[[ "$YEAR" =~ ^[0-9]{4}$ && -d "$SRC" ]] || die "usage: scripts/build-card.sh <year> <source-folder> [page-order]"
need node pdftoppm pdftotext pdfinfo gs cwebp rsvg-convert

TYPE="$(card_field "$YEAR" c.type)" || die "no entry for $YEAR in src/data/cards.json — add it first"
[[ "$TYPE" == "zine" ]] || die "card $YEAR is type '$TYPE'; use scripts/publish-site-card.sh"
LANGS="$(card_field "$YEAR" 'c.languages')"
[[ -n "$ORDER" ]] || ORDER="$(card_field "$YEAR" 'c.pageOrder')"
ORDER="${ORDER//,/ }"
[[ -n "$ORDER" ]] || die "no page order: pass it as the 3rd argument or set pageOrder in cards.json"
read -r -a PAGES <<<"$ORDER"
COUNT="$(card_field "$YEAR" 'c.pageCount ?? ""')"
[[ -z "$COUNT" || "$COUNT" == "${#PAGES[@]}" ]] || die "pageOrder has ${#PAGES[@]} pages but pageCount is $COUNT"

lang_re() { case "$1" in en) echo '(eng|english|(^|[^a-z])en([^a-z]|$))' ;; es) echo '(esp|spanish|español|(^|[^a-z])es([^a-z]|$))' ;; *) echo "(^|[^a-z])$1([^a-z]|$)" ;; esac; }
find_pdf() { # <kind design|print> <lang>
  local kind="$1" lang="$2" var hits
  var="$(echo "${kind}_${lang}" | tr a-z A-Z)"
  if [[ -n "${!var:-}" ]]; then echo "${!var}"; return; fi
  hits="$(cd "$SRC" && ls -1 *.pdf 2>/dev/null | grep -i "$kind" || true)"
  if [[ "$kind" == print && "$lang" == en ]]; then
    hits="$(echo "$hits" | grep -i -v -E "$(lang_re es)" || true)"   # the print file without a Spanish marker
  else
    hits="$(echo "$hits" | grep -i -E "$(lang_re "$lang")" || true)"
  fi
  [[ "$(echo "$hits" | grep -c . || true)" == 1 ]] || die "need exactly one $kind PDF for '$lang' in $SRC (found: ${hits:-none}); set $var=…"
  echo "$SRC/$hits"
}

OUT="$BUILD_ROOT/$YEAR"
rm -rf "$OUT"; mkdir -p "$OUT/pages" "$OUT/thumbs" "$OUT/text" "$OUT/print" "$OUT/og"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT

echo "Card $YEAR · languages: $LANGS · reading order (PDF pages): ${PAGES[*]}"
for L in $LANGS; do
  DESIGN="$(find_pdf design "$L")"
  N="$(pdfinfo "$DESIGN" | awk '/^Pages:/{print $2}')"
  echo "[$L] design: $(basename "$DESIGN") ($N pages)"
  mkdir -p "$OUT/pages/$L" "$OUT/thumbs/$L" "$TMP/text/$L"
  i=0
  for P in "${PAGES[@]}"; do
    i=$((i + 1)); NN="$(printf %02d "$i")"
    (( P >= 1 && P <= N )) || die "page $P is not in $(basename "$DESIGN")"
    pdftoppm -f "$P" -l "$P" -singlefile -png -scale-to-x -1 -scale-to-y 1600 "$DESIGN" "$TMP/p"
    cwebp -quiet -q 86 -m 6 "$TMP/p.png" -o "$OUT/pages/$L/$NN.webp"
    cwebp -quiet -q 80 -resize 0 480 "$TMP/p.png" -o "$OUT/thumbs/$L/$NN.webp"
    cp "$TMP/p.png" "$TMP/page-$L-$NN.png"
    pdftotext -f "$P" -l "$P" -enc UTF-8 "$DESIGN" "$TMP/text/$L/$NN.txt"
  done
  # page text → JSON array in reading order (screen-reader text for the viewer)
  node -e '
    const fs = require("fs"), path = require("path");
    const dir = process.argv[1];
    const pages = fs.readdirSync(dir).sort().map((f) => fs.readFileSync(path.join(dir, f), "utf8")
      .replace(/\f/g, "").split(/\n{2,}/).map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n\n"));
    fs.writeFileSync(process.argv[2], JSON.stringify(pages, null, 1));
  ' "$TMP/text/$L" "$OUT/text/$L.json"

  PRINT="$(find_pdf print "$L")"
  echo "[$L] print:  $(basename "$PRINT") · $(pdfinfo "$PRINT" | awk -F': *' '/^Page size:/{print $2}')"
  # Print sheet → one 300 dpi high-quality JPEG wrapped in a PDF at the exact paper size.
  # (These sheets are flat page renders at ~380–480 ppi stored losslessly; ghostscript's pdfwrite
  # can't shrink them well, so we render at 300 dpi and pass the JPEG straight through.)
  read -r SW SH < <(pdfinfo "$PRINT" | awk '/^Page size:/{print $3, $5}')
  gs -q -dNOPAUSE -dBATCH -dSAFER -sDEVICE=jpeg -r300 -dJPEGQ=92 -dTextAlphaBits=4 -dGraphicsAlphaBits=4 \
     -dFirstPage=1 -dLastPage=1 -sOutputFile="$TMP/sheet.jpg" "$PRINT"
  read -r JW JH < <(node -e '
    const b = require("fs").readFileSync(process.argv[1]); let i = 2; // JPEG SOF marker → width height
    while (i < b.length) { const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xc3) { console.log(b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)); break; }
      i += 2 + b.readUInt16BE(i + 2); }
  ' "$TMP/sheet.jpg")
  # viewjpeg.ps ships with ghostscript (found on its library path)
  gs -q -dNOPAUSE -dBATCH -dSAFER --permit-file-read="$TMP/" -sDEVICE=pdfwrite -dPassThroughJPEGImages=true \
     -dDEVICEWIDTHPOINTS="$SW" -dDEVICEHEIGHTPOINTS="$SH" -dFIXEDMEDIA -sOutputFile="$OUT/print/$L.pdf" \
     viewjpeg.ps -c "($TMP/sheet.jpg) $SW $JW div $SH $JH div scale viewJPEG"
  # keep the original if that came out bigger
  if [[ "$(wc -c <"$OUT/print/$L.pdf")" -ge "$(wc -c <"$PRINT")" ]]; then cp "$PRINT" "$OUT/print/$L.pdf"; fi
  echo "[$L] print → $(du -h "$OUT/print/$L.pdf" | cut -f1) (was $(du -h "$PRINT" | cut -f1))"
done

FIRST="$(echo "$LANGS" | awk '{print $1}')"
cp "$OUT/thumbs/$FIRST/01.webp" "$OUT/cover.webp"
node -e '
  const fs = require("fs"), path = require("path");
  const [out, year, langs, count, png] = process.argv.slice(1);
  const b = fs.readFileSync(png); // PNG IHDR: width @16, height @20
  const text = {};
  for (const l of langs.split(" ")) text[l] = JSON.parse(fs.readFileSync(path.join(out, "text", l + ".json"), "utf8"));
  fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify({
    year: Number(year), version: Date.now().toString(36), languages: langs.split(" "), pageCount: Number(count),
    width: b.readUInt32BE(16), height: b.readUInt32BE(20), text }, null, 1));
' "$OUT" "$YEAR" "$LANGS" "${#PAGES[@]}" "$TMP/page-$FIRST-01.png"
rm -rf "$OUT/text"   # the text lives in manifest.json

# Public social image with one zine page (default: the front cover). It is PUBLIC: if the page
# shows people, check with the owner. OG_PAGE=<reading-order page number>, or OG_PAGE=0 for text only.
OG_PAGE="${OG_PAGE:-1}"
if [[ "$OG_PAGE" == 0 ]]; then
  bash "$(dirname "$0")/card-og.sh" "$YEAR" "$OUT/og/$YEAR.png"
else
  bash "$(dirname "$0")/card-og.sh" "$YEAR" "$OUT/og/$YEAR.png" "$TMP/page-$FIRST-$(printf %02d "$OG_PAGE").png"
fi

echo "Built $OUT ($(du -sh "$OUT" | cut -f1))"
if [[ "${NO_UPLOAD:-}" == 1 ]]; then echo "NO_UPLOAD=1: skipped upload, kept $OUT"; exit 0; fi

echo "Uploading to R2 ($CARDS_R2) bucket $CARDS_BUCKET_NAME …"
r2_put "$OUT/og/$YEAR.png" "og/$YEAR.png"
rm -rf "$OUT/og"
r2_put_dir "$OUT" "cards/$YEAR/"
echo "Done: cards.traviszane.com/$YEAR is live once deployed (bun run card-deploy)."
if [[ "${KEEP_BUILD:-}" != 1 ]]; then rm -rf "$OUT"; echo "Removed local build folder (KEEP_BUILD=1 keeps it)."; fi
