# Treatment: "Not Broken" (20.3 s test, Radar Sweep Documentary)

Test opening of the long Air France 447 video, 16:9, 1920x1080, 30 fps, length = the shared voice track (20.304 s).
Voice: the owner's ready-made track (Kokoro am_liam), not generated here. No music. Soft whooshes on scene changes only.

## Three candidate structures

1. **A countdown on one instrument.** Everything stays on a single timeline gauge (02:10 to 02:14); the plane is never seen. Sober, but 20 s of one dial is flat and wastes the style's scan reveal.
2. **A list that turns (chosen).** Establish the plane and the clock, lose the speed reading, state the toll, then tick off what did *not* happen (engines, wings, storm) with the scan re-drawing an intact airliner each time, and end on the open question with the plane still whole and level. It matches the script's own shape (set-up, toll, three negatives, question) and keeps the subject undamaged on screen, which is the respectful choice.
3. **A before/after rewrite.** One continuous shot where a second scan rewrites the night picture into a "what we expected" picture. Elegant but needs more time than 20 s to read.

Chosen: 2. Opening image: black, then a radial ping from the airliner itself is the first light (not the demo's sweep-and-stars opening). Ending: a slow push-in behind the intact, level plane while the echoes fade back toward black. No crash imagery at any point; "were gone" is shown only as the whole picture's echoes dimming.

## Logline and arc

A working airliner at night loses one thing, its speed reading; four minutes later 228 people are gone, yet nothing on it was broken.
Setup (clock, plane, ocean) -> turn (speed trace drops; echoes dim on "gone") -> ending (intact plane re-scanned, open question).

## Benchmark (grammar only)

Night-time science documentary graphics and real radar/sonar displays: learn the low key, thin type, one reading per object, decay of echoes. Do not take any programme's layout, typeface, logo or music.

## Shot list (t in s; word cues from scenes_timed.json)

| # | t | Framing / move | What and why |
|---|---|---|---|
| A | 0.00-3.27 | medium, plane 3/4 front, slow dolly with fixed orientation | Black; ping from the plane at 0.20 is the first light. Clock dial + "02:10" written on "ten past two" (0.36-1.0), label "AIRCRAFT CLOCK · UTC" on "plane's own clock" (2.29). The clock comes first because the owner wants it early. |
| B | 3.27-5.00 | pull back and up (crane) | Ocean echoes arrive with a planar sweep; "ATLANTIC OCEAN" on "Atlantic" (3.72); "AIRLINER · CRUISE" on "airliner" (4.78). Scale of the empty ocean at night. |
| B2 | 5.00-6.64 | scan-wipe to a close insert of the nose, slow push | Air-speed tube with leader "AIR-SPEED TUBE" (5.19); warm airspeed trace drops on "speed readings" (5.64-5.93), readout "SPEED READINGS LOST". The one warm element is the signal that is lost. |
| C | 6.64-9.92 | scan-wipe to high wide, slow drift | Time track 02:10 -> 02:14 with a marker on "Four minutes later" (6.64-7.63); "228" on "twenty-eight" (8.36), "PEOPLE ON BOARD" on "people" (8.86); every echo dims on "were gone" (9.16-9.9). Near-silence, no whoosh inside the shot. |
| D | 9.92-12.18 | low side, slow push | A new scan sweeps along the plane and re-draws it whole (scan rewrites time). No label: a breath. |
| E | 12.18-14.71 | side medium, slow orbit | Pings from the engine on "engine" (12.37): "ENGINES · NO FAILURE"; from the wing on "wing" (13.78): "WINGS · INTACT". |
| F | 14.71-17.12 | scan-wipe to a lateral track, wider | Storm cells (contour domes) revealed on "storm" (14.94), label "THUNDERSTORM CELLS"; "AIRFRAME · WHOLE" on "apart" (16.51). |
| G | 17.12-20.30 | rear 3/4, slow push-in behind the plane | The film's one thin title, "Nothing was broken", written on "not broken" (18.50); from "sky" (19.81) the ocean's echoes fade toward black first, the level, intact plane last. |

Checked against DEMO.md after writing (DIRECTOR.md section 11): structure (list that turns vs. a suspense arc), opening (ping from the subject vs. sweep with stars), camera path, score (none vs. orchestral), ending (push-in and echoes fading vs. pull-back, ping and end card) differ; the scan-rewrite move is shared but used for a different purpose (re-drawing an intact plane, not changing the time of day). 5 of 6 differ. My first draft ended on a pull-back and a last ping, like the demo, so it was changed.

Final cut points after the reading-time pass (readcheck.mjs): A/B 0-5.19, B2 5.19-6.72, C 6.72-10.30 (the toll stays on screen into the pause), D 10.30-12.18, E 12.18-15.00, F 15.00-17.30, G 17.30-20.304. Label times stay on their words; "AIRFRAME" now starts on "plane" (16.19) and "WHOLE" on "apart" (16.51); the title starts on "that" (18.11).

Camera moves used: dolly, crane up, push, drift, orbit, lateral track, pull back (no shake, per channel rule; the style's weather shake is dropped).

## Sound design

| Section | Ambience | Foley | Music |
|---|---|---|---|
| all | none | soft procedural whoosh (core/audio/sfx.py) 0.12 s before each shot change: 3.27, 5.00, 6.64, 9.92, 12.18, 14.71, 17.12; about 18 dB under the voice | none (channel rule) |

The style's sonar ping is a ding-like sound, so it is left out (channel rule: no dings).

## Type and subtitles

- Big readings (02:10, 228) and the one title: thin humanist sans. The style names IBM Plex Sans 200; it is not on this machine and downloading is not allowed, so Segoe UI Light (Windows system font) stands in. Labels: Consolas (stand-in for JetBrains Mono 300), 17 px, caps, tracked +2 px.
- All text is written left to right by a scan bar with a 1 px bright leading edge.
- Subtitles: English only, bottom left, 34 px, a 1 px echo-coloured hairline at the left, a soft dark patch behind (night frames). Numbers as digits ("228").

## Facts used (BEA final report, July 2012)

- Autopilot disconnected after inconsistent airspeed indications at 02:10:05 UTC, 1 June 2009 (aircraft clock = UTC).
- Impact with the sea at 02:14:28 UTC ("four minutes later").
- 228 people on board (216 passengers, 12 crew).
- No airspeed numbers are shown: the trace is unscaled (style pitfall: label only sourced values).
