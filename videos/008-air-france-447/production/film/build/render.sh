#!/bin/sh
# Render the film per chapter (resumable: a chapter is re-rendered only if out/<ch>.mp4 is missing or FORCE=1 / its name is
# passed), join the chapters, mix the sound and master. Usage: sh build/render.sh [c00 c01 ...]
set -e
LIB=/c/Users/azizk/lemo-opuscar
HERE=$(cd "$(dirname "$0")/.." && pwd)
CHS="c00 c01 c02 c03 c04 c05 c06 c07 c08 c09"
cd "$LIB"
for ch in $CHS; do
  if [ ! -f "$HERE/out/$ch.mp4" ] || [ "$FORCE" = 1 ] || echo " $* " | grep -q " $ch "; then
    s=$(date +%s)
    node core/render/video.mjs "$HERE" --fps 30 --workers 3 --q "ch=$ch" --out "$HERE/out/$ch.mp4"
    echo "$ch rendered in $(( $(date +%s) - s )) s" | tee -a "$HERE/out/render_times.log"
  fi
done
node core/render/events.mjs "$HERE" --q "ch=all" --out "$HERE/data/events.json"
: > "$HERE/out/concat.txt"; for ch in $CHS; do echo "file '$ch.mp4'" >> "$HERE/out/concat.txt"; done
(cd "$HERE/out" && ffmpeg -y -loglevel error -f concat -safe 0 -i concat.txt -c copy picture.mp4)
"$LIB/.venv/Scripts/python.exe" "$HERE/build/mix.py"
(cd "$HERE" && ffmpeg -y -loglevel error -i out/picture.mp4 -i out/master.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart ${OUTNAME:-af447_full.mp4})
echo "$HERE/${OUTNAME:-af447_full.mp4}"
