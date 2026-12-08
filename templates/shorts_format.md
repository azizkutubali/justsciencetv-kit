# Shorts format (rule I)

These rules were learned from the format study of a fast-cut rescue Short (`references/clone-37I4/FORMAT_SHEET.md`). We use the **timing and structure**, not its look, words or story. The house look (A3), our own research (A4) and the variety check (A5) still apply. This page applies to Shorts (9:16); long-form follows section H.

Times below are from the start of the narration. The 0.5 s cover card (D6) comes before it.

## 1. Hook: the first 2 seconds, then the question by 9 seconds
- **0–2 s:** the first picture *and* the first spoken words carry the hook: a striking number, an image of the danger, or the thing that went wrong. No intro, no "Have you ever wondered".
- **By 4–9 s:** add the danger or stakes, then ask the question the rest of the video answers, e.g. "So how did they save them?" or "So why didn't it sink?". The question is spoken and captioned, and it ends with "?".
- The hook type still varies per video (log column `hook_type`). This rule fixes only *when* things happen, not what the hook is.

## 2. Cuts: a new shot every 1.5–2.5 s, on the spoken noun (changed 2026-12-09)
- Plan one **shot** for every phrase or idea, lasting 1.5–2.5 s on average: never under 1 s, never over 3 s. The viewer must have time to understand each picture. (The reference cut every 0.7–1 s; in our test that was too fast to follow.)
- The camera keeps moving inside a shot (push, orbit, drift), so the screen is never static.
- **Reveals do not need a cut.** A label, measurement line, highlight, gauge or counter can appear inside the current shot on its word: mark it `"cut": false`.
- Each shot starts on a **trigger word** and shows that thing as it is said (say "cable", see the cable).
- A shot does not need a new drawing: a new angle or framing on the same scene counts as a new shot. Build new drawings per video (A3); vary within them by framing.
- Joins: plain **cut** by default. On fast beats (action, a change of place, a reveal) use a **whip**: a 4–6 frame motion-blur smear in the direction of travel.

## 3. Captions: 2–4 words at a time
- One short spoken phrase per caption page: at most 4 words, never 1 alone if it can join a neighbour. Keep the upper-third position and size, and the key-word emphasis (D2).
- The starter `Captions.tsx` groups this way already.

## 4. Layout zones
| Zone | What lives there |
|---|---|
| Top 0–20% | details in our existing style: captions (upper third), place/date tag, counters, small labels |
| Middle 20–75% | the picture: full-bleed scene drawing; overlays sit on the subject |
| Bottom 75–100% | picture only. No text, labels or UI. This is the Shorts UI area (and keep the right 15% clear, D2). |

## 5. Sound: US English, fast and dramatic, with SFX
- Narration in US English only: voice **am_liam** (C1). Write for a fast, dramatic read: short phrases, strong verbs, numbers up front. Pronunciation rules (C2) still apply.
- Music bed under the voice as before (C3).
- SFX on picture changes: a **whoosh** on every whip and a **ding** only on the key reveals: a number or the answer, not every label. Keep SFX below the voice.
- **Timing is automatic.** Mark shots `"join": "whip"` or `"reveal": true`; `python tools/place_sfx.py videos/NNN/audio/scenes_timed.json` then places every sound so its loudest moment lands on the word. It uses the big cinematic whoosh when a whip opens a scene or follows a shot of 1 s or more, and the short whoosh between fast cuts. Dings are kept rare (changed 2026-12-09, they were too frequent): at most one per scene, at least 3 s apart, never on a question word, and a reveal marked `"ding": false` stays silent. It drops a ding that would land within 0.3 s of a whoosh, and fades a sound out when the next of its kind starts. It prints every cue and anything it skipped.
- SFX files must be royalty-free with the licence noted in the log, like music. They live in `remotion-starter/public/sfx/` (`whoosh.mp3` for big whips, `whoosh-simple.mp3` for quick whips, `ding.mp3` for reveals; sources in `SOURCES.md` there), so every new video's Remotion project copied from the starter has them. In `sfx`, use the file name without `.mp3` as `sound`.

## How it is written down
In `scenes.json`, each scene lists its `shots` and `sfx` against trigger words:

```json
"shots": [
  { "on": "cable", "picture": "close-up of the snapped cable", "join": "cut" },
  { "on": "valley", "picture": "whip down to the car over the valley", "join": "whip" },
  { "on": "1,300", "picture": "height line counts up to 1,300 FT", "cut": false, "reveal": true }
],
"sfx": []   // optional extra sounds: { "on": "word", "sound": "ding" }
```

After the voiceover, run `python tools/place_sfx.py videos/NNN/audio/scenes_timed.json`, then `python tools/check_format.py videos/NNN/audio/scenes_timed.json`.
