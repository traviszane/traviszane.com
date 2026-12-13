#!/usr/bin/env bash
# Make the PUBLIC social image for a card year (1200×630 PNG), the only public card asset.
#   scripts/card-og.sh <year> <out.png> [page-image]
# page-image: a rendered zine page (PNG/JPG), normally the front cover, shown as a little
# printed page beside the title. It becomes public: if it shows people, check with the owner
# (build-card.sh picks it with OG_PAGE=<reading-order page>). Without it: text only.
# Needs rsvg-convert (brew install librsvg).
set -euo pipefail
YEAR="${1:?usage: card-og.sh <year> <out.png> [page-image]}"; OUT="${2:?usage}"; PAGE="${3:-}"
command -v rsvg-convert >/dev/null || { echo "missing rsvg-convert (brew install librsvg)" >&2; exit 1; }
mkdir -p "$(dirname "$OUT")"

# Warm, homey palette (matches cards.traviszane.com). Fraunces if installed, else a classic serif.
SERIF="Fraunces, Hoefler Text, Georgia, serif"; HAND="Caveat, Bradley Hand, Noteworthy, cursive"
BG="#f3ead9"; INK="#3a2a1f"; MUTED="#7a6352"; ACCENT="#b4532a"; OLIVE="#5f6b3a"; TAPE="#e3c27e"

if [[ -n "$PAGE" ]]; then
  # page size from the PNG/JPEG via sips (macOS) or file(1); fit it 470px tall
  read -r PW PH < <(sips -g pixelWidth -g pixelHeight "$PAGE" 2>/dev/null | awk '/pixelWidth/{w=$2}/pixelHeight/{h=$2}END{print w, h}')
  H=470; W=$(( H * PW / PH )); X=$(( 300 - W / 2 + 40 )); Y=80
  MIME="image/png"; [[ "$PAGE" =~ \.jpe?g$ ]] && MIME="image/jpeg"
  DATA="$(base64 < "$PAGE" | tr -d '\n')"
  ART="<g transform=\"rotate(-3 $((X + W / 2)) $((Y + H / 2)))\">
    <rect x=\"$((X + 4))\" y=\"$((Y + 12))\" width=\"$W\" height=\"$H\" fill=\"#3a2a1f\" opacity=\".18\" filter=\"url(#soft)\"/>
    <rect x=\"$((X - 10))\" y=\"$((Y - 10))\" width=\"$((W + 20))\" height=\"$((H + 20))\" fill=\"#fbf7ef\"/>
    <image x=\"$X\" y=\"$Y\" width=\"$W\" height=\"$H\" preserveAspectRatio=\"xMidYMid slice\" href=\"data:$MIME;base64,$DATA\"/>
    <rect x=\"$((X + W / 2 - 55))\" y=\"$((Y - 24))\" width=\"110\" height=\"30\" fill=\"$TAPE\" opacity=\".75\" transform=\"rotate(4 $((X + W / 2)) $((Y - 9)))\"/>
  </g>"
  TX=640; ANCHOR=start
else
  ART=""; TX=600; ANCHOR=middle
fi

cat >"$OUT.svg" <<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs><filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9"/></filter></defs>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .15  0 0 0 .07 0"/></filter>
  <rect width="1200" height="630" fill="$BG"/>
  <rect width="1200" height="630" filter="url(#grain)"/>
  $ART
  <text x="$TX" y="232" text-anchor="$ANCHOR" font-family="$HAND" font-size="40" fill="$OLIVE">with love from Travis &amp; Mijael</text>
  <text x="$TX" y="318" text-anchor="$ANCHOR" font-family="$SERIF" font-weight="600" font-size="74" fill="$INK">Holiday Card</text>
  <text x="$TX" y="400" text-anchor="$ANCHOR" font-family="$SERIF" font-weight="600" font-size="74" fill="$ACCENT">$YEAR</text>
  <g transform="translate($([[ $ANCHOR == middle ]] && echo 568 || echo $TX) 440)" fill="none" stroke="$OLIVE" stroke-width="2.4" stroke-linecap="round">
    <path d="M0 14 C 18 6, 44 6, 64 14"/><circle cx="32" cy="9" r="4" fill="$ACCENT" stroke="none"/>
  </g>
  <text x="$TX" y="508" text-anchor="$ANCHOR" font-family="$SERIF" font-size="22" fill="$MUTED">cards.traviszane.com</text>
</svg>
SVG
rsvg-convert -w 1200 -h 630 "$OUT.svg" -o "$OUT"
rm -f "$OUT.svg"
echo "Social image → $OUT"
