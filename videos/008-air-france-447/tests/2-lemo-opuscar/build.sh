#!/bin/sh
# One command rebuild of test2_lemo.mp4 (Git Bash on Windows). Uses the installed library; downloads nothing.
set -e
LIB=/c/Users/azizk/lemo-opuscar
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
cd "$LIB"
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 30 --workers 3 --out "$HERE/out/video.mp4"
"$LIB/.venv/Scripts/python.exe" "$HERE/mix.py"
# the library's mux.sh would loudnorm to -14 LUFS; the shared channel voice is kept at its own level instead
ffmpeg -y -loglevel error -i "$HERE/out/video.mp4" -i "$HERE/out/mix.wav" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$HERE/test2_lemo.mp4"
echo "$HERE/test2_lemo.mp4"
