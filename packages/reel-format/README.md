# Reel format (@jstv/reel-format)

A fast-cut vertical explainer reel: shots, phrase captions, measurement lines, highlight rings and warning crosses, a counter, a top tag, a payoff title and an end card. It is rendered locally as HTML/CSS in the Just Science palette (paper #F3F1EA, ink #161616, yellow #FFE14D, mint #00A98F, blue #0078BF). The format is cloned from `references/clone-37I4/FORMAT_SHEET.md`.

All content and timing come from Source. The runnable example is [reel-template.svml](../../reel-template.svml).

| Element | Inputs | Lasts until |
|---|---|---|
| `Shot` | `look` = statement, diagram, split or host; `tone` = paper, ink, blue, mint or yellow; `heading`, `sub`, `left`, `right`, `slot` | the next Shot |
| `Caption` | `text` (2–4 words) | the next Caption; one with no text clears it |
| `Tag` | `text`, `badge` | the next Tag; one with no text clears it |
| `Count` | `value`, `of` (up to 20), `label` | the next Count |
| `Measure` | `label`, `x`, `from`, `to` (% of canvas) | the next Shot |
| `Mark` | `x`, `y` (%), `size` (px), `label`, `style` = focus or danger | the next Shot |
| `Title` | `text` | the next Title, or the End |
| `End` | `text`, `handle` | the end of the reel |

Every element takes `at={timeline.instant}`.

**HOST:** a `look="host"` Shot leaves its dashed window transparent (left/right 50 px, top 330 px, 1040 px tall), and the component's own background is transparent too. The template fills the window with a `visual:Clip` on a `film:Track` placed before the reel, using a matching `spatial:Frame` and a `time:Window` from the host Instant to the next Shot. The slow zoom is turned off on host shots so the window stays lined up with the clip.

To rebuild after editing `src/`, run `npm run build`.
