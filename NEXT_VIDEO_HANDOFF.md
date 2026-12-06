# Handoff: video 003 in progress (time mirror)
Start: "Read CHANNEL_RULES.md, workflow/00_CHECKLIST.md, this file and videos/003-time-mirror-long/gate1_plan.md, then continue 003."

- 002 long + Short are scheduled and logged. After 7 days public: add views/retention to log/video_log.csv and pin the comment.
- 003 (long-form, light and waves, "one question, three answers", charcoal + violet + lime): Gate 1-3 done, script APPROVED 2026-12-06 (owner: keep visuals simple, not technical).
  - Source: Segal...Segev, Science 2026, doi 10.1126/science.aek6411 (paywalled; only the abstract + news used; unverifiable numbers cut). Idea came from an Inshorts card.
  - Scenes: videos/003-time-mirror-long/build_scenes.py -> scenes.json (36 scenes, ~1,420 words).
  - Remotion drawings BUILT in videos/003-time-mirror-long/remotion/src (Parts.tsx, Scenes.tsx) against PLACEHOLDER timings (make_placeholder_timing.py, 2.5 words/s).
- NEXT (owner, at home): Gate 4 voice
    python tools/voice_gen.py videos/003-time-mirror-long/scenes.json --out videos/003-time-mirror-long/audio
  Listen for: Technion, cadmium, indium, femtoseconds, sceptic, nineteen fifty-eight, twenty sixteen, twenty twenty-three.
  Then copy audio/scenes_timed.json -> remotion/src/scenes.json and audio voiceover.mp3 -> remotion/public/, re-render stills (node stills.mjs), check, render, swap in final_mix.mp3 (see 002 notes for the ffmpeg line).
- Still to do: music pick + licence, thumbnail (tools/make_thumbnail.py), youtube_package.md with chapters, 1-2 Shorts, variety check again before publish.
- In the cloud the Remotion Chrome download is blocked: pass --browser-executable=/opt/pw-browsers/chromium-1243/real/chrome-linux64/chrome (stills.mjs reads REMOTION_BROWSER).
