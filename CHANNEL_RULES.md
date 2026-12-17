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

1. Voice for all videos: **am_liam** (Kokoro TTS, speed 1.0). Do not switch voices unless the owner asks. (Added 2026-12-16, owner request: an installed skill may use its own LOCAL voice if needed, or match am_liam, or use the owner's own recording. Online or cloud voice services are never allowed.)
2. Pronunciation check is mandatory:
   - Years are spoken as years ("eighteen fifty-two"), not as quantities.
   - Look out for heteronyms (wind, read, lead, live, close, tear, bass).
   - Avoid very short stand-alone sentences (3 words or fewer) in the narration; tools merge them with the next sentence.
   - Add every fix to `tools/pronunciation.json` so it stays fixed.
3. Loudness: -16 LUFS, mono or stereo, same level across all videos. True peak of the final video under -1 dBFS (added 2026-12-17): YouTube re-encodes the audio, and peaks closer to 0 can crackle afterwards. Run `py -3.12 tools/hear_audio.py master video.mp4` on the rendered file to fix both in one step. Continuous music bed at low volume under the voice (royalty-free, licence noted in the log). SFX in every format: a whoosh on every scene change and prop sounds for what the picture shows; no dings (rule J11).
4. The owner listens to the full voiceover before final render. Claude cannot hear audio, so flagged words must be confirmed by ear.
5. ~~**Call to action (added 2026-12-10):** never say or show "follow" or "follow for more". The closing call to action is "Subscribe to our channel for more videos." This applies to the narration, captions, end cards and on-screen buttons (use SUBSCRIBE, not FOLLOW). It is the only call to action; no "watch the full video" or similar (see H5).~~ **Retired 2026-12-11:** replaced by rule C6.
6. **No call to action (added 2026-12-11):** no call to action of any kind inside the video: no "subscribe", "follow", "like", "comment" or "watch next", in the narration, captions, end cards or on-screen buttons. The video ends on its last line. Owner decision after the Week 1 audit showed viewers leaving during the ending. The pinned comment (E4) is not part of the video and is unaffected.

## D. Visual and caption rules

1. 9:16 vertical, 1080x1920, final render at 30 or 60 fps.
2. Captions: upper third of frame, big and bold, key word emphasised; Shorts show 2–4 words at a time (rule I3; was word-by-word in up-to-7-word pages). Keep clear of the bottom 25% (YouTube controls) and the right 15% (buttons).
3. One idea per scene; a visible change on screen at least every 8 seconds. Shorts: shots of 1–6 s with something moving every 1–2 s (rule I2).
4. Real people: no photos of real private persons; historical figures are cartoon silhouettes. In the 3D look, all people are stick figures (added 2026-12-09). No logos or trademarks of brands unless clearly needed and allowed.
5. Cover image: ~~**3 words maximum**, very large, text in the top part, subject below.~~ (Changed 2026-12-17, owner request, from the gravel-ramp reference Short.) Either the classic 3-word title in the top part, or **two bands**: a problem label at the top (3 words max, dark text on a coloured box, e.g. "NO BRAKES?") and the answer lower down (4 words max, big white text with a thick outline, key words in yellow, e.g. "THIS GRAVEL / STOPS IT"). The words come from the hook, not the title (J4). Do not cover the subject. `tools/make_cover.py --answer` makes the two-band look.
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
3. A custom thumbnail (1280x720) replaces the 3-word Short cover. Keep it to 3 words or fewer. (Confirmed 2026-12-17 by the owner: the two-band hook cover of D5 is for Shorts only; long-form thumbnails stay at 3 words.)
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
- 2026-12-16: Rule C1 extended: skills may use their own local voice if needed or match am_liam; no cloud voice services, ever. Requested by owner.
- 2026-12-16: When the cinematic-film skill is used, its own rules take precedence over these channel rules. Kept: ask before any install or download, and no cloud voices. Requested by owner.
- 2026-12-15: Rule J11 added (sound design, all formats): whoosh on every scene or frame change, dings removed, prop and tool sounds added. I5 and C3 changed to match; tools/place_sfx.py and tools/check_format.py updated. Requested by owner.
- 2026-12-15: Rule J9 rewritten and the vidIQ steps retired: research now uses yt-dlp and the yt skills, with an owner check on YouTube. Requested by owner.
- 2026-12-17: From the gravel-ramp reference Short (owner request): I2 shots may last up to 6 s when constant object motion fills them; D5 allows a two-band hook cover (problem label + answer); J4 thumbnail words come from the hook; J2 allows a one-line practical ending as well as the punchline. Captions stay in the safe zone (D2, I4 unchanged). Final mix true peak kept under -1 dBFS (C3). tools/check_format.py and tools/make_cover.py updated.
- 2026-12-08: Section I added (Shorts format: hook timing, fast cuts, 2–4 word captions, layout zones, US English with SFX). D2, D3 and C3 extended to match. Approved by owner.

## I. Shorts format (added 2026-12-08)

Full detail and examples: `templates/shorts_format.md`. Learned from a format study; we use its timing and structure, never its look, words or story (A4).

1. **Hook.** The first 2 s of narration show and say the hook. By 9 s the danger is added and the question the video answers is asked ("So how did they...?").
2. **Cuts.** ~~A new shot every 1.5–2.5 s on average (never under 1 s or over 3 s)~~ (Changed 2026-12-17, owner request.) A shot lasts 1–6 s. **What sets the pace is motion, not cuts:** something on screen must visibly change every 1–2 s. A shot longer than 3 s must have constant object motion inside it (a needle climbing, a part heating, a ramp growing, a truck sinking, labels appearing), written in its `motion` field; a slow camera drift alone is not enough. Each shot starts on the spoken noun it shows. Reveals (labels, lines, gauges) appear inside a shot without a cut. Whip-pans with motion blur join shots on fast beats. (Changed 2026-12-09: was 0.7–1 s, too fast to follow. Changed 2026-12-17: the gravel-ramp reference Short holds 5–6 s shots with constant motion inside and does not feel slow.)
3. **Captions.** 2–4 words at a time, upper third.
4. **Layout.** Top 0–20%: captions and details in our style. Middle 20–75%: full-bleed picture. Bottom 25%: picture only; nothing in the Shorts UI area.
5. **Sound.** US English only (am_liam), written for a fast, dramatic read. ~~Music bed plus SFX: a whoosh on every whip, a ding only on key reveals (at most one per scene, 3 s apart, never on a question). Locked 2026-12-09.~~ (Changed 2026-12-15, owner request: a whoosh on every scene or frame change, no dings, plus prop and tool sounds; see J11. The dings were heard landing off their timing.)
6. **Check.** `python tools/place_sfx.py videos/NNN/audio/scenes_timed.json` places the whooshes automatically (and any prop sounds listed in `sfx`); then `python tools/check_format.py videos/NNN/audio/scenes_timed.json` must pass before the Gate 5 render.

## J. Script writing: openings, endings, packaging and tracking (added 2026-12-11)

Source: the Week 1 Studio audit (run in Antigravity) checked against the vidIQ audit. It is merged ON TOP of sections A to I: nothing in A to I is changed or retired here, and section I stays locked. The evidence is small (11 videos, 7 days), so J1 to J5 are working rules to be re-checked after the next batch. The script-writing style and format study from the Instagram videos and the inspiration channels will be merged into this section later: style and structure only, never their wording, story or visuals (A4).

1. **Openings.** No warm-up before the real subject. Do not open with "Everyone thinks...", "Picture the myth...", "Most people picture..." or "To see why, start with...". Open on the concrete paradox or number (fits I1). The real mechanism, force or test appears by about 0:08 to 0:10. Evidence: on Submarine and Black Boxes every top drop-off in the opening fell in the first 11 s, on lines like these.
2. **Endings (Shorts).** End on the last mechanical punchline, **or** (added 2026-12-17, owner request) on one practical line of about 5 s that tells the viewer where they will meet this in real life ("So if you ever see a gravel lane on a mountain road, it is a last chance for runaway trucks."). Both styles are allowed. No moral or philosophical wrap-up ("So next time you hear about...", "So the scariest part of..."). No call to action follows it (rule C6): the video ends on that punchline. Evidence: relative retention fell from 79% to 11% (Black Boxes) and from 57% to 15% (Submarine) during the wrap-up.
3. **Analogies stay inline.** An everyday analogy is fine while explaining the real mechanism, never as a 15 to 25 s opening warm-up (Train Brakes spent 0:00 to 0:26 on a bicycle pump).
4. **Packaging.** Thumbnail text must not repeat words from the title (D5 and H3). (Extended 2026-12-17, owner request.) Take the thumbnail words from the **hook** (the problem and its answer); use title words only rarely. Put the subject in the first words of a Short title so it survives a mobile cut.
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
9. **Topic and keyword research before any script (rewritten 2026-12-15, owner request: vidIQ is no longer used with Claude).** For each new video, compare 3 candidate topics and show the owner one table before Gate 1 approval. Tools: `yt-dlp` on public YouTube pages and the yt skills in `~/.claude/skills` (read public pages only; never a logged-in session, per the skills' own rule):
   - **Demand (proxy).** `yt-dlp --flat-playlist -J "ytsearch20:<phrase>"` for the main phrase and one or two question phrases: views, age, length and channel of the top results. No monthly search-volume or competition figures exist any more; say so in the table instead of guessing them.
   - **Virality.** `yt-viral`: collect at least 4 recent videos per channel (`yt-dlp --flat-playlist -J <channel URL>`) for the small channels that appear in those results, then rank by multiple over each channel's own median. Report the top five with their multiples. The "formula" it names is a judgement about the title, not a reason the video worked.
   - **Title.** 5 to 10 titles within E1; run the best 2 or 3 through `yt-package` (advisory only, J5). Put the main keyword in the title, the first description line and the tags, only where it reads naturally and is true (B3). `yt-seo` writes the description and tags and asks for the three search queries the video should win.
   - **Owner check (added 2026-12-15).** The owner looks at the top two topics on YouTube by hand before picking. A topic that looked strong in the data was dropped this way (Hyatt Regency, Boston molasses, Citicorp: all ruled out 2026-12-15).
   - **Verdict.** Which topic and why, and what the numbers cannot tell us. Research improves the odds; it cannot guarantee views.
   - Channel rules win over a skill's default advice: for example `yt-plan` suggests cutting Shorts from the anchor video, which H5 forbids.
   The owner picks the topic. The figures used go in the research notes.

Previous wording, retired 2026-12-15 (it relied on the vidIQ connector, now removed):
~~9. **Topic and keyword research before any script (added 2026-12-12).** For each new video, compare 3 candidate topics with vidIQ and show the owner one table before Gate 1 approval:~~
~~- Demand: monthly search volume and competition for the main phrase, plus related and question phrases.~~
~~- Virality: recent outlier videos on the topic (Shorts for a Short), especially from small channels, with their views and outlier score.~~
~~- Title: 5 to 10 titles within E1; score the best 2 or 3 (advisory only, J5). Put the main keyword in the title, the first description line and the tags, only where it reads naturally and is true (B3).~~
~~- Verdict: which topic and why, and what the numbers cannot tell us. Research improves the odds; it cannot guarantee views.~~
~~The owner picks the topic. The figures used go in the research notes.~~
10. **Cartoon pictures from Google Flow (added 2026-12-14, owner request).** Blender is dropped (render times too long). After the script is approved, the frames are generated in Google Flow and animated in Remotion. The look stays the channel's flat 2D CARTOON with bold outlines and simple cel shading, natural colours on objects and a per-video background palette. NOT photorealistic and not 3D (owner correction, 2026-12-14).
   - Write `image_prompts.md`: one prompt per shot, with a shared cartoon style block (see videos/flow-test/image_prompts.md) and the same reference images for anything that recurs.
   - Connection (owner choice, 2026-12-14): Claude works Flow in the owner's Chrome with the owner signed in, and asks before downloading. No third-party Flow MCP servers or APIs.
   - Flow is the only image generator for these frames. No words, numbers or labels inside the images: add them in Remotion.
   - Check every image against the research notes before use (B1, B2). A wrong mechanism is regenerated, or that shot is drawn in code instead.
   - Keep the top 20% simple for captions and nothing important in the bottom 25% (D2, I4).
   - No real people, logos or brands (D4). A generated picture of a real event must never pass as footage or a photo of it.
   - Answer the YouTube altered or synthetic content question "yes".
   - The owner approves a contact sheet of the frames before the full render.
11. **Sound design, all formats (added 2026-12-15, owner request; replaces the ding part of I5).** Shorts and long-form follow the same rules:
   - **Whoosh on every scene or frame change.** Every cut gets one, except the very first frame of the video and a reveal inside a shot (`"cut": false`). Big whoosh when a scene opens or the last shot lasted 1 s or more, short whoosh between fast cuts.
   - **No dings.** Retired: the owner heard them land off their timing. A reveal is shown by the picture (a pop, a label, a counter), not by a sound.
   - **Prop and tool sounds.** When the picture shows an object doing something (a drill turning, a pipe snapping, a crane lifting, water pouring), play that sound, starting on the spoken word that names it and lasting about as long as the action. One sound per visible action, never louder than the voice, and no more than two at once. Video 007 has none; this is new from the next video.
   - **Files.** Royalty-free or made by us, with the licence noted in the log (C3). They live in `remotion-starter/public/sfx/` with a line in `SOURCES.md`. A sound whose source we cannot name is not used. Sources chosen 2026-12-15: the `earshot` skill (MIT; makes a sound from words, `earshot make "a power drill drilling" -o drill.wav`, computed in code from models learned from public-domain recordings, per its own CREDITS), and the sound files bundled with `directing-stickman-videos` (`assets/b-audio-library/audio`, about 890 files with licence records in its repo). Added 2026-12-16: the `sfxwright` skill (MIT) makes sounds from recipes (`python scripts/sfx.py synth --ask "a power drill drilling" --out DIR --name drill`) and writes a `.sfx.json` record next to each file with its source, model and licence, which fits the log below; it says plainly when no recipe fits. Check each file's licence before use and log it in `SOURCES.md`; earshot says when its pick is only a guess, so read its first output line and re-ask if the sound is wrong (a "metal snap" came back as a finger snap).
   - **Tools.** `tools/place_sfx.py` places the whooshes on every cut and the prop sounds listed in a scene's `sfx` (`{ "on": "word", "sound": "drill" }`); `tools/check_format.py` fails if a cut has no whoosh. For hand-built long-form videos, place the same cues by the spoken word.
