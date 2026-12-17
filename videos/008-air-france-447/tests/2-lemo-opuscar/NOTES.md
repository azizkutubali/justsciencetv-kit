# Test 2 - Lemo-Opuscar - NOTES

Output: `test2_lemo.mp4` (1920x1080, 30 fps, 20.30 s, H.264 + AAC 48 kHz stereo, 18.06 MB / 18,058,482 bytes).

## Style chosen: Radar Sweep Documentary (`styles/dark-documentary`)

Why: it is the library's own night-time science-documentary grammar. The world is black until a scan passes, facts arrive as small instrument readings next to the object, and there is one thin title. That fits a sober account of a night flight over the Atlantic without any dramatic imagery. A clock, an air-speed trace and a 02:10 -> 02:14 time track are native "readouts written by the scan". "Echoes fading" gives a respectful way to show "were gone" (the whole picture dims; nothing crashes on screen). Everything is drawn in code, and it does not need an image generator (no star marker; its style.json has no "needs" field).

Runner-ups:
1. **Line-Art Cutaway** (`hardcore-info`): black lines on warm white paper with one accent colour. It would explain the air-speed tube well, but bright paper feels less suited to the opening of a disaster story.
2. **Copperplate Engraving** (`engraving`): a dignified, archival, plate-like look, but slow to read and costly to build for a long technical film.

Also read and rejected: Engineering Briefing Board (it needs real cut-out photographs, which need downloads), Archive Light Table (it needs real archive scans), Swiss Motion, Data Storytelling (too graphic and impersonal for the opening).

## What was made

Seven shots in one three.js world, plus a 2D overlay. TREATMENT.md has the shot list and the cut points.
- 0.2 s: a radial ping from the airliner is the first light. The clock dial and "02:10" are written on "ten past two" (0.36 to 0.81 s), and "AIRCRAFT CLOCK · UTC" on "plane's own clock".
- Crane up over the ocean: "ATLANTIC OCEAN" and "AIRLINER / IN CRUISE" labels.
- Scan wipe to the nose. "AIR-SPEED TUBE / PITOT" is labelled. A warm, unscaled airspeed trace drops on "speed", and "SPEED READINGS LOST" appears on "readings".
- High wide shot: the 02:10 -> 02:14 track, with the marker running on "four minutes later". "228" appears on "twenty-eight" and "PEOPLE ON BOARD" on "people". All echoes dim on "were gone".
- Hard cut. A second scan re-draws the plane, intact, from tail to nose.
- Orbit: a ping from the engine gives "ENGINES / NO FAILURE"; a ping from the wing gives "WINGS / INTACT".
- Storm cells (contour domes) are revealed by a sweep: "THUNDERSTORM CELLS", then "AIRFRAME / WHOLE".
- Rear 3/4 push-in behind the level plane. The film's one title, "Nothing was broken", appears; the echoes fade toward black at the end.

What is not in it: CTA, credits, end card, logo, livery, airline name, music, camera shake, photos, and crash imagery.

Sound: the shared voice, untouched, plus 7 soft procedural whooshes (library `sfx.py`, low-passed at 3.5 kHz), one at each shot change: 3.27, 5.19, 6.72, 10.30, 12.18, 15.00 and 17.30 s. They peak at -18.6 dBFS against a voice peak of -4.9 dBFS (about 14 dB under the voice). No dings: the style's sonar ping sound was left out.

## Verification

- ffprobe: duration 20.300 s (video 609 frames at 30/1, 20.300 s; audio 20.288 s), size 18,058,482 bytes, bitrate 7.1 Mb/s. Video is h264 1920x1080 yuvj420p (full range, as the library's renderer writes it). Audio is AAC 48 kHz, 2 channels.
- `hear_audio.py levels`: **integrated loudness -16.5 LUFS**, loudness range 0.9 LU, true peak -4.3 dBFS, 0 clipped samples. The shared voice alone measured -16.5 LUFS, so the whooshes do not change the overall level. I cannot hear audio, so nothing here describes how it sounds.
- Six stills, taken with ffmpeg from the final MP4: `stills/frame_1.6s.jpg`, `frame_5.9s.jpg`, `frame_8.9s.jpg`, `frame_11.4s.jpg`, `frame_14.4s.jpg`, `frame_19.6s.jpg`. I opened each one: all render correctly, and no text is cut off. The last frame (`work/last_frame.jpg`) has no end card.
- blackdetect: black from 0 to 0.23 s (intended, black until the first ping) and from 9.5 to 10.3 s (the intended dimming on "were gone"). That second stretch is not truly black: "228" and the track stay on screen, but the frame is mostly dark, so the detector counts it.
- `readcheck.mjs` (the library's reading-time check for on-screen labels): **10 of 23 texts pass**. Those that fail are short by 0.1 to 1.2 s, because the voice puts several visual events into 1.5 to 3 s shots. Examples: "AIRLINER" 1.0 s against 2.0 s needed; "SPEED READINGS LOST" 1.2 s against 2.6 s; the title 2.2 s against 2.6 s. I moved cuts to gain time: C to D from 9.92 to 10.30, E to F from 14.71 to 15.00, F to G from 17.12 to 17.30. The rest would need a slower script or fewer labels. Subtitles are on screen for the whole of each spoken line.
- The sign-off grep (`lemo ?lab|opus 5.5`) over the project code found nothing.

## Times and sizes

- Picture render: **28 s wall time** for 609 frames (3 workers, about 44 ms per frame, GPU NVIDIA GeForce GT 710 through ANGLE/D3D11). Each review still takes 60 to 180 ms. Mix: about 2 s. Mux: about 1 s.
- Agent working time (reading the library, treatment, writing and tuning the scene, 4 review passes): roughly 1 hour. I did not time this precisely; it is an estimate.
- Disk used by the project folder: **49 MB** in total. The final MP4 is 18.1 MB. `out/` holds 29 MB of intermediates (video.mp4 17.6 MB, mix.wav 7.8 MB, voice48k.wav 3.9 MB), `work/` holds review stills (3.0 MB) and `stills/` 0.6 MB. All of `out/` and `work/` can be deleted. Nothing was installed or downloaded.

## Commands run (in order; library = C:\Users\azizk\lemo-opuscar, shown as $LIB; project = this folder)

Read-only checks:
- `ls`/`wc` on `$LIB`, `ls styles`, `head`/`sed` on `styles/README.md`, and `cat` of the STYLE.md files: dark-documentary, briefing-board, hardcore-info (first 60 lines), engraving (first 40), archive-lighttable (first 30).
- `python -c ...` to print the word timings from `tests/shared/audio/scenes_timed.json`; `cat tests/shared/scenes.json`, `pronunciation_report.json`; `ffprobe` on `voiceover.mp3`.
- `ls core ...`, `node -v` (v26.13.1), `ffmpeg -version` (9.0.2), `ls $LOCALAPPDATA/ms-playwright` (Chromium headless shell present), a font search in `C:/Windows/Fonts`.
- `py -3.12 tools/hear_audio.py levels .../voiceover.mp3`, run from the kit root: -16.5 LUFS.

Build:
- `node core/render/still.mjs "<project>/gltest" 0.5`: a throwaway WebGL check page, deleted afterwards.
- `node core/render/still.mjs "<project>" <times> --out "<project>/work/stillsN"` for 4 review passes, then `--range 0.5:20.3:1` for a full contact pass.
- `$LIB/.venv/Scripts/python.exe core/render/sheet.py sheet.jpg t_*.jpg --cols 3|4 --w 480|640`
- `python - <<EOF ... EOF` inline string edits to `main.js` between passes.
- `node core/render/events.mjs "<project>"`
- `node core/render/readcheck.mjs "<project>"`, run twice.
- `node core/render/video.mjs "<project>" --fps 30 --workers 3 --out "<project>/out/video.mp4"`
- `LIB=$LIB $LIB/.venv/Scripts/python.exe mix.py`. Inside it: `ffmpeg -i voiceover.mp3 -ar 48000 -ac 2 out/voice48k.wav`.
- `ffmpeg -i out/video.mp4 -i out/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart test2_lemo.mp4`

Verify:
- `ffprobe -show_entries format=duration,size,bit_rate:stream=... test2_lemo.mp4`
- `ffmpeg -ss <t> -i test2_lemo.mp4 -frames:v 1 -q:v 2 stills/frame_<t>s.jpg` for t = 1.6, 5.9, 8.9, 11.4, 14.4, 19.6; poster.jpg at 14.4; last frame with `-sseof -0.05`.
- `ffmpeg -i test2_lemo.mp4 -vf blackdetect=d=0.1:pix_th=0.05 -an -f null -`
- `py -3.12 tools/hear_audio.py levels .../test2_lemo.mp4`
- `du -sh`, `df -h`

`build.sh` repeats the build in one command.

## Failures, workarounds and guesses

- **Fonts (workaround):** the style names IBM Plex Sans 200 and JetBrains Mono 300. Neither is on the machine, and downloading was not allowed. I used Windows system fonts instead: Segoe UI Light/Semilight and Consolas. The look is close, not exact. *Guess:* that Segoe UI can be used in a monetised video. Check that before using it in the real film; the real film could also use Plex (OFL) once a download is allowed.
- **Loudness (deliberate deviation):** the library's `mux.sh` forces -14 LUFS. I did not use it. The shared channel voice stays at its own -16.5 LUFS, so that this test plays at the same level as the other three tests and to the channel's -16 target. Grain is off, as the style asks.
- **Frame rate:** the style says 24 fps; the brief's 30 fps was used.
- **Camera:** the style allows camera shake in weather and close-ups. It was dropped (channel rule: no shake).
- **No sonar pings:** they are dings, which the channel rule forbids. Only whooshes were used.
- **Bloom:** I did not use the library's three.js post chain (`core/three/post.js`), because scan wipes need two views per frame. Bloom is a cheap 2D glow instead: a blurred quarter-size copy, added back over the picture.
- **Facts (guess from memory, not checked online):** autopilot disconnect at 02:10:05 UTC, impact at 02:14:28 UTC, 228 on board (BEA final report, 2012). The only numbers on screen are 02:10, 02:14, 4 MIN and 228; the airspeed trace has no scale on purpose. "AIRCRAFT CLOCK · UTC" assumes the plane's clock was UTC, which is how the BEA quotes times.
- **Airliner design:** a generic twin-engine wide-body with winglets, built by hand in code. Its proportions are close to an A330 but it is not an exact model. No airline name, livery or registration.
- **readcheck failures:** listed above. This is a real limit of putting a label on every spoken fact in a fast 20 s opening.
- **Defects visible on review:** in the nose close-up a faint rainbow-coloured glare shows where the wing's edge crosses the readout plate. The storm cells read as stacked cloud towers rather than real cumulonimbus. In the high wide shot the plane is small (about 6 % of the frame height).
- Not done from the library's checklist: the full-speed viewing with sound (I cannot hear) and the speech-to-text check (the voice was supplied, not generated).

## Honest assessment

1. It looks clean, calm and respectful: navy-black frames, thin blue-white line echoes, small monospaced readings and one warm trace. The 02:10 clock and "228" read clearly, and nothing on screen is sensational.
2. The airliner reads as an airliner from every angle used, and the scan reveals and wipes give real motion without camera shake. The weakest parts are the blobby nose close-up, cartoonish storm clouds and some labels that are on screen too briefly (10 of 23 pass the reading-time check).
3. For 12 minutes the dark blue-on-black look may tire the eye. The real film would need variety: a lit cockpit-instrument space, a diagram space for the stall, maybe a grey day for the search. The style allows several "spaces".
4. Time cost: the render is cheap, about 28 s per 20 s, so about 17 to 25 minutes of rendering for 12 minutes. Authoring is the cost: about 1 hour of agent work for these 20 s, in one world with 7 shots. A 12-minute film (about 200 or more shots, 10 to 20 new props or spaces such as the cockpit, instruments, a stall diagram, the ocean search and the recovery) is roughly 15 to 30 hours of agent work across several sessions, plus the owner's review rounds.
5. Verdict: strong fit for tone and factual readouts, and fast to render; the risk is building enough distinct scenes by hand, and pacing labels to a fast narration.

---

# Version 2 (owner feedback: "too many whooshes and they are not timed properly; more visuals and less text")

v1 files are unchanged (`index.html`, `main.js`, `mix.py`, `events.json`, `build.sh`, `out/`, `test2_lemo.mp4` and the v1 notes above). v2 lives in `v2/` (page, scene code, mix, checks); outputs are `test2_lemo_v2.mp4` (here) and a copy at `tests/test2_lemo_v2.mp4`.

## Why the v1 whooshes felt off (measured)
- There were 7 whooshes in 20 s, one every 2.4 s on average.
- The v1 whoosh's loudest point sits 0.252 s into the file. It was started 0.30 s before each nominal time, so its peak landed 48 ms **before** that time.
- Worse, 5 of the 7 "cuts" were 0.52 s scan wipes, a sweeping edge with no single moment of change. One whoosh (3.27 s) sat on a slow crane move with no cut at all. So the loudest point never matched a visible event.

## What changed in v2
**Whooshes:** 3 instead of 7, only on the 3 biggest scene changes. Each is a **hard cut on an exact frame**: 5.200 s into the iced-over air-speed tube, 14.700 s into the storm, and 17.133 s into the final descent. There are no whooshes on labels, scans, reveals, the lightning, or the quiet cuts at 6.667 s and 9.933 s. Those two were left without a whoosh on purpose, out of respect around "people were gone".
- The whoosh was redesigned: a swept noise that builds to one clear peak, then dies away in about 50 ms.
- `mix.py` measures each file's peak (10 ms RMS envelope: 0.377, 0.398 and 0.367 s into the files) and places the start sample so that peak = cut time.
- Whoosh peak is -17.1 dBFS against a voice peak of -4.9 dBFS.

**Pictures instead of words:** all instrument labels and the "Nothing was broken" title are gone. The only on-screen text is the clock digits (02:10, and 02:10 to 02:14 counting), the number 228, and the spoken-word captions, which are unchanged.
- **0-5.2 s:** a bigger, brighter airliner and a large clock face reading 02:10. The clock fades as the camera cranes up over the ocean.
- **5.2-6.67 s:** extreme close-up of the air-speed (pitot) tube on the nose.
  - Ice crystals stream past, and an ice cap grows over the tube from 5.35 s.
  - A cockpit-style airspeed tape scrolls, drops fast on "speed" (5.64 s), then goes blank with red dashes on "readings" (5.93 s).
  - The tape carries small instrument numerals (140-340).
- **6.67-9.93 s:** a large clock whose minute hand sweeps from 2:10 to 2:14 on "four minutes later", with the plane, whole, on the right. "228" appears on "twenty-eight", then the echoes dim on "were gone". No crash is shown.
- **9.93-14.7 s:** one continuous camera move, no cuts.
  - A scan re-draws the whole plane from tail to nose.
  - The camera glides to the engine, whose fan blades are turning, on "no engine failed".
  - It rises over the wing, which flexes gently while a light runs from root to tip, on "no wing broke".
- **14.7-17.13 s:** the storm, wrapped round the aircraft.
  - Contoured cloud masses above, below and behind, with slanting rain.
  - Three soft lightning glows (15.30, 16.15 and 16.72 s), one with a faint bolt deep in the cloud. They are soft pulses, not strobes.
  - The plane rocks slightly in turbulence (object motion only; the camera never shakes).
- **17.13-20.3 s:** side view. The aircraft pitches nose-up (about 15 degrees) and sinks toward the sea. A fading dotted trace shows the steep path it has flown. It is still well above the water when the film ends: no impact.

Pictures are bigger and brighter than v1: higher scan floors (0.72-0.8 against 0.55), brighter surfaces, a closer camera in every shot. Same style (Radar Sweep Documentary); it could show everything asked for, so no style change was needed.

## Whoosh timing table (measured on the final MP4)
Method:
1. Decode the final MP4's audio. Its alignment to the voice is 0.00 ms off.
2. Subtract the voice and take the 10 ms RMS envelope.
3. Take the maximum within ±0.45 s of each cut.
4. Cross-check with a matched filter (the known whoosh slid over the final audio): same result.

| cut frame | cut time (s) | whoosh peak (s) | difference (ms) | difference (frames) |
|---|---|---|---|---|
| 156 | 5.200 | 5.200 | +0.0 | +0.00 |
| 441 | 14.700 | 14.700 | 0.0 | 0.00 |
| 514 | 17.133 | 17.133 | +0.0 | +0.00 |

All three land within the 2-frame target; measured offset is 0 ms.

**The visual change really happens on those frames.** Mean absolute change between consecutive frames, measured on the final picture (`v2/cutcheck.py`):

| cut frame | change into that frame | frame before / after |
|---|---|---|
| 156 | 75.6 | 0.5 / 27.7 |
| 441 | 27.5 | 5.9 / 2.2 |
| 514 | 30.9 | 5.9 / 0.7 |

The median frame-to-frame change is 1.58. The quiet cuts are 200 (48.7) and 298 (7.7). The 27.7 just after frame 156 is the airspeed tape fading in over 0.25 s. The only other large change (frame 460, 15.33 s) is the first lightning glow, which has no whoosh.

## v2 checks and figures
- **ffprobe:** 20.300 s; video h264 1920x1080, 30/1, 609 frames; audio AAC 48 kHz stereo, 20.288 s; 29,924,691 bytes (29.9 MB, 11.8 Mb/s). It is larger than v1 because of the rain and ice-crystal detail.
- **Loudness** (`hear_audio.py levels`): -16.5 LUFS integrated, loudness range 0.9 LU, true peak -4.8 dBFS, 0 clipped samples. I cannot hear audio, so this says nothing about how it sounds.
- **Stills:** `stills_v2/` has 8 frames from the final file (1.6, 5.75, 6.3, 8.9, 12.9, 14.3, 15.4, 19.2 s), each looked at. No cut-off or overlapping text. One small point: at 19.2 s the dotted path trace passes over the tail fin.
- **Render time:** 24 s for 609 frames (3 workers). Mix and mux take a few seconds. The `v2/` folder uses 58 MB, mostly intermediates in `v2/out/` and review stills in `v2/work/`; `stills_v2/` is 1.3 MB. All of those can be deleted.

## v2 commands
1. `node core/render/still.mjs "<v2>" <times> --out "<v2>/work/p1|p2"`, then `--range 0.5:20.3:1 --out .../p3`; `sheet.py` for contact sheets.
2. Between passes, `python - <<EOF ... EOF` string edits to `v2/main.js`.
3. `node core/render/events.mjs "<v2>"` gives 3 events.
4. `node core/render/video.mjs "<v2>" --fps 30 --workers 3 --out "<v2>/out/video.mp4"`
5. `$LIB/.venv/Scripts/python.exe v2/cutcheck.py out/video.mp4`
6. `LIB=$LIB $LIB/.venv/Scripts/python.exe v2/mix.py`
7. `ffmpeg -i v2/out/video.mp4 -i v2/out/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart test2_lemo_v2.mp4`
8. `$LIB/.venv/Scripts/python.exe v2/peakcheck.py ../test2_lemo_v2.mp4 out/voice48k.wav 5.2 14.7 17.133333`, plus an inline matched-filter cross-check.
9. `ffmpeg -ss <t> ... stills_v2/frame_<t>s.jpg`, then `cp test2_lemo_v2.mp4 ../test2_lemo_v2.mp4`, `hear_audio.py levels`, `du -sh`.

## v2 guesses and limits
- The airspeed tape's numerals and its drop from about 275 kt to about 60 kt are from memory of the accident report, not checked online. The tape is a generic drawing, not a copy of a real display.
- The ice, lightning and descent are illustrations, not reconstructions. The 15 degree nose-up attitude and the steep path are only roughly right.
- The storm clouds read as soft cloud masses with contour lines; they are stylised, not photo-like.
