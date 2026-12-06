#!/bin/bash
# Full rebuild for 003 after a script change: voice -> timings -> render -> SFX -> mix. Usage: bash rebuild_all.sh MUSIC.mp3
set -e
cd "$(dirname "$0")"
python ../../tools/voice_gen.py scenes.json --out audio | tail -2
cp audio/scenes_timed.json remotion/src/scenes.json; cp audio/voiceover.mp3 remotion/public/voiceover.mp3
(cd remotion && npx remotion render Video out/video.mp4 --browser-executable=${REMOTION_BROWSER:-/opt/pw-browsers/chromium-1243/real/chrome-linux64/chrome} --concurrency=4 --log=error)
python make_sfx.py
python ../../tools/make_srt.py audio/scenes_timed.json captions.srt
bash mix_audio.sh "$1" 1
echo DONE
