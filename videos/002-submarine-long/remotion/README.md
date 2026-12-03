# remotion-starter-16x9 (long-form)
Same plumbing as remotion-starter, but 1920x1080 (16:9) with captions in the lower part (64 px, up to 9 words per line), above YouTube's progress bar.
Copy this folder to videos/NNN-name/remotion/, put voiceover.mp3 in public/, replace src/scenes.json with the video's scenes_timed.json, and write NEW scene drawings in Video.tsx (SceneVisual), with camera moves (push-in, pan, follow).
Install: npm install  |  Check: npx tsc  |  Preview: npx remotion studio  |  Render: npx remotion render Video out/video.mp4
The scenes.json in here is the elevator example, only so the starter compiles.
