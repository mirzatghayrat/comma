#!/bin/bash
# Put the page together:  site/build.sh [out_dir]   (default: build/site). The page runs the cat's own scripts, unchanged.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
OUT=${1:-$ROOT/build/site}
rm -rf "$OUT"
mkdir -p "$OUT/src" "$OUT/media"
cp -R "$ROOT/site/"{index.html,style.css,studio.js,site.js,real.js,fonts,photos,icon.png,card.png} "$OUT/"
[ -d "$ROOT/site/arslan" ] && cp -R "$ROOT/site/arslan" "$OUT/"
cp "$ROOT/src/"*.js "$OUT/src/"
rm "$OUT/src/desk.js"
cp "$ROOT/media/"then-now-*.webp "$OUT/media/"
echo "$OUT"
