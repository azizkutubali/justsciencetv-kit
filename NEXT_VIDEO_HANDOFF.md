# Handoff: video 002 long-form (in progress)
Start: "Read CHANNEL_RULES.md (esp. A3 and H), workflow/00_CHECKLIST.md, this file and videos/002-submarine-long/gate1_plan.md, then continue video 002 long-form from where it stopped."

- Status (2026-12-04): 002 long is RENDERED on the home computer and ready to publish there. Do NOT re-render 002 in the cloud. Remaining: owner publishes long + Short, then log both rows in log/video_log.csv (need URLs). Next: video 003 Gate 1.
- Earlier status (2026-12-03): Gate 6 done (captions.srt, thumbnail_a/b.png, youtube_package.md). Waiting for owner final approval and upload of video_final_1920x1080.mp4; then publish the 002 Short linked to it, and log both in log/video_log.csv.
- The 9:16 Short `videos/002-submarine-too-deep/` is finished and approved but NOT published. It becomes the Short cut for the long video; log it when published.
- FORMAT: long-form 16:9, 6-10 min, chapters; then cut 1-2 Shorts. Goal is YPP (1,000 subs + 4,000 watch hours).
- LOOK: video 001 cartoon cutaway with REAL camera movement; new drawings; palette deep navy + amber. No 3D, no stick figure.
- Long-form kit: `remotion-starter-16x9/`, `tools/make_thumbnail.py` (1280x720), `templates/youtube_package_longform_template.md`.
- Voice am_liam; owner listens before render; owner renders and uploads.
- Python: Pillow installed into the default `python` on 2026-12-03 (needed for make_cover/make_thumbnail).
- Cloud: GitHub repo azizkutubali/justsciencetv-kit (private). See OFFICE_SETUP.md. Always git pull at start, commit and push at the end.
- Final audio: Remotion raises loudness (-13.3 LUFS). After rendering, swap in audio/final_mix.mp3: ffmpeg -i remotion/out/video.mp4 -i audio/final_mix.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest video_final_1920x1080.mp4 (gives -16.3 LUFS).
