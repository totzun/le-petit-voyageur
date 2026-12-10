#!/usr/bin/env bash
# Usage: scripts/make-assets.sh <source.mp4> [slug] [og-crop-y]
# Builds web-sized video, poster and social-share image for an episode.
set -euo pipefail
SRC="${1:?usage: make-assets.sh <source.mp4> [slug]}"
SLUG="${2:-spring}"
CROPY="${3:-1060}"
OUT="$(cd "$(dirname "$0")/.." && pwd)/assets"
mkdir -p "$OUT/video" "$OUT/img"

ffmpeg -v error -y -i "$SRC" \
  -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p \
  -vf scale=720:1280 -c:a aac -b:a 96k -movflags +faststart \
  "$OUT/video/$SLUG.mp4"

ffmpeg -v error -y -ss 5 -i "$SRC" -frames:v 1 -vf scale=720:1280 -q:v 4 \
  "$OUT/img/$SLUG-poster.jpg"

# 1200x630 landscape crop around the lower-middle of the frame (tree + traveler)
ffmpeg -v error -y -ss 5 -i "$SRC" -frames:v 1 \
  -vf "crop=1080:567:0:${CROPY},scale=1200:630" -q:v 4 \
  "$OUT/img/$SLUG-og.jpg"
