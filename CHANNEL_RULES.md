# @justsciencetv — Channel Rules

These rules apply to EVERY video. Claude should read this file at the start of every new video and follow it. If a rule must be broken, say so out loud and get approval first.

## A. Anti-mass-production rules (most important)

YouTube's monetization rules penalise channels whose videos look repetitive or templated with little original input. The template in this kit is for the WORKFLOW (research, script, voice, timing, packaging, checks). It is NOT for the look or the script shape of every video.

For EVERY video:

1. **Vary the topic.** No two videos in a row from the same subject area (e.g. not two transport videos back to back).
2. **Vary the script structure.** Pick a structure from `templates/script_structures.md` that differs from the last 3 videos. "Build it up from nothing, fix by fix" is only ONE option.
3. **House look, new drawings.** The channel's visual style is the 2D cartoon cutaway with real camera movement (push-ins, pans, zooms, follow-the-action) that the owner approved in video 001. It may repeat. What must change every video: build NEW scene drawings for the topic (never reuse a previous video's Stage/scene code with only the labels changed), use a different colour palette from the last 3 videos, and vary the camera moves and overlays. Other styles in `templates/visual_styles.md` stay optional. **3D house look (added 2026-12-09):** the flat-toon Three.js look from `videos/test-3d-capsule/` (style 2 in `templates/visual_styles.md`) is approved as the channel's 3D option; build new models and sets per video, same as the drawings.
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
3. Loudness: -16 LUFS, mono or stereo, same level across all videos. Continuous music bed at low volume under the voice (royalty-free, licence noted in the log). Shorts also get SFX: whoosh on whips, ding on reveals (rule I5).
4. The owner listens to the full voiceover before final render. Claude cannot hear audio, so flagged words must be confirmed by ear.
5. ~~**Call to action (added 2026-12-10):** never say or show "follow" or "follow for more". The closing call to action is "Subscribe to our channel for more videos." This applies to the narration, captions, end cards and on-screen buttons (use SUBSCRIBE, not FOLLOW). It is the only call to action; no "watch the full video" or similar (see H5).~~ **Retired 2026-12-11:** replaced by rule C6.
6. **No call to action (added 2026-12-11):** no call to action of any kind inside the video: no "subscribe", "follow", "like", "comment" or "watch next", in the narration, captions, end cards or on-screen buttons. The video ends on its last line. Owner decision after the Week 1 audit showed viewers leaving during the ending. The pinned comment (E4) is not part of the video and is unaffected.

## D. Visual and caption rules

1. 9:16 vertical, 1080x1920, final render at 30 or 60 fps.
2. Captions: upper third of frame, big and bold, key word emphasised; Shorts show 2–4 words at a time (rule I3; was word-by-word in up-to-7-word pages). Keep clear of the bottom 25% (YouTube controls) and the right 15% (buttons).
3. One idea per scene; a visible change on screen at least every 8 seconds. Shorts: a new shot every 1.5–2.5 s (rule I2).
4. Real people: no photos of real private persons; historical figures are cartoon silhouettes. In the 3D look, all people are stick figures (added 2026-12-09). No logos or trademarks of brands unless clearly needed and allowed.
5. Cover image: **3 words maximum**, very large, text in the top part, subject below. Do not cover the subject.
6. **Cover card (Shorts, added 2026-12-03).** Every Short starts with a 0.5 second cover card (the cover image itself) before the narration, so it can be picked as the Shorts thumbnail. Audio, captions and the SRT start 0.5 s later to match.
7. Section D describes Shorts (9:16). Long-form videos follow section H.

## E. Packaging rules

1. Title: curiosity question or clear promise, under 100 characters, delivered by the video.
   **Shorts (added 2026-12-05):** a Short's title is 40 characters maximum, counting spaces and punctuation (hashtags not counted). Long-form titles keep the 100-character limit.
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

1. Main product: one 16:9 (1920x1080) explainer of 6 to 10 minutes, about 1,000 to 1,600 spoken words, with chapters in the description (first at 0:00, at least 3, each 10 s or longer). Shorts watch hours do not count toward the 4,000-hour requirement. ~~Shorts are cut from the long video and point to it.~~ (Retired 2026-12-09: replaced by rule H5.)
2. Retention over length: no padding; every 30 to 45 seconds a new visual idea, a camera move, or a question answered.
3. A custom thumbnail (1280x720) replaces the 3-word Short cover. Keep it to 3 words or fewer.
4. Everything in sections A to G still applies (own research, sources, voice am_liam, owner approval).
5. **The topic decides the format (added 2026-12-09).** Every video is its own complete story in ONE format:
   - **Long-form (16:9):** real stories and incidents: accidents, rescues, disasters, failures, historical events.
   - **Shorts (9:16):** how things work: one machine, mechanism, material or everyday "why" explained.
   - Never cut Shorts from a long video, and never build a long video out of a Short. No teasers or "watch the full video" calls to action between them.
   - When a topic could go either way, decide at Gate 1 and write the reason in the plan.
- 2026-12-05: Rule E1 extended: Shorts titles 40 characters max. Approved by owner.
- 2026-12-09: Rule I2 changed: a new shot every 1.5–2.5 s (was 0.7–1 s, too fast to follow); reveals may appear inside a shot. Rule A3 extended: the flat-toon Three.js look is the approved 3D house look. Approved by owner.
- 2026-12-09: Rule H5 added: the topic decides the format (real stories and incidents = long-form; how things work = Shorts); each video is standalone. H1's "Shorts are cut from the long video" retired. Approved by owner.
- 2026-12-09: Rule I5 locked: dings only on key reveals (max one per scene, 3 s apart, none on a question), placed by tools/place_sfx.py. Section I is locked as it stands until the next format study. Approved by owner.
- 2026-12-09: Rule D4 extended: people in the 3D look are stick figures. Approved by owner.
- 2026-12-10: Rule C5 added: no "follow for more"; the ending is "Subscribe to our channel for more videos." Requested by owner.
- 2026-12-11: Rule C5 retired and replaced by rule C6: no call to action of any kind in the video. Requested by owner.
- 2026-12-08: Section I added (Shorts format: hook timing, fast cuts, 2–4 word captions, layout zones, US English with SFX). D2, D3 and C3 extended to match. Approved by owner.

## I. Shorts format (added 2026-12-08)

Full detail and examples: `templates/shorts_format.md`. Learned from a format study; we use its timing and structure, never its look, words or story (A4).

1. **Hook.** The first 2 s of narration show and say the hook. By 9 s the danger is added and the question the video answers is asked ("So how did they...?").
2. **Cuts.** A new shot every 1.5–2.5 s on average (never under 1 s or over 3 s), each starting on the spoken noun it shows, with the camera moving inside the shot. Reveals (labels, lines, gauges) appear inside a shot without a cut. Whip-pans with motion blur join shots on fast beats. (Changed 2026-12-09: was 0.7–1 s, too fast to follow.)
3. **Captions.** 2–4 words at a time, upper third.
4. **Layout.** Top 0–20%: captions and details in our style. Middle 20–75%: full-bleed picture. Bottom 25%: picture only; nothing in the Shorts UI area.
5. **Sound.** US English only (am_liam), written for a fast, dramatic read. Music bed plus SFX: a whoosh on every whip, a ding only on key reveals (at most one per scene, 3 s apart, never on a question). Locked 2026-12-09.
6. **Check.** `python tools/place_sfx.py videos/NNN/audio/scenes_timed.json` places the whooshes and dings automatically; then `python tools/check_format.py videos/NNN/audio/scenes_timed.json` must pass before the Gate 5 render.

## J. Script writing: openings, endings, packaging and tracking (added 2026-12-11)

Source: the Week 1 Studio audit (run in Antigravity) checked against the vidIQ audit. It is merged ON TOP of sections A to I: nothing in A to I is changed or retired here, and section I stays locked. The evidence is small (11 videos, 7 days), so J1 to J5 are working rules to be re-checked after the next batch. The script-writing style and format study from the Instagram videos and the inspiration channels will be merged into this section later: style and structure only, never their wording, story or visuals (A4).

1. **Openings.** No warm-up before the real subject. Do not open with "Everyone thinks...", "Picture the myth...", "Most people picture..." or "To see why, start with...". Open on the concrete paradox or number (fits I1). The real mechanism, force or test appears by about 0:08 to 0:10. Evidence: on Submarine and Black Boxes every top drop-off in the opening fell in the first 11 s, on lines like these.
2. **Endings (Shorts).** End on the last mechanical punchline. No moral or philosophical wrap-up ("So next time you hear about...", "So the scariest part of..."). No call to action follows it (rule C6): the video ends on that punchline. Evidence: relative retention fell from 79% to 11% (Black Boxes) and from 57% to 15% (Submarine) during the wrap-up.
3. **Analogies stay inline.** An everyday analogy is fine while explaining the real mechanism, never as a 15 to 25 s opening warm-up (Train Brakes spent 0:00 to 0:26 on a bicycle pump).
4. **Packaging.** Thumbnail text must not repeat words from the title (it already has 3 words max, D5 and H3). Put the subject in the first words of a Short title so it survives a mobile cut.
5. **Tools advise, they do not gate.** `title.py`, `hookscore.py` and `retention.py` (installed in `~/.claude/skills`, folders yt-package, yt-script, yt-retention; run with `python`) may be used to catch problems. Their scores are never a pass or fail rule: in Week 1 the `title.py` score did not track views (the top Short scored 44/100), and `hookscore.py` says in its own notes that it cannot separate a creator's hits from misses. Its retention "hook leak" figure is also inflated for Shorts, whose curves start above 100% from replays; use the cliff times, not the leak percentage.
6. **Measuring (extends F3).** At 48 hours and at 7 days, log views, "stayed to watch" %, average % viewed, and the time and spoken line of the biggest retention drop. Week 1 reference: stayed to watch 62.2%. Change ONE variable per batch (length, or hook style, or title framing) so we can tell what worked.
7. **Open decisions (not changed, owner to decide).** Where the Antigravity rules (`E:\Just Science TV\RULES.md`) differ from A to I:
   - Short length: they cap Shorts at 45 to 55 s; here there is no cap. Week 1 data does not show length driving views (173 s got 1,522; 78 s got 1,070; 88 s got 140), and no Short under 78 s exists yet, so test it before making it a rule.
   - ~~Call to action: they ban it; C5 requires "Subscribe to our channel for more videos."~~ Decided 2026-12-11: no call to action at all (C6).
   - Short titles: they want 45 characters and no hashtags in the title; E1 says 40 characters with hashtags not counted.
   - Audio: they use -14 LUFS and a ducked music bed; C3 says -16 LUFS and a low music bed. (Owner has also said no music, SFX only.)
   - Focus: they say hold off on long-form; section H says long-form first for the YPP goal.
   - Same-slot uploads: they say never publish two videos in the same hour; Week 1 had three uploads at one minute. No evidence yet that it hurts.
   - Title length vs inspiration videos (2026-12-12): several of their multi-million-view titles run 45 to 60 characters; E1 (40) stays until the owner changes it.
8. **Retention framework (added 2026-12-12).** Every script follows `templates/script_framework.md` (hook moves, domino links, ending, titles, pre-voice check). It is the engine inside whichever structure is chosen; structures still rotate (A2). Learned from the owner's inspiration videos as structure only (A4). Adopted at the owner's request.
9. **Topic and keyword research before any script (added 2026-12-12).** For each new video, compare 3 candidate topics with vidIQ and show the owner one table before Gate 1 approval:
   - Demand: monthly search volume and competition for the main phrase, plus related and question phrases.
   - Virality: recent outlier videos on the topic (Shorts for a Short), especially from small channels, with their views and outlier score.
   - Title: 5 to 10 titles within E1; score the best 2 or 3 (advisory only, J5). Put the main keyword in the title, the first description line and the tags, only where it reads naturally and is true (B3).
   - Verdict: which topic and why, and what the numbers cannot tell us. Research improves the odds; it cannot guarantee views.
   The owner picks the topic. The figures used go in the research notes.
