# Handoff: after video 002
Start: "Read CHANNEL_RULES.md (esp. A3 and H), workflow/00_CHECKLIST.md, this file and videos/002-submarine-long/gate1_plan.md, then start Gate 1 for video 003."

- Status (2026-12-04): 002 long-form (https://www.youtube.com/watch?v=A570yFi9cMk) and Short (https://www.youtube.com/shorts/4nL-WIJanP8) are SCHEDULED by the owner and logged in log/video_log.csv. Do NOT re-render 002. After they have been public 7 days: add views and retention to the log, and post + pin the comment from youtube_package.md once live.
- Next: video 003 Gate 1. Topic area must NOT be ocean and pressure (so not the pressure cooker yet). Candidates: dam (failure autopsy), bicycle balance (myth bust). Gadget/affiliate playlist and rules postponed by owner until these videos show results.
- Playlists (suggested, owner deciding): add FAILURE: When Engineering Goes Wrong (002); 001 in BUILD.
- FORMAT: long-form 16:9, 6-10 min, chapters; then cut 1-2 Shorts. Goal is YPP (1,000 subs + 4,000 watch hours).
- LOOK: video 001 cartoon cutaway with REAL camera movement; new drawings; palette deep navy + amber. No 3D, no stick figure.
- Long-form kit: `remotion-starter-16x9/`, `tools/make_thumbnail.py` (1280x720), `templates/youtube_package_longform_template.md`.
- Voice am_liam; owner listens before render; owner renders and uploads.
- Python: Pillow installed into the default `python` on 2026-12-03 (needed for make_cover/make_thumbnail).
- Cloud: GitHub repo azizkutubali/justsciencetv-kit (private). See OFFICE_SETUP.md. Always git pull at start, commit and push at the end.
- Final audio: Remotion raises loudness (-13.3 LUFS). After rendering, swap in audio/final_mix.mp3: ffmpeg -i remotion/out/video.mp4 -i audio/final_mix.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest video_final_1920x1080.mp4 (gives -16.3 LUFS).

# Handoff: video 003 in progress (2026-12-07)
Branch: claude/charming-pascal-ztx0wu. Folder: videos/003-black-box/.
- Owner asked: Short only, about 180 s (stay under 3:00 incl. 0.5 s cover card), same format as the reference (pace, strong hook, cartoon cutaway, constant camera moves) but our own script. Owner said proceed without waiting for approval.
- Done: Gate 1 (variety check passed), research_notes.md, 560-word script (build_scenes.py -> scenes.json), 18 new scenes in remotion/src/Scenes.tsx, stills checked.
- remotion/src/scenes.json holds PLACEHOLDER timings: replace with audio/scenes_timed.json after voice.
- Next: voice (tools/voice_gen.py; pocketsphinx optional, use Python 3.12 not 3.15 on Windows), copy scenes_timed.json into remotion/src/scenes.json, re-render stills (S03/S07/S08 framing fixed, unchecked), music + final_mix.mp3 at -16 LUFS, cover.png, render, SRT, youtube_package.md, variety check again.
- Render tip: npx remotion still/render with --browser-executable if Chrome is not found.

- 2026-12-08: voice, music (original ffmpeg pad), render, cover, SRT and youtube_package.md DONE. Final: videos/003-black-box/video_final_1080x1920.mp4 (2:54, -16.4 LUFS; mp4/mp3 are gitignored, sent to owner directly). Waiting: owner listens, approves, uploads; then log row in log/video_log.csv.
