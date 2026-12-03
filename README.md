# @justsciencetv Production Kit

Put this folder's contents in your project folder (E:\Claude Just Science TV). Everything for the channel lives there.

## What is in the kit

```
CHANNEL_RULES.md            Rules for every video (start here; Claude reads it first)
README.md                   This file
workflow/00_CHECKLIST.md    Step-by-step per-video workflow with approval gates
templates/
  script_structures.md      7 script structures to rotate through
  visual_styles.md          8 visual styles + variation levers
  research_notes_template.md  Sources, claims table, our original angle
  scenes_template.json      Scene plan format
  youtube_package_template.md Title, description, tags, comment, upload checklist
tools/
  voice_gen.py              Voice (am_liam) + exact timings + pronunciation report
  pronunciation.json        Pronunciation fixes that apply to every video
  check_variety.py          Blocks videos that are too similar to the last 3
  make_srt.py               Captions file
  make_cover.py             3-word cover
log/video_log.csv           One row per published video
remotion-starter/           Plumbing only: captions, scene sequencing, audio (no drawings)
videos/001-elevator-cable-snaps/   Finished example: all files for the first video
```

## Why the template does not make every video look the same

The template standardises the process, checks and packaging. It deliberately does not standardise the script shape or the drawings. YouTube penalises channels whose videos look repetitive or templated with little original input, so each video must have its own topic, structure, visuals and our own research (see CHANNEL_RULES.md, section A). `tools/check_variety.py` enforces it.

## One-time setup on your computer

1. Install Python 3.10+, Node.js 20+, and ffmpeg.
2. `pip install kokoro-onnx soundfile numpy pocketsphinx pillow`
3. Download the voice model files into `tools/`:
   - `kokoro.onnx`  from kokoro-v1.0.int8.onnx
   - `voices.bin`   from voices-v1.0.bin
   (https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0)
4. For video rendering, in a video's remotion folder: `npm install`, then `npx remotion render <CompositionId> out/video.mp4`.

## Starting a new video with Claude

Tell Claude: "New video: [topic]. Read CHANNEL_RULES.md and workflow/00_CHECKLIST.md, then start at Gate 1." Claude will propose a structure and visual style that pass the variety check, then wait for your approval at each gate.
