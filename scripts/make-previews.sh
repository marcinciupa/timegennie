#!/bin/sh
# Posters (first-frame JPG) + small silent hover previews for example clips.
#   examples/**/<name>.mp4  ->  <name>.jpg  and  <name>.p.mp4
#   examples/effects/inputs/<name>.png  ->  <name>.t.jpg (160 px corner thumbnail)
# Skips files that already have both. Needs ffmpeg with libx264.
set -e
cd "$(dirname "$0")/../examples"
find . -name '*.mp4' ! -name '*.p.mp4' | while read -r f; do
  base="${f%.mp4}"
  # Poster = frame at ~55% of the clip: reveals and transformations are finished by then, openings are often dark.
  if [ ! -f "$base.jpg" ] || [ "$REPOSTER" = 1 ]; then
    dur=$(ffprobe -v error < /dev/null -show_entries format=duration -of csv=p=0 "$f")
    at=$(awk "BEGIN{printf \"%.2f\", $dur*0.55}")
    ffmpeg -nostdin -y -v error -ss "$at" -i "$f" -frames:v 1 -vf "scale='min(540,iw)':-2" -q:v 4 "$base.jpg"
  fi
  [ -f "$base.p.mp4" ] || ffmpeg -nostdin -y -v error -i "$f" -an -vf "scale='min(480,iw)':-2,fps=24" -c:v libx264 -preset veryfast -crf 30 -pix_fmt yuv420p -movflags +faststart "$base.p.mp4"
done
# Corner thumbnails of the photos behind photo-effect demos (the input PNGs are 1–2 MB each).
for f in effects/inputs/*.png; do
  [ -f "${f%.png}.t.jpg" ] || ffmpeg -nostdin -y -v error -i "$f" -vf "scale=160:-2" -q:v 4 "${f%.png}.t.jpg"
done
echo done
