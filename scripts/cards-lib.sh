#!/usr/bin/env bash
# Shared helpers for the holiday-card scripts. Sourced, not run.
# Plain bash + node + wrangler (pinned in package.json), so any agent or person can run them.

CARDS_BUCKET_NAME="${CARDS_BUCKET_NAME:-tz-cards}"
# CARDS_R2=remote (default: the real bucket) or local (wrangler dev's local copy, for testing)
CARDS_R2="${CARDS_R2:-remote}"

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CARDS_JSON="$REPO_ROOT/src/data/cards.json"
BUILD_ROOT="$REPO_ROOT/.cards-build"   # gitignored

die() { echo "error: $*" >&2; exit 1; }
need() { for t in "$@"; do command -v "$t" >/dev/null 2>&1 || die "missing '$t' (macOS: brew install poppler ghostscript webp librsvg node)"; done; }

# card_field <year> <js expression on c>  → prints the value from cards.json ("" if absent)
card_field() {
  node -e '
    const [file, year, expr] = process.argv.slice(1);
    const c = require(file).cards.find((x) => String(x.year) === year);
    if (!c) process.exit(3);
    const v = new Function("c", "return " + expr)(c);
    if (v !== undefined && v !== null) console.log(Array.isArray(v) ? v.join(" ") : String(v));
  ' "$CARDS_JSON" "$1" "$2"
}

content_type() {
  case "${1##*.}" in
    html) echo "text/html; charset=utf-8" ;; css) echo "text/css; charset=utf-8" ;;
    js|mjs) echo "text/javascript; charset=utf-8" ;; json|map) echo "application/json; charset=utf-8" ;;
    txt) echo "text/plain; charset=utf-8" ;; svg) echo "image/svg+xml" ;; png) echo "image/png" ;;
    jpg|jpeg) echo "image/jpeg" ;; gif) echo "image/gif" ;; webp) echo "image/webp" ;; avif) echo "image/avif" ;;
    ico) echo "image/x-icon" ;; pdf) echo "application/pdf" ;; mp3) echo "audio/mpeg" ;; m4a) echo "audio/mp4" ;;
    ogg) echo "audio/ogg" ;; wav) echo "audio/wav" ;; mp4) echo "video/mp4" ;; webm) echo "video/webm" ;;
    woff) echo "font/woff" ;; woff2) echo "font/woff2" ;; ttf) echo "font/ttf" ;; wasm) echo "application/wasm" ;;
    glb) echo "model/gltf-binary" ;; gltf) echo "model/gltf+json" ;; webmanifest) echo "application/manifest+json" ;;
    *) echo "application/octet-stream" ;;
  esac
}

# r2_put <local file> <key in bucket>
# Each try gets 2 minutes and a stuck or failed upload is tried 3 times: a single upload can
# hang for good on a flaky connection, which once left a card half-published.
r2_put() {
  local try limit=()
  command -v timeout >/dev/null && limit=(timeout 120)
  for try in 1 2 3; do
    if (cd "$REPO_ROOT" && "${limit[@]}" npx --no-install wrangler r2 object put "$CARDS_BUCKET_NAME/$2" \
      --file "$1" --content-type "$(content_type "$1")" "--$CARDS_R2" >/dev/null 2>&1); then
      echo "  ↑ $2"; return 0
    fi
    echo "  … retrying $2 ($try)" >&2
  done
  die "upload failed: $2"
}

# r2_put_dir <local dir> <key prefix>
# HTML goes last: a page only points at new files once they are all in the bucket, so a
# visitor never gets a new page with old (or missing) scripts, styles or photos.
r2_put_dir() {
  local dir="$1" prefix="$2" f rel
  while IFS= read -r -d '' f; do
    rel="${f#"$dir"/}"
    r2_put "$f" "$prefix$rel"
  done < <(find "$dir" -type f ! -name '.DS_Store' ! -name '*.html' -print0 | sort -z; \
           find "$dir" -type f -name '*.html' -print0 | sort -z)
}
