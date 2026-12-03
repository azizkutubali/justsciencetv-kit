# Video 002 (long-form): Gate 1 plan

Date: 2026-12-03
Folder: videos/002-submarine-long/
Related: videos/002-submarine-too-deep/ is the finished Short (approved, not yet published). It reuses the same research and becomes the Short cut that points to this video.

## Topic
What happens when a submarine goes deeper than its hull is built for, and why can't it just float back up?
- Topic area: **ocean and pressure** (previous logged video 001: buildings and lifts)

## Format (rule H)
- 16:9, 1920x1080, 6 to 10 minutes, about 1,000 to 1,600 spoken words, chapters.
- Remotion from `remotion-starter-16x9/`; thumbnail 1280x720 via `tools/make_thumbnail.py`; package from `templates/youtube_package_longform_template.md`.

## Choices
| Field | 002 long-form | 001 |
|---|---|---|
| Script structure | naive fix on an extreme case (with a Thresher failure autopsy as the middle act) | build it fix-by-fix |
| Visual style | cartoon cutaway, house look (rule A3), NEW drawings | cartoon cutaway |
| Hook type | obvious fix question | build-up from simple |
| Palette | deep navy + amber | sky blue + warm yellow |
| Camera | push-in on the hull, slow pan down a depth column, follow the sub as it sinks, zoom into the air line and strainer | mostly fixed cutaway |
| Character | none (crew only as tiny silhouettes if needed) | small passenger |
| Background | navy water that darkens with depth | sky / shaft |
| Music mood | tense, low | |

## Draft chapters (to refine in Gate 3)
1. 0:00 Hook: "If a submarine sinks too deep, just blow the tanks and float back up... right?"
2. How a submarine floats and sinks (ballast tanks, compressed air)
3. The weight of the ocean (1 atm every 10 m; numbers as pictures: three cars on a postcard)
4. Test depth vs collapse depth, and why a hull fails all at once
5. USS Thresher, 1963: the obvious fix was tried (flooding, emergency blow, ice in the strainers)
6. What changed: SUBSAFE, blow systems that must work at every depth
7. Ending: the hard part is not getting back up; it is never crossing the line, and testing the rescue plan before you need it

## Our original angle
The obvious fix (blow the tanks) can itself fail: on Thresher, investigators believe ice choked the emergency blow. A hull past its limit fails all at once, so the real safety is the margin before collapse depth and a rescue system tested under real conditions.

## Research
Gate 2 can reuse `../002-submarine-too-deep/research_notes.md` (9 sources, several primary, approved 2026-12-02). Long-form needs more depth, so Gate 2 adds sources for: how ballast tanks and the high-pressure air system work, hull buckling (engineering source), and SUBSAFE details. Keep owner decisions: Thresher only, no Titan; no Thresher depth figure unless officially sourced.

## Variety check
`python tools/check_variety.py --structure "naive fix on an extreme case" --visual "cartoon cutaway" --hook "obvious fix question" --palette "deep navy + amber" --topic-area "ocean and pressure" --sources 3 --angle "..."`
Result (2026-12-03): **VARIETY CHECK PASSED** (compared with 001-elevator-cable-snaps).

## Owner decisions
- 2026-12-03: Long-form first (rule H). 001 look with camera movement; no 3D; no stick figure.
- 2026-12-03: Gate 1 approved; Gate 2 (research) approved; Gate 3 (script, 34 scenes, 1,131 words) approved.
- 2026-12-03: Gate 4 approved (owner listened). Gate 5 draft approved by owner; music added (Heaven and Hell, -16.3 LUFS).
- 2026-12-03: Voiceover generated (5:36). Owner decision: keep 5:36, below the 6 min target in rule H, because retention matters more than length.
- 2026-12-03: Gate 6 done: captions.srt (205 blocks), thumbnails a/b, youtube_package.md with chapters; variety check re-run PASSED.
- 2026-12-03: Thumbnail chosen: "THE FIX FROZE" (thumbnail.png).
- Waiting: owner final approval and publishing (Gate 7). Publish the 002 Short afterwards, linked to this video.
