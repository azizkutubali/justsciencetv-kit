# remotion-starter
Plumbing only: caption component (upper third, word-by-word), scene sequencing from scenes_timed.json, and the voiceover audio.
Copy this folder to videos/NNN-name/remotion/, put voiceover.mp3 in public/, replace src/scenes.json with the video's scenes_timed.json, and write NEW scene drawings in Video.tsx (SceneVisual).
Check: npx tsc  |  Preview: npx remotion studio  |  Render: npx remotion render Video out/video.mp4
The scenes.json in here is the elevator example, only so the starter compiles.
