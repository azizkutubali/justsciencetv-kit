# Per-video workflow (with gates)

Long-form (rule H) differences: start Remotion from `remotion-starter-16x9/`; render 1920x1080 and check captions clear the progress bar; make a 1280x720 thumbnail with `tools/make_thumbnail.py` instead of the cover; use `templates/youtube_package_longform_template.md` with chapter timestamps; no 0.5 s cover card. Do not cut Shorts from it (rule H5).

Work on ONE video at a time. Claude reads CHANNEL_RULES.md first.

## Gate 1: Plan
1. Create the folder `videos/NNN-short-name/` (copy `templates/` files you need into it).
1b. Research first (rule J9): compare 3 candidate topics with vidIQ (search volume, competition, recent outlier videos, title scores) and give the owner the table. The owner picks.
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
7. Write the script in the chosen structure; avoid stand-alone sentences of 3 words or fewer; numbers become pictures. Shorts (rule I1): hook in the first 2 s, danger plus the question by 9 s; short phrases for a fast, dramatic US English read.
8. Build `scenes.json` (copy `templates/scenes_template.json`): one scene per idea with visual, camera, overlays. Shorts (rule I2, I5): list `shots` (one per 1.5–2.5 s, each on its trigger word, join cut or whip; `reveal` true for reveals; `"cut": false` for a reveal inside the current shot); SFX are placed from these automatically. See `templates/shorts_format.md`.
9. Owner approves the script.

## Gate 4: Voice
10. Add any new tricky words to `tools/pronunciation.json` (years, names, heteronyms).
11. `python tools/voice_gen.py videos/NNN/scenes.json --out videos/NNN/audio`
12. Read `pronunciation_report.json` (weak automatic check).
13. OWNER LISTENS to the whole voiceover. Any unclear word: add a fix, regenerate.
13b. Shorts: `python tools/place_sfx.py videos/NNN/audio/scenes_timed.json` (places every whoosh and ding on its word), then `python tools/check_format.py videos/NNN/audio/scenes_timed.json` must pass (hook timing, cut rate, SFX placed). If you change the shots, re-run both.

## Gate 5: Visuals
14. Build NEW scene drawings for this video in its own Remotion project (`videos/NNN/remotion/`). Start from `remotion-starter/` only for the captions and sequencing plumbing, not for the drawings.
15. Tie animation events to spoken words using the word timings in `scenes_timed.json`.
16. Render stills (one per scene) and look at them before the full render.
17. Render the full video, 1080x1920. Check the bottom 25% stays clear (picture only, rule I4), captions show 2–4 words, and the SFX from `public/sfx/` land on their words.
18. Owner reviews the draft with sound on a phone.

## Gate 6: Package
19. `python tools/make_srt.py videos/NNN/audio/scenes_timed.json videos/NNN/captions.srt`
20. Render a caption-free frame and run `python tools/make_cover.py frame.png "THREE WORD TITLE" cover.png`
21. Fill in `youtube_package.md` (template in `templates/`).
22. Run the variety check again.

## Gate 7: Publish and log
23. Owner gives final approval and publishes.
24. Add the row to `log/video_log.csv`.
25. After 7 days, add views and a retention note to the log.
