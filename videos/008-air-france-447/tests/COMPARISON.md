# AF447: four 20-second tests, same excerpt, same voice (2026-12-16)

Same text (53 words from the cold open) and the same local Kokoro am_liam voice track (`shared/audio/voiceover.mp3`, 20.3 s, -16.5 LUFS). Everything below was checked from stills and measurements. Nobody has watched the motion or listened to the sound yet.

| | 1 Stickman B4 | 2 Lemo-Opuscar | 3 anything2explainer | 4 Cinematic |
|---|---|---|---|---|
| File | test1_stickman_b4.mp4 | test2_lemo.mp4 | test3_anything2explainer.mp4 | test4_cinematic.mp4 |
| Size, length | 1280x720, 20.3 s, 1.4 MB | 1920x1080, 20.3 s, 18 MB | 1280x720, 24.5 s, 4.7 MB | 1920x1080, 24.8 s, 88 MB |
| Loudness / true peak | -16.5 LUFS / -0.5 dBFS (above the -1 limit) | -16.5 / -4.3 | -16.6 / -4.9 | -15.9 / -1.5 |
| Captions | yes, one line | yes | yes | NOT burned in (the skill has a separate step I did not run) |
| Sound | voice + quiet bed + whoosh on every cut | voice + 7 whooshes | voice only | voice only |
| Look | painted-cartoon stick figure, cockpit, plane, storm | thin blue lines on black, scan-line reveals, instrument readings | black canvas, white big numbers, purple accent, chapter bar | dark board, big type, cards, stamps, one camera over the board |
| Tone for a 228-death accident | weakest: cartoon face and cute plane | strongest: calm, factual | neutral, generic tech look | sober but thin |
| Drawings in the video | 9 code-drawn scenes (approximation, see below) | plane, clock, storm drawn in code | no plane, only numbers and labels | no plane, only text and cards |
| Made by | me, inline | Opus 5.5 agent at high effort, 66 tool calls | me, inline | me, inline |
| Install cost | npm install in the skill (7 packages, 5 s) | none | new Remotion project + npm install | pip install skia-python |
| Render time | preview 1-2 min | 28 s for picture (agent's figure) | about 3 min | 690 s for 24.8 s |
| Estimate for 12 min (mine, unmeasured) | 300+ shots, 600+ pictures: not realistic by hand or code | agent says 15-30 h of building | hours, mostly a lot of label shots | render alone about 5.5 h; plus the building |

## Caveats you should know
- Test 1: the B4 skill expects painted story art from an image generator that accepts its reference images. None is approved here (rule J10 only allows Google Flow through your Chrome), so I drew the scenes in code in its character style. That is an approximation of B4, not its real look. The picture and text checks passed technically; the independent reviews it requires have not been done. The bed is earshot's "drone/dark", a generic drone: earshot said it did not understand "engine" or "jet".
- Test 2: the style's fonts were not installed, so Windows fonts stood in. 13 of its 23 labels stay up shorter than the library's reading-time check wants. The facts in all four tests come from my memory-checked script, which was checked against the BEA report earlier.
- Test 3: noncommercial licence (your decision of 2026-12-16 stands); credit line left off. 2.5 s title card added the length. The skill's native size is 720p.
- Test 4: no photos (rule D4 and J10), so it is only text and cards, which is not what the skill is best at.
- Tests 3 and 4 have no whooshes.

## Added 2026-12-16: test 4 remade with photos (test4b_cinematic_photos.mp4)
- 1920x1080, 24.8 s, 80 MB, -15.9 LUFS, true peak -1.5. Captions burned in. Voice only.
- 7 Wikimedia Commons photos, all free licences; authors and links in `4-cinematic/project/credits.md`. CC BY and CC BY-SA ones need the author named in the video description.
- Cinematic skill's own rules now come before the channel rules when it is used (owner, 2026-12-16).
- Photos that are not from this flight are labelled ILLUSTRATION on screen. Engine photo is cropped (it is open for maintenance); part of another airline's logo still shows on the wing photo.
- Known flaw: burned-in captions overlap some of the red photo labels.
- The table above still describes the first, photo-less test 4.

## Version 2 of tests 2 and 3 (owner feedback: fewer, better-timed whooshes; more visuals, less text)
- test2_lemo_v2.mp4: 1920x1080, 20.3 s, -16.5 LUFS. 3 whooshes (was 7), each peaking on its cut frame (the agent's measurement, not rechecked by me). On screen: clock, 228, captions, and small numbers on the airspeed tape. The tape's 275 to 60 knot drop matches the BEA final report.
- test3_anything2explainer_v2.mp4: 1920x1080, 21.5 s, -16.6 LUFS, voice only (no whooshes). Drawn scenes; on screen: clock digits, 228, one "?", captions. Title card, chapter bar and closing blackout removed.
