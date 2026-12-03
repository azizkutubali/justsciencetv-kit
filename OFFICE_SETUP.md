# Setting up the kit on another computer

## 1. One-time install (if not already there)
- Git for Windows: https://git-scm.com/download/win
- Python 3.12 (tick "Add python.exe to PATH"): https://www.python.org/downloads/
- Node.js LTS (for Remotion): https://nodejs.org
- ffmpeg on PATH (for voice_gen.py): `winget install Gyan.FFmpeg`
- Claude desktop app (Code tab)

## 2. Clone
```powershell
cd D:\
git clone https://github.com/azizkutubali/justsciencetv-kit.git
cd justsciencetv-kit
```
Git asks you to sign in to GitHub the first time.

## 3. Recreate what the repo leaves out
```powershell
python -m pip install pillow kokoro-onnx soundfile numpy pocketsphinx
```
Voice model files (only needed to make voiceovers), into `tools/`:
download `kokoro-v1.0.int8.onnx` (save as `tools/kokoro.onnx`) and `voices-v1.0.bin` (save as `tools/voices.bin`) from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
Remotion packages: run `npm install` inside a video's `remotion/` folder when you work on its visuals.
Audio, videos and music (mp3/mp4) are not in the repo; copy them by hand only if you need them.

## 4. Open in Claude Code
Open the `justsciencetv-kit` folder in the Code tab and say:
"Read CHANNEL_RULES.md, workflow/00_CHECKLIST.md and NEXT_VIDEO_HANDOFF.md, then continue."

## 5. Keep both computers in step
Start of a session: `git pull`. End of a session: `git add -A`, `git commit -m "what changed"`, `git push`.
Or just ask Claude: "pull the latest" / "commit and push".
