#!/bin/bash
# Mix voice + music + SFX for 003. Usage: bash mix_audio.sh MUSIC.mp3 [sfx_gain_dB, default 1]
G=${2:-1}
ffmpeg -loglevel error -y -i audio/voiceover.mp3 -i "$1" -i audio/sfx.wav -filter_complex "[1:a]atrim=0:427,asetpts=N/SR/TB,volume=-22.6dB,afade=t=in:d=2,afade=t=out:st=422:d=5,aresample=48000[m];[0:a]aresample=48000[v];[2:a]volume=${G}dB,aresample=48000[x];[v][m][x]amix=inputs=3:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11" -ar 48000 -b:a 192k audio/final_mix_sfx.mp3
ffmpeg -loglevel error -y -i remotion/out/video.mp4 -i audio/final_mix_sfx.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest video_final_1920x1080_sfx.mp4
