# AF447 film: DRAFT cold open + chapter 1 (C00, C01)

**Output:** `draft_coldopen_ch1.mp4`. It is 72.33 s long: 2,170 frames, 1920x1080 at 30 fps, H.264 picture with AAC 48 kHz stereo sound, 69.1 MB.
- Look: test 2 v2 (Radar Sweep Documentary).
- Voice: the first 72.33 s of `production/audio/voiceover.mp3` (am_liam), unchanged. It ends just before "A plane has no speedometer" (72.38 s).
- **Loudness** (`hear_audio.py levels`): -16.0 LUFS integrated, loudness range 1.0 LU, true peak -4.2 dBFS, 0 clipped samples.

## Structure (built so later chapters plug in)
- `index.html` and `main.js` make up the page. It renders `?ch=c00`, `?ch=c01` or `?ch=all`. A new chapter is one more module in `chapters/`, listed in `main.js`.
- `core/engine.js` holds what every chapter shares: renderer, set A (ocean, airliner, ice, storms, rain, lightning), scans, plane pose, camera, captions, clock and text helpers.
- Sets:
  - `sets/plan2d.js`: the airliner from above, cut open (seat map and cockpit).
  - `sets/map2d.js`: the map.
  - `sets/instruments.js`: the airspeed tape, for reuse in set B.
- `chapters/c00.js` and `chapters/c01.js` hold each chapter's shots, scans, plane moves and sound cues.
- Build scripts in `build/`:
  - `words.py`: real word times (Whisper on the voice) go into `data/words.json`.
  - `captions.py`: short caption lines, timed to the speech, go into `data/captions.json`.
  - `render.sh`: renders per chapter and resumes; it re-renders a chapter only if its file is missing, FORCE=1 is set, or the chapter is named. It then joins, mixes and masters.
  - `mix.py`: the mixer.
  - `check_whoosh.py`: the timing check.

## Shots (16)
| # | Frames | What you see |
|---|---|---|
| C00-A1 | 0-141 | Airliner at night, first light from a scan ping; clock and 02:10 on "ten past two"; crane up over the Atlantic |
| C00-A2 | 142-195 | Close-up of the air-speed tube: ice crystals, ice cap grows; speed tape drops on "speed", blanks on "readings" |
| C00-A3 | 196-292 | Clock 2:10 to 2:14 on "four minutes later"; 228; everything dims on "were gone" |
| C00-A4 | 293-430 | A scan re-draws the whole plane; camera to the turning engine fan ("engine"), then over the flexing wing ("wing") |
| C00-A5 | 431-498 | Storm round the aircraft: clouds, rain, three soft lightning glows, the plane rocks (no camera shake) |
| C00-A6 | 499-590 | Nose-up, sinking toward the sea; dotted trace of the path; no impact |
| C00-A7 | 591-833 | Big clock: sector 02:10:05 to 02:14:28, "4:23", second ticks light up on "every one of them"; hands rewind into the night |
| C01-B1 | 834-933 | Evening: airliner over the sea, faint warm light on the horizon |
| C01-B2 | 934-1057 | Map: Rio pulses, dotted route draws to Paris as the map pans north |
| C01-B3 | 1058-1140 | Side view, a scan sweeps along "a modern jet" |
| C01-B4 | 1141-1449 | Seat map from above: 216 seats light (228, 216, 12 shown as numbers); glide into the cockpit; three seats, captain then two co-pilots light |
| C01-B5 | 1450-1550 | Map zoomed on the mid-Atlantic: the flight far from the rings around coastal airports |
| C01-B6 | 1551-1647 | The plane cruising, slow orbit |
| C01-B7 | 1648-1894 | Cockpit from above: the captain's light leaves through the opening door; pull back over the dim sleeping cabin; the relief co-pilot's light moves to the left seat |
| C01-B8 | 1895-2064 | Giant storm towers, the plane tiny below them; soft flashes; the sea fades to invisible |
| C01-B9 | 2065-2169 | Push in to the air-speed tube; a small ring of light on "thumb" |

On-screen text: clock digits (02:10, 02:1x, 4:23), the numbers 228, 216 and 12, small airspeed-tape numerals, and the captions. Captions are Segoe UI 400 at 38 px, colour #F7FAFC on a darker plate, bottom left, short lines timed to the real word starts. Nothing important is drawn below y 935. There are no labels, titles, names, call to action or music.

## Whoosh timing (measured on the final MP4)
There are 5 whooshes, only where the set changes and the picture cuts on one frame. Every other cut is silent.

| cut frame | cut time (s) | whoosh peak in final (s) | difference | picture change on cut frame (median 0.4) |
|---|---|---|---|---|
| 142 | 4.733 | 4.733 | 0 ms (0 frames) | 75.8 (before 0.5, after 27.7) |
| 431 | 14.367 | 14.367 | 0 ms | 22.6 (before 2.1, after 1.9) |
| 499 | 16.633 | 16.633 | 0 ms | 23.5 (before 2.7, after 0.7) |
| 934 | 31.133 | 31.133 | 0 ms | 12.5 (before 0.3, after 0.3) |
| 1141 | 38.033 | 38.033 | 0 ms | 19.5 (before 0.2, after 0.3) |

## Sound
- **Beds:** the engine drone sits under every shot that shows the plane; a closer version is used at the nose. The cabin hum (room tone plus the engine heard through the fuselage) plays under the seat map and the cockpit. Rain plays in the storm, and wind rises under the descent.
- **One-shots:** ice crack and crackles, a click when the tape blanks, thunder (a close crack, a roll, distant thunder), soft clock ticks, and the door opening and closing.
- **Ducking:** beds drop up to 6 dB and effects up to 3 dB while the voice speaks.
- **Check (`out/fx_vs_voice.json`):** while words are spoken, the effects stay at least **8.0 dB** under the voice (median 18.8 dB). Their loudest 0.4 s window is -24.5 dBFS, against the voice's median speaking level of -16.2 dBFS.
- **Master:** two-pass loudnorm to -16 LUFS with a true peak below -1.5 dBTP, measured -16.0 / -4.2 after AAC.
- **No cockpit warning sound:** the cold open and chapter 1 have no warning in the story. The first is the autopilot disconnect in chapter 2.
- Every file, with its licence, is appended to `remotion-starter/public/sfx/SOURCES.md`.

| File | Made with | Licence |
|---|---|---|
| engine_jet_01, cabin_roomtone_01, wind_rush_01, ice_crackle_02/03 | sfxwright procedural synth (jet, roomtone, wind, shaker) | own procedural output, no third-party rights |
| ice_crack, switch_panel, door_open, door_close, thunder_crack/roll/distant, rain_roof, clock_tick | earshot `make` (new takes of public-domain recordings) | free, commercial, no credit |
| whooshes, low rumble | Lemo-Opuscar `sfx.py` in `mix.py` | MIT code, procedural |

I checked the bundled stickman library (`assets/b-audio-library`). Its CC0 rain, thunder and door files (rubberduck, Kenney, Ylmir) and its CC BY 4.0 storm ambiences (Antoine Goumain) are usable alternatives, but none was needed.

## What is missing, guessed or not judged
- **earshot cannot listen on this PC.** `earshot doctor` reports that the listen extra (torch, transformers, librosa) and its two models (about 1.1 GB to download) are not installed. So no sound was judged by earshot's ears; I judged them by measurement only (`sfx/measure_sfx.py`).
  - The sfxwright jet measured with 47 % of its energy at 250 Hz-1 kHz and 35 % at 1-4 kHz, with very steady level (0.1 dB). I low-passed it at 900 Hz, added a low rumble and a slow level drift.
  - Nobody has heard whether it reads as an airliner. **The owner should listen to the engine bed first.**
  - Installing the listen extra needs your approval (download).
- **Free downloads to consider, only if the engine or cabin do not convince (ask before downloading):**
  - Freesound.org, filtered to licence CC0, searching "airliner cabin ambience" and "jet airliner cruise distant". CC0 needs no credit; check each file's own page.
  - The Sonniss "GDC Game Audio Bundle" (royalty-free, commercial use, no attribution) contains aircraft recordings.
  - I have not looked at any specific file, because there is no network access.
- **The map coastlines are drawn by hand from memory** (a few dozen points each), and so is the route (Rio, along the coast, INTOL, the mid-Atlantic, Cape Verde, Canaries, Iberia, Paris). They are not map data and not exact. Replace them with Natural Earth coastlines (public domain) if a download is approved. There are no borders and no place names.
- **The seat map is generic:** 27 rows of 2-4-2 make exactly 216 seats. The cabin-crew seats by the doors, the cockpit layout (two seats plus one behind) and the door position are plausible but not the real F-GZCP cabin. The "relief co-pilot moves to the left seat" picture follows the BEA account as I remember it; check it.
- **Word times come from Whisper base.en.** Its times for spoken numbers ("two hundred and twenty-eight", "two hundred and sixteen") are merged into one word, so the number pictures start on the number's first word.
- **Caption wording follows the script**, with digits for numbers. One transcript slip ("Upfronts hit") was mapped to "Up front sit".
- **Fonts:** Segoe UI and Consolas, Windows fonts, the same stand-ins as the tests.
- **Quiet stretches.** The motion measure flags three spans of 2-3 s with little change on screen: the 4:23 clock at 20-23 s, the cockpit at 46-48 s and the map at 49-51 s. Each has small events (the sector filling, seat lights, rings growing) but no big movement.
- **Engine glow:** the "engines glowing" is a faint warm disc at each exhaust; it is small on screen.
- **Not done:** no full-speed viewing with sound (I cannot hear), and the earshot timeline/sheet review was not possible.

## Times and disk
- **Picture render:** C00 42 s and C01 59 s, so 101 s for 72.3 s of film. Mix and master take about 20 s. A full `render.sh` run takes 141 s.
- **My working time** for this draft (reading, timing, the two new 2D sets, chapter code, sound, four review passes, checks): roughly 3 hours. This is an estimate; it was not timed precisely.
- **Disk:** the folder uses 325 MB.
  - `out/`: 222 MB of chapter renders, stems and masters. It can be regenerated, except the final file.
  - `sfx/`: 21 MB; `audio/`: 6.8 MB; `work/` and `stills/`: 9.5 MB.

## Estimate for the remaining chapters (C02-C09, about 470 s of voice)
This draft was 72 s of film, with 2 new 2D sets and reuse of the test-2 world, and took about 3 hours.
- **New sets still needed:** the front cockpit view (speed tape, horizon ball, side sticks, warning panel), the wing cross-section with airflow, the timeline with altitude curve, the seabed with the search robot, and the simulator/workshop.
- **New one-off pictures:** the hand out of a car window, data lines to an antenna, and the arrivals board.
- **Agent work:** about 18-25 hours across 5-7 sessions (roughly 2.5-3.5 hours per minute of film, plus about 1 hour per new set), plus your review rounds.
- **Rendering:** about 12-15 minutes for the whole film at the current speed.
- **Sounds:** the cockpit alarms (autopilot disconnect, stall warning, a synthetic "pull up") must be built as generic sounds and approved by you. They are the biggest sound risk, since earshot cannot listen here.
