# Per-video workflow (with gates)

Long-form (rule H) differences: start Remotion from `remotion-starter-16x9/`; render 1920x1080 and check captions clear the progress bar; make a 1280x720 thumbnail with `tools/make_thumbnail.py` instead of the cover (from a video frame or a Google Flow picture, H3); use `templates/youtube_package_longform_template.md` with chapter timestamps; no 0.5 s cover card. Do not cut Shorts from it (rule H5).

Work on ONE video at a time. Claude reads CHANNEL_RULES.md first.

## Gate 1: Plan
1. Create the folder `videos/NNN-short-name/` (copy `templates/` files you need into it).
1b. Research first (rule J9, skill changed 2026-12-23): compare 3 candidate topics with yt-dlp search results (views, age, channel), outliers ranked against each channel's own median, and `/youtube seo` title checks (the `youtube` skill; J9 lists its limits), and give the owner the table. The owner checks the top two on YouTube by hand, then picks. (vidIQ is no longer used.)
2. Choose the topic. Check the last 3 rows of `log/video_log.csv`; the topic area must differ from the previous video.
2b. The topic decides the format (rule H5): a real story or incident is long-form (16:9); how something works is a Short (9:16). Each is a standalone video. Write the format and the reason in the plan.
3. Choose a script structure (`templates/script_structures.md`) and a visual style (`templates/visual_styles.md`) that differ from the last 3 videos.
4. Run the variety check:
   `python tools/check_variety.py --structure "..." --visual "..." --hook "..." --palette "..." --topic-area "..." --sources 3 --angle "..."`
   Do not continue until it passes.

## Gate 2: Research (our own work)
5. Fill in `research_notes.md` (template in `templates/`): 3+ sources, 1+ primary, claims table, our original angle, simplifications, pronunciation list.
6. Owner approves topic and angle before scripting.

## Gate 3: Script and scene plan
7. Write the script in the chosen structure (subscribe line at the end of long videos only, C7); avoid stand-alone sentences of 3 words or fewer; numbers become pictures. Shorts (rule I1): hook in the first 2 s, danger plus the question by 9 s; short phrases for a fast, dramatic US English read. Write the hook FIRST (J12): name its text hook, visual hook and spoken hook on three lines; all three must say the same thing, name the subject in the first sentence and open a curiosity gap. Owner checks the three lines match before voice.
8. Build `scenes.json` (copy `templates/scenes_template.json`): one scene per idea with visual, camera, overlays. Shorts (rule I2, I5): list `shots` (1–6 s each, something moving every 1–2 s; a shot over 3 s needs a `motion` field; each on its trigger word, join cut or whip; `reveal` true for reveals; `"cut": false` for a reveal inside the current shot); whooshes are placed from these automatically; add prop and tool sounds in `sfx` (rule J11). See `templates/shorts_format.md`.
8b. 3D machine parts (added 2026-12-22, owner request): does any close-up show holes, slots, hinges, locks or gears? If yes, suggest Sculta (npm `sculta-3d`, tested at 0.4.7) for those parts and let the owner decide. If no, use plain Three.js. Sculta makes still shapes only; Remotion does the motion, colours and outlines.
9. Owner approves the script.

## Gate 4: Voice
10. Add any new tricky words to `tools/pronunciation.json` (years, names, heteronyms).
11. `python tools/voice_gen.py videos/NNN/scenes.json --out videos/NNN/audio`
12. Read `pronunciation_report.json` (weak automatic check).
13. OWNER LISTENS to the whole voiceover. Any unclear word: add a fix, regenerate.
13a. Claude's hearing check (added 2026-12-15; Claude cannot listen, but can measure): `py -3.12 tools/hear_audio.py transcribe <voice file> --script <script txt>` lists every spot where the recording differs from the script; `levels <file>` checks loudness and clipping. Fix or flag the differences before the owner listens. After a render, run `levels` on the video too.
13b. Shorts: `python tools/place_sfx.py videos/NNN/audio/scenes_timed.json` (places a whoosh on every cut, and any prop sounds, on their words), then `python tools/check_format.py videos/NNN/audio/scenes_timed.json` must pass (hook timing, cut rate, a whoosh on every cut). If you change the shots, re-run both.

## Gate 5: Visuals
Scenes are drawn in code (Remotion or HyperFrames), never generated in Google Flow (J10 retired 2026-12-23).
14. Build NEW scene drawings for this video in its own Remotion project (`videos/NNN/remotion/`). Start from `remotion-starter/` only for the captions and sequencing plumbing, not for the drawings.
15. Tie animation events to spoken words using the word timings in `scenes_timed.json`.
16. Render stills (one per scene) and look at them before the full render.
17. Render the full video, 1080x1920. Check the bottom 25% stays clear (picture only, rule I4), captions show 2–4 words, and the SFX from `public/sfx/` land on their words.
18. Owner reviews the draft with sound on a phone.

## Gate 6: Package
19. `python tools/make_srt.py videos/NNN/audio/scenes_timed.json videos/NNN/captions.srt`
20. Render a caption-free frame and run `python tools/make_cover.py frame.png "THREE WORD TITLE" cover.png`, or the two-band hook cover (D5): `python tools/make_cover.py frame.png "NO BRAKES?" cover.png --answer "THIS GRAVEL STOPS IT"`. Words come from the hook, not the title (J4).
20b. After the final render: `py -3.12 tools/hear_audio.py master videos/NNN/final.mp4` (-16 LUFS, true peak under -1 dBFS, rule C3).
21. Fill in `youtube_package.md` (template in `templates/`). `/youtube metadata` can draft the description and tags; keep to E1, E2 and C7 (Shorts: no subscribe line; long-form: one is fine).
22. Run the variety check again.

## Gate 7: Publish and log
23. Owner gives final approval and publishes.
24. Add the row to `log/video_log.csv`.
25. After 7 days, add views and a retention note to the log.
