# Visual styles (menu)

Pick ONE per video (or a deliberate mix). It must differ from the last 3 videos in `log/video_log.csv`. Build new scene drawings for every video; never reuse a previous Stage with new labels.

Each style says what it is good for and how to make it with Remotion (React) in this kit.

| # | Style | Good for | How |
|---|-------|----------|-----|
| 1 | Cartoon cutaway (ink outlines, flat colours) | Machines, buildings, plumbing, mechanisms inside a box | SVG in React; one object gains parts each step. Used in 001 elevator. |
| 2 | 3D house look: flat-toon Three.js (approved 2026-12-09) | Vehicles, spacecraft, machines, big structures, camera moves | Three.js via `@remotion/three`, see `videos/test-3d-capsule/remotion/src/Space.tsx`: `meshToonMaterial`, ink background, our palette, stars; one moving camera per shot (from/to, ease in-out), shots tied to trigger words; people as thick stick figures (round head, two dot eyes, paper-coloured limbs; `StickFigure` in `Space.tsx`), which is the house choice for people in 3D (D4). Install `@remotion/three three @react-three/fiber` in the video's Remotion project. |
| 3 | Whiteboard / hand-drawn | Physics ideas, chemistry, anything abstract | SVG path draw-on animation, marker-style font |
| 4 | Blueprint | Engineering, bridges, aircraft | White lines on blue grid, dimension lines, labels |
| 5 | Isometric diorama | Cities, factories, supply chains | Isometric SVG grid, moving pieces |
| 6 | Data/diagram motion graphics | Scale comparisons, numbers, timelines | Animated bars, rulers, counters |
| 7 | Paper cut-out / collage | History, stories, people (silhouettes) | Layered flat shapes with parallax |
| 8 | Macro / microscopic | Cells, materials, electronics | Zoom-ins with layered circles and gradients |

## Variation levers (change at least two of these between videos)
- Style (table above)
- Palette (warm / cool / dark mode / pastel / high contrast)
- Camera language (fixed cutaway / zooming / orbiting / split screen)
- Character (none / one tiny figure / group / silhouettes)
- Caption look (position of emphasis colour, one word at a time vs. phrases) — keep upper-third placement and size rule
- Background (sky / blueprint grid / dark gradient / paper texture)
- Music mood (light / tense / playful)

## Always required
- 9:16, captions upper third, bottom 25% clear.
- One visible change at least every 8 seconds.
- Labels for named terms appear exactly when spoken.
