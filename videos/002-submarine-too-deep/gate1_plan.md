# Video 002: Gate 1 plan

Date: 2026-12-02
Folder: videos/002-submarine-too-deep/

## Topic
What happens when a submarine goes deeper than its hull is built for?
- Topic area: **ocean and pressure** (previous video 001 was "buildings and lifts", so it differs)

## Choices (all differ from 001)
| Field | 002 | 001 |
|---|---|---|
| Script structure | naive fix on an extreme case | build it fix-by-fix |
| Visual style | 3D + 2D mix (low-poly hull + depth diagrams) | cartoon cutaway |
| Hook type | obvious fix question | build-up from simple |
| Palette | deep navy + coral orange | sky blue + warm yellow |
| Camera | slow orbit around a 3D hull section, cutting to flat depth-scale diagrams | fixed cutaway |
| Character | none (or one tiny silhouette for scale) | |
| Background | dark navy depth gradient that darkens as depth grows | sky |
| Music mood | tense, low | |

## Draft hook (to be refined in Gate 3)
"If a submarine starts sinking past the depth its hull can take, you just blow the tanks and float back up... right?"

## Planned beats (structure: naive fix on an extreme case)
1. The obvious fix: blow ballast, rise.
2. Why it fails at this scale: pressure grows about 1 atmosphere every 10 m; blowing tanks against that pressure and the time it takes.
3. The real picture: design depth vs test depth vs collapse (crush) depth, and the margin between them.
4. The surprising danger: the hull does not dent slowly; it holds, then buckles all at once (implosion).
5. Ending: the hard part is not getting back up, it is never crossing the line in the first place.

## Our original angle (preliminary, finalise in Gate 2)
A hull past its limit does not dent slowly: it holds, then buckles all at once. So the real safety is the margin engineers leave between test depth and collapse depth, and the obvious fix (blow the tanks and rise) only works before that line.

## Visual plan (trial first)
- 3D part with @remotion/three: rotating ring section of a pressure hull, pressure arrows growing with depth, a buckling ring (simplified, "generic").
- 2D parts: depth scale with markers (test depth, collapse depth), "weight on a fingernail" comparisons.
- Render stills first and show the owner before building the full video.
- Keep a 2D-only fallback in case 3D does not render on the owner's PC.

## Variety check
`python tools/check_variety.py --structure "naive fix on an extreme case" --visual "3D + 2D mix (low-poly hull + depth diagrams)" --hook "obvious fix question" --palette "deep navy + coral orange" --topic-area "ocean and pressure" --sources 3 --angle "..."`
Result (2026-12-02): **VARIETY CHECK PASSED** (compared with 001-elevator-cable-snaps).
Note: "--sources 3" is the target; Gate 2 must actually find 3+ sources (1+ primary).

## Owner decisions
- 2026-12-02: **Mention a real event** (e.g. a known implosion). Gate 2 must source every detail of it from official or primary reports (accident investigation findings), keep a respectful tone, show no real people (silhouettes only, rule D4) and no brand logos, and soften anything still unconfirmed.
- 2026-12-02: Gate 2 approved: topic and angle approved, real event = **USS Thresher only** (Titan left out).
- 2026-12-02: Gate 3 approved: script (14 scenes, 338 words) approved by owner.
- 2026-12-02: Gate 4 approved: owner listened to the full voiceover (105.4 s, am_liam); all words sound right.
- 2026-12-02: Gate 5 draft rendered (video_draft_1080x1920.mp4, 105.9 s, 30 fps). Waiting for owner phone review.
- 2026-12-02: Owner rejected the 3D + 2D mix after the draft ("001 looks easier and simpler to understand"). New visual style: **2D low poly** (flat faceted polygon shapes, one main submarine reused across scenes, fixed camera, few big labels). Variety check re-run: PASSED.
- 2026-12-03: Rule A3 amended (cartoon cutaway = house style). 002 rebuilt as cartoon cutaway with new drawings (navy water, coral, one cutaway submarine). Draft v3 rendered.
- 2026-12-03: Gate 5 draft approved by owner (cartoon cutaway v3). Music bed still to add.
- 2026-12-03: Music added: Jeremy Blake - Heaven and Hell (YouTube Audio Library). Final mix -16.3 LUFS. Gate 5 complete.
- 2026-12-03: Gate 6 done: captions.srt (62 blocks), cover.png (THE FIX FROZE), youtube_package.md; variety check re-run PASSED. Waiting for owner final approval (Gate 7).
- 2026-12-03: Rule D6 added; 0.5 s cover card added at start, SRT shifted +0.5 s, re-rendered (106.5 s, -16.3 LUFS).
- 2026-12-03: Owner gave FINAL APPROVAL; owner is publishing. Log row to add once the URL is shared.
- 2026-12-04: Cover redone in the long-form thumbnail look (Arial Bold, white + amber, black outline, one word per line) on a new cover-art frame; cover card re-rendered.
