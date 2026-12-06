# Handoff: video 003 in progress (time mirror)
Start: "Read CHANNEL_RULES.md, workflow/00_CHECKLIST.md, this file and videos/003-time-mirror-long/gate1_plan.md, then continue 003."

- 002 long + Short are scheduled and logged. After 7 days public: add views/retention to log/video_log.csv and pin the comment.
- 003 (long-form, light and waves, "one question, three answers", charcoal + violet + lime): Gate 1-3 done, script APPROVED 2026-12-06 (owner: keep visuals simple, not technical).
  - Source: Segal...Segev, Science 2026, doi 10.1126/science.aek6411 (paywalled; only the abstract + news used; unverifiable numbers cut). Idea came from an Inshorts card.
  - Scenes: videos/003-time-mirror-long/build_scenes.py -> scenes.json (36 scenes, ~1,420 words).
  - Remotion drawings BUILT in videos/003-time-mirror-long/remotion/src (Parts.tsx, Scenes.tsx) against PLACEHOLDER timings (make_placeholder_timing.py, 2.5 words/s).
- 2026-12-06: voice made in the cloud (owner: "voice is fine"); full render done: videos/003-time-mirror-long/video_final_1920x1080.mp4 (7:07, -16.4 LUFS, voice only, NOT in git). captions.srt, youtube_package.md, 3 thumbnail options committed. Variety check passed again.
- NEXT: owner reviews draft on a phone; music bed (rule C3) still missing: pick a track, then mix (or approve voice-only); pick thumbnail; publish; log in log/video_log.csv; cut 1-2 Shorts.
- In the cloud the Remotion Chrome download is blocked: pass --browser-executable=/opt/pw-browsers/chromium-1243/real/chrome-linux64/chrome (stills.mjs reads REMOTION_BROWSER), --concurrency=4. Kokoro: pip install kokoro-onnx soundfile pocketsphinx and download the model files from GitHub into tools/.
