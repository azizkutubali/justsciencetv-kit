"""Builds scenes.json and voiceover_script.txt for 003-time-mirror-long (Gate 3).
Edit the SCENES list, then run: python build_scenes.py

Visual language (simple, not technical; owner note 2026-12-06):
- Light is a friendly glowing squiggle ("the wave") on a charcoal background. Incoming light = electric violet.
  Light after a time mirror = lime (colour changed). Light after an ordinary mirror = violet (same colour).
- Infrared is invisible in real life; colours here are a GENERIC stand-in for "different frequency".
- The film is a flat glassy slab. The laser flash is a white burst. A clock icon sits in a corner when time matters.
- No equations, no graphs with axes. At most one short label on screen at a time.
"""
import json, os, re

here = os.path.dirname(os.path.abspath(__file__))

# (id, chapter, narration, emphasis, visual, camera, overlays)
SCENES = [
# ---------------- Hook
("S01_beam", "Hook",
 "A beam of infrared light is racing through a very thin film of material. Nothing is in its way. There is no wall, no glass and no mirror. And yet, a small part of that light suddenly turns around and runs back the way it came.",
 ["no mirror", "turns around"],
 "Charcoal space; a violet squiggle zips left to right through a glassy slab. Three crossed-out icons pop in (wall, glass, mirror). Then a small lime squiggle peels off and runs back left.",
 "Tracking shot alongside the wave; whip back left with the small returning wave.", ["NO MIRROR"]),
("S02_question", "Hook",
 "This month, physicists in Israel reported doing exactly that with light for the first time. The headlines say they bounced light off a moment in time. So here is our question for today. What does it actually mean to reflect light off a moment?",
 ["first time", "moment in time"],
 "Cartoon newspaper headline 'LIGHT BOUNCES OFF TIME!' flutters in; zoom into a stopwatch; title card: 'BOUNCE OFF A MOMENT?'",
 "Push-in on the headline, then on the stopwatch face.", ["BOUNCE OFF A MOMENT?"]),
("S03_three", "Hook",
 "There are three answers you will hear. Two of them are wrong or only half right. By the end of this video you will know which one is real, and the single clue that proves it happened.",
 ["three answers", "one clue"],
 "Three closed doors labelled 1, 2, 3. A small question mark hops between them. A magnifying glass icon floats over a locked 'CLUE' box.",
 "Slow pan across the three doors.", ["1", "2", "3"]),

# ---------------- Answer one
("S04_timetravel", "Answer one: is it time travel?",
 "The first answer is the one the headlines lean on. Light went backward in time. It sounds amazing, so let's take it seriously for a moment.",
 ["backward in time"],
 "Door 1 swings open: a cartoon swirl 'time machine' portal with the violet wave diving into it.",
 "Push through door 1 into the swirl.", ["ANSWER 1: TIME TRAVEL?"]),
("S05_before", "Answer one: is it time travel?",
 "If light truly travelled back in time, it would arrive before it left. The detector would click before the laser fired. Nothing like that happened in this experiment, and the researchers say so plainly.",
 ["before it left", "nothing like that"],
 "Simple bench: laser box left, detector box right. A silly version plays: detector lights up FIRST, then the laser fires. Big red buzzer X stamps it.",
 "Static wide; quick shake on the X.", ["NOPE"]),
("S06_clock", "Answer one: is it time travel?",
 "Watch the clock in the corner while the wave turns around. The clock keeps ticking forward the whole time. The reflected light still belongs to our future, just like everything else. What reversed is its direction in space. It retraces its path, like a car reversing down the same road, while the clock on the dashboard keeps counting up.",
 ["clock", "direction in space", "reversing"],
 "Clock icon top-right ticking forward. Wave turns around in the slab. Then: cartoon car reverses down a straight road; its dashboard clock zoomed in keeps counting up.",
 "Hold on the wave, then cut to side-scrolling shot of the car; push-in on the dashboard clock.", ["TIME: FORWARD", "DIRECTION: BACK"]),
("S07_out", "Answer one: is it time travel?",
 "So time travel is out. Which brings us to the answer that sounds far more sensible.",
 ["out"],
 "Door 1 closes with a red X; door 2 glows.",
 "Pan to door 2.", []),

# ---------------- Answer two
("S08_fastmirror", "Answer two: just a very fast mirror?",
 "The second answer says this is simply a mirror that appears very quickly. Flash a laser at the material, it becomes shiny for an instant, and the light bounces off it like it would off any other mirror.",
 ["mirror", "very quickly"],
 "Door 2 opens: the slab flashes white and turns into a shiny mirror; the violet wave bounces off it.",
 "Push into door 2; quick flash-cut.", ["ANSWER 2: A FAST MIRROR?"]),
("S09_closer", "Answer two: just a very fast mirror?",
 "That is closer, but it misses what makes this strange. To see why, let's look carefully at what an ordinary mirror does to a wave.",
 ["closer", "ordinary mirror"],
 "A cartoon bathroom mirror slides in on the right; the wave lines up in front of it.",
 "Slow dolly toward the mirror.", []),
("S10_space_mirror", "Answer two: just a very fast mirror?",
 "Here is a wave of red light heading toward a bathroom mirror. Count the crests as it travels. When it bounces, it flips direction, but it stays exactly the same colour. Red goes in, and red comes out. The mirror is a wall in space, and a wall in space cannot change how fast the wave wiggles in time.",
 ["same colour", "wall in space"],
 "Red wave with numbered crests 1-2-3 walks into the mirror and walks back out, still red, crests same spacing. Colour swatches: IN red = OUT red.",
 "Side-on tracking; small zoom on the matching swatches.", ["IN: RED", "OUT: RED"]),
("S11_instant", "Answer two: just a very fast mirror?",
 "Now picture a different kind of boundary. Not a wall at one place, but an instant that happens everywhere at once. The whole material changes at the same moment, from one edge to the other.",
 ["everywhere at once", "same moment"],
 "The mirror vanishes. The whole background slab switches colour in one frame, edge to edge, like flicking on every light in a building at once.",
 "Wide shot so the whole slab is visible when it flips.", ["EVERYWHERE, AT ONCE"]),
("S12_freeze", "Answer two: just a very fast mirror?",
 "Freeze the frame at that instant. The crests of the wave are spread out across the material, and at the moment of the switch, nothing has had time to move them. So the spacing between crests stays the same. What has to change instead is how fast the wave wiggles, and that means its colour.",
 ["freeze", "spacing", "colour"],
 "Freeze-frame effect (film-strip border, everything stops). Ruler snaps under the crests: spacing marked. Unfreeze: crests keep spacing but the wave turns violet -> lime and wiggles faster.",
 "Hard freeze, slow push-in on the ruler, then release.", ["SAME SPACING", "NEW COLOUR"]),
("S13_swap", "Answer two: just a very fast mirror?",
 "This is the part most explanations skip. A mirror in space keeps the colour and changes the direction. A mirror in time keeps the spacing and changes the colour. They are mirror images of each other, with space and time swapped.",
 ["keeps the colour", "keeps the spacing", "swapped"],
 "Split screen. Left 'MIRROR IN SPACE': red in, red out, arrow flips. Right 'MIRROR IN TIME': violet in, lime out, ruler unchanged. The two halves swap places with a little flip.",
 "Locked split screen; the dividing line wipes across on 'swapped'.", ["SPACE MIRROR", "TIME MIRROR"]),
("S14_half", "Answer two: just a very fast mirror?",
 "So answer two is half right. Yes, the light really does bounce. But it is not a surface that does it, and the light that comes back is not the same colour that went in.",
 ["half right", "not the same colour"],
 "Door 2 gets a half tick, half cross. Door 3 glows.",
 "Pan to door 3.", []),

# ---------------- Answer three
("S15_split", "Answer three: changing the whole room at once",
 "Here is the real answer, and the scientists' own description is surprisingly simple. A wave is travelling through a material when that material changes suddenly and strongly. At that moment the wave splits in two.",
 ["suddenly", "splits in two"],
 "Door 3 opens. Violet wave inside the slab; slab flips colour; the wave pops into two copies.",
 "Push through door 3; small zoom on the split.", ["ANSWER 3"]),
("S16_two_waves", "Answer three: changing the whole room at once",
 "One part keeps going forward, the way it was heading. The other part runs backward through space. Both come out a different colour, and the backward one comes out upside down, with its crests and troughs swapped.",
 ["forward", "backward", "upside down"],
 "Big lime wave continues right; small lime wave runs left. The left one is drawn flipped (crest where the trough was) with a little 'flip' arrow.",
 "Camera splits: follow the big one briefly, whip back to follow the small one.", ["FORWARD", "BACK"]),
("S17_stadium", "Answer three: changing the whole room at once",
 "Here is a way to picture it. Imagine a long line of people doing a stadium wave. Each person stands up just after the person next to them. Now a whistle blows, and everyone in the stadium changes how quickly they react, all at the same instant. The wave does not hit anything, but the sudden change sends a ripple of the wave back along the line.",
 ["stadium wave", "same instant", "back along the line"],
 "Row of simple round-headed fans in stands doing a wave left to right. A whistle icon blows; all fans flash at once; a smaller wave starts travelling right to left. (GENERIC teaching picture.)",
 "Long lateral pan along the stands following the wave; quick push-in on the whistle.", ["WHISTLE!"]),
("S18_water", "Answer three: changing the whole room at once",
 "Physicists have actually done this with water. In twenty sixteen, a team in Paris made ripples in a tray of water, then gave the whole tray one sharp jolt upward. For a split second, the water behaved as if gravity had suddenly got stronger. And the ripples gathered themselves back up and ran back toward the spot where they started, where you could see them with your own eyes.",
 ["water", "jolt", "back toward the spot"],
 "Top-down view of a square tray: a drop makes rings spreading out. The tray jumps (motion lines, 'JOLT'). Rings shrink back inward to the centre point.",
 "Top-down, slight rotate; bump the camera on the jolt.", ["PARIS, 2016"]),
("S19_1958", "Answer three: changing the whole room at once",
 "The idea itself is much older. It was worked out on paper back in nineteen fifty-eight. So why did it take nearly seventy years to do it with light?",
 ["nineteen fifty-eight", "seventy years"],
 "Old paper notebook page with a wave doodle and '1958'; a timeline arrow runs from 1958 to 2026.",
 "Pan along the timeline.", ["1958", "2026"]),

# ---------------- Why light is hard
("S20_speed", "Why light is so hard",
 "The catch is speed. For the trick to work, the change has to be over before the wave has time to notice it happening. The material has to switch faster than one single wiggle of the wave.",
 ["speed", "one single wiggle"],
 "One wiggle of the wave highlighted with a bracket; a switch flips inside the bracket before the wiggle finishes.",
 "Zoom into a single wiggle.", ["FASTER THAN ONE WIGGLE"]),
("S21_ladder", "Why light is so hard",
 "With water ripples, one wiggle takes a fraction of a second. With radio waves and microwaves, it is far quicker, but still possible. In twenty twenty-three, a team at the City University of New York finally showed time reflection with microwaves, using a strip of circuitry that switched all at once.",
 ["water", "microwaves", "twenty twenty-three"],
 "A ladder of waves, slow to fast: lazy water ripple, quicker microwave squiggle with a little circuit strip below it (switches all click at once), tag 'NEW YORK, 2023'.",
 "Tilt up the ladder rung by rung.", ["WATER", "MICROWAVES 2023"]),
("S22_light", "Why light is so hard",
 "Light is a different story. Light waves wiggle many trillions of times every second. To reflect light off a moment, you have to change a material completely in a tiny slice of one of those wiggles. And the change cannot be small. It has to be big enough to really alter how the material bends light.",
 ["trillions", "tiny slice", "big enough"],
 "Top rung: the light wave is a blur of tight wiggles. A counter spins up into the trillions. A pizza-slice cut of one wiggle.",
 "Continue tilting to the top rung; fast zoom into the blur.", ["LIGHT: TRILLIONS PER SECOND"]),
("S23_tradeoff", "Why light is so hard",
 "For decades, that combination was out of reach. Materials that change fast enough change only a tiny bit. Materials that change a lot do it far too slowly.",
 ["out of reach", "too slowly"],
 "Two cartoon material blocks on a seesaw: 'FAST' block barely changes colour; 'BIG' block changes slowly with a snail on it.",
 "Static, gentle seesaw motion.", ["FAST", "BIG"]),

# ---------------- How they did it
("S24_team", "How they did it",
 "The team at the Technion in Haifa, working with colleagues at Penn State and Argonne National Laboratory, found a material that could do both. It is a very thin film of cadmium oxide, with a small amount of indium mixed in.",
 ["Technion", "both", "cadmium oxide"],
 "Simple map pins (Haifa, Pennsylvania, Illinois) connect with dotted lines, then one glassy film slides in with a sprinkle of dots (indium).",
 "Map pan, then push onto the film.", ["CADMIUM OXIDE + A LITTLE INDIUM"]),
("S25_setup", "How they did it",
 "Here is the setup. First, a pulse of infrared light is sent into the film. That is our test wave. Then a second laser hits the film with an extremely short flash.",
 ["test wave", "short flash"],
 "Simple bench: violet wave enters the film from the left; a second laser above aims down at the film.",
 "Wide bench shot; slow push-in.", ["1 TEST WAVE", "2 FLASH"]),
("S26_femto", "How they did it",
 "How short was that flash? It lasted about eight femtoseconds. A femtosecond is to one second what one second is to about thirty-two million years. Eight of those, and the flash is already over.",
 ["eight femtoseconds", "thirty-two million years"],
 "Balance picture: one tick vs one second on the left; one second vs a tall stack of calendars labelled '32 million years' on the right.",
 "Tilt up the stack of calendars.", ["8 FEMTOSECONDS"]),
("S27_switch", "How they did it",
 "That flash frees up electrons inside the film, and in that instant the whole film changes how strongly it slows and bends light. The scientists describe it as a very large change, not a small nudge. And it happens faster than one cycle of the infrared wave.",
 ["frees up electrons", "very large change"],
 "Flash lands: tiny dots (electrons) jiggle loose all over the film at once; the film colour flips edge to edge.",
 "Macro push-in into the film.", []),
("S28_result", "How they did it",
 "Watch the film when the flash lands. Most of the infrared light carries on forward, with its colour shifted. But a small fraction turns around and travels back along the path it came in on.",
 ["most", "small fraction", "back"],
 "Big lime wave exits right; small lime wave exits left along the same line (honest size difference).",
 "Slow motion replay of the flash moment.", ["MOST: FORWARD", "A LITTLE: BACK"]),

# ---------------- The clue
("S29_sceptic", "The clue that proves it",
 "Now the sceptic's question. Light reflects off the surface of the film all the time, the ordinary way. How do you know this backward light came from a moment, and not just from the surface?",
 ["sceptic", "surface"],
 "A cartoon detective magnifying glass hovers over the film; a faint violet ordinary reflection bounces off the front surface.",
 "Push-in following the magnifying glass.", ["MOMENT OR SURFACE?"]),
("S30_fingerprint", "The clue that proves it",
 "Remember the difference we found earlier. An ordinary reflection keeps its colour. A time reflection changes it. So the researchers looked for backward light with a shifted colour, and with the other telltale signs the theory predicts, like the upside-down wave. Ordinary reflection cannot fake that.",
 ["keeps its colour", "changes it", "cannot fake"],
 "Two returning waves side by side: violet (surface) and lime (time). The magnifying glass lands on the lime one; the 'CLUE' box from the hook unlocks.",
 "Close-up on the two colour swatches.", ["SURFACE: SAME COLOUR", "MOMENT: NEW COLOUR"]),
("S31_headline", "The clue that proves it",
 "That is the real headline hiding inside this experiment. The bounce itself is not the proof. The change in colour is.",
 ["not the proof", "change in colour"],
 "The fake newspaper from S02 gets a new headline stamped over it: 'THE COLOUR CHANGED'.",
 "Push-in on the headline.", ["THE COLOUR CHANGED"]),

# ---------------- Why it matters
("S32_party", "Why it matters",
 "So is this just a party trick with lasers? The team sees it as a first step toward something bigger, something scientists call a time crystal for light.",
 ["first step", "time crystal"],
 "Party hat on the laser, then it comes off; a crystal shape made of repeating flashes glows.",
 "Pull back to a wide shot.", []),
("S33_repeat", "Why it matters",
 "Instead of switching the material once, you switch it on and off again and again, in a steady rhythm. Each switch is another time mirror, and the reflections can pile on top of each other.",
 ["again and again", "pile on top"],
 "The film blinks in a steady rhythm; each blink spawns a small reflection; the reflections stack and grow.",
 "Rhythmic gentle zoom pulsing on each blink.", []),
("S34_future", "Why it matters",
 "Researchers hope that could give new ways to change the colour of light on demand, and to study how light and matter behave when the rules keep changing underneath them. Those uses are still ideas for the future, not devices you can buy.",
 ["colour of light on demand", "future"],
 "A colour dial turning a wave violet -> lime -> blue; a 'FUTURE IDEA' sticky note (not a product box).",
 "Static, slow drift.", ["FUTURE IDEA"]),

# ---------------- Ending
("S35_answer", "The answer in one sentence",
 "So, back to our question. Reflecting light off a moment is not time travel, and it is not a mirror that appears very fast. It is what happens when the whole world a wave is travelling through changes at once. Part of the wave turns around, and comes back in a new colour.",
 ["not time travel", "changes at once", "new colour"],
 "The three doors again: 1 red X, 2 half tick, 3 big lime tick. The violet wave travels, the world flips, a lime wave comes back to camera.",
 "Pull back to show all three doors, then push into door 3.", []),
("S36_comments", "The answer in one sentence",
 "Which of the three answers did you pick at the start? Tell me in the comments.",
 ["three answers", "comments"],
 "Doors with vote counters 1 / 2 / 3 and a comment bubble.",
 "Static end card.", ["1? 2? 3?"]),
]


def main():
    scenes = []
    for sid, ch, nar, emph, vis, cam, ov in SCENES:
        scenes.append({"id": sid, "chapter": ch, "beat": ch, "narration": nar, "emphasis": emph,
                       "visual": vis, "camera": cam, "overlays": ov, "sfx": []})
    spec = {
        "project": "003-time-mirror-long",
        "status": "gate3_script_approved_2026-12-06",
        "format": {"aspect": "16:9", "width": 1920, "height": 1080, "fps": 30},
        "voice": {"engine": "kokoro", "voice": "am_liam", "speed": 1.0},
        "style": {
            "structure": "one question, three answers",
            "look": "Cartoon house look (as 001) with real camera moves; NEW drawings: glowing wave squiggle, glass film, three doors, stadium, water tray. Simple, not technical.",
            "palette": "charcoal background, electric violet = incoming light, lime = colour-changed light, red only for wrong answers",
            "captions": {"position": "lower part (16:9 starter)", "mode": "word-by-word", "emphasis": "lime on listed key words"},
            "audio": {"music": "curious, light, continuous", "loudness": "-16 LUFS"},
        },
        "scenes": scenes,
        "sources_checked": "see research_notes.md",
        "unverified": ["Film thickness, exact index change and exact colour shift: CUT (full paper paywalled)",
                       "Wave colours are a generic stand-in; real infrared is invisible"],
    }
    json.dump(spec, open(os.path.join(here, "scenes.json"), "w", encoding="utf-8"), indent=2, ensure_ascii=False)

    lines, full, ch = [], [], None
    for i, s in enumerate(scenes, 1):
        if s["chapter"] != ch:
            ch = s["chapter"]; lines.append(f"\n## {ch}\n")
        lines.append(f"[{i}] {s['narration']}\n")
        full.append(s["narration"])
    open(os.path.join(here, "voiceover_script.txt"), "w", encoding="utf-8").write(
        "".join(lines).lstrip() + "\nFull text:\n\n" + " ".join(full) + "\n")

    n = len(" ".join(full).split())
    print(f"{len(scenes)} scenes, {n} words, about {n/150:.1f} min at 150 wpm")
    for s in scenes:
        for sent in re.split(r"(?<=[.?!])\s+", s["narration"]):
            if 0 < len(sent.split()) <= 3:
                print("SHORT SENTENCE:", s["id"], "->", sent)


if __name__ == "__main__":
    main()
