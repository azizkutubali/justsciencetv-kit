# @justsciencetv — Channel Rules

These rules apply to EVERY video. Claude should read this file at the start of every new video and follow it. If a rule must be broken, say so out loud and get approval first.

## A. Anti-mass-production rules (most important)

YouTube's monetization rules penalise channels whose videos look repetitive or templated with little original input. The template in this kit is for the WORKFLOW (research, script, voice, timing, packaging, checks). It is NOT for the look or the script shape of every video.

For EVERY video:

1. **Vary the topic.** No two videos in a row from the same subject area (e.g. not two transport videos back to back).
2. **Vary the script structure.** Pick a structure from `templates/script_structures.md` that differs from the last 3 videos. "Build it up from nothing, fix by fix" is only ONE option.
3. **House look, new drawings.** The channel's visual style is the 2D cartoon cutaway with real camera movement (push-ins, pans, zooms, follow-the-action) that the owner approved in video 001. It may repeat. What must change every video: build NEW scene drawings for the topic (never reuse a previous video's Stage/scene code with only the labels changed), use a different colour palette from the last 3 videos, and vary the camera moves and overlays. Other styles in `templates/visual_styles.md` stay optional. Do not use 3D unless the owner asks.
4. **Keep adding our own research and writing.**
   - At least 3 independent sources, at least 1 primary or technical source (standard, manufacturer, paper, museum or engineering page).
   - Write our own analogies, examples and numbers-turned-into-pictures. Do not paraphrase a competitor's script, and never copy another channel's wording, structure line-by-line or visuals. The reference Shorts were for learning what works, not for copying.
   - Fill in "Our original angle" in the research notes: one thing this video says that the top search results do not.
5. **Run the variety check** (`python tools/check_variety.py`) before production and again before publishing. It fails if the video is too similar to the last 3.
6. **Do not batch-produce.** Finish, review and publish one video before starting the next.

## B. Accuracy rules

1. Every number and claim has a source in the research notes. Anything unverified is either verified, softened ("about", "widely credited"), or cut.
2. Say "generic" in the notes whenever the animation shows a simplified mechanism; the script must not claim details the animation invents.
3. No fake or exaggerated claims for clicks. The title must be delivered by the video.
4. Names, places, years and units must be spoken and shown correctly (see Pronunciation).

## C. Voice and audio

1. Voice for all videos: **am_liam** (Kokoro TTS, speed 1.0). Do not switch voices unless the owner asks.
2. Pronunciation check is mandatory:
   - Years are spoken as years ("eighteen fifty-two"), not as quantities.
   - Look out for heteronyms (wind, read, lead, live, close, tear, bass).
   - Avoid very short stand-alone sentences (3 words or fewer) in the narration; tools merge them with the next sentence.
   - Add every fix to `tools/pronunciation.json` so it stays fixed.
3. Loudness: -16 LUFS, mono or stereo, same level across all videos. Continuous music bed at low volume under the voice (royalty-free, licence noted in the log).
4. The owner listens to the full voiceover before final render. Claude cannot hear audio, so flagged words must be confirmed by ear.

## D. Visual and caption rules

1. 9:16 vertical, 1080x1920, final render at 30 or 60 fps.
2. Captions: upper third of frame, word-by-word, big and bold, key word emphasised. Keep clear of the bottom 25% (YouTube controls) and the right 15% (buttons).
3. One idea per scene; a visible change on screen at least every 8 seconds.
4. Real people: no photos of real private persons; historical figures are cartoon silhouettes. No logos or trademarks of brands unless clearly needed and allowed.
5. Cover image: **3 words maximum**, very large, text in the top part, subject below. Do not cover the subject.
6. **Cover card (Shorts, added 2026-12-03).** Every Short starts with a 0.5 second cover card (the cover image itself) before the narration, so it can be picked as the Shorts thumbnail. Audio, captions and the SRT start 0.5 s later to match.
7. Section D describes Shorts (9:16). Long-form videos follow section H.

## E. Packaging rules

1. Title: curiosity question or clear promise, under 100 characters, delivered by the video.
2. Description: first line is the hook; 3 hashtags at the end; no keyword stuffing.
3. Upload checklist: audience, category, subtitles (SRT), playlist, altered/synthetic-content question (answer honestly; narration is synthetic voice).
4. Pinned comment with a question.

## F. Publishing and review

1. Never publish without the owner's final approval.
2. After publishing, log the video in `log/video_log.csv` (structure, visual style, hook, palette, sources count, original angle).
3. After 7 days, note performance (views, retention, likes) in the log so we learn what works without copying ourselves.

## G. Changing the rules

Add new rules at the bottom with a date. Do not delete a rule; mark it "retired" with the reason.

- 2026-12-03: Rule A3 changed: the 001 cartoon cutaway with camera movement is the house look; new drawings, new palette and varied camera moves every video. Approved by owner.
- 2026-12-03: Rule D6 added (0.5 s cover card at the start of every Short). Approved by owner. (Restored after the kit zip update dropped it.)
- 2026-12-03: Section H added (long-form first). Approved by owner.

## H. Long-form first (owner goal: YouTube Partner Program and full-time income)

1. Main product: one 16:9 (1920x1080) explainer of 6 to 10 minutes, about 1,000 to 1,600 spoken words, with chapters in the description (first at 0:00, at least 3, each 10 s or longer). Shorts watch hours do not count toward the 4,000-hour requirement; Shorts are cut from the long video and point to it.
2. Retention over length: no padding; every 30 to 45 seconds a new visual idea, a camera move, or a question answered.
3. A custom thumbnail (1280x720) replaces the 3-word Short cover. Keep it to 3 words or fewer.
4. Everything in sections A to G still applies (own research, sources, voice am_liam, owner approval).
