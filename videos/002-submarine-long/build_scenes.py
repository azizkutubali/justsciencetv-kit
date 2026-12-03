"""Builds scenes.json and voiceover_script.txt for 002-submarine-long (Gate 3 draft).
Edit the SCENES list, then run: python build_scenes.py
"""
import json, os, re

here = os.path.dirname(os.path.abspath(__file__))

# (id, chapter, narration, emphasis, visual, camera, overlays)
SCENES = [
# ---------------- Chapter 1: Hook
("S01_hook", "Hook",
 "Picture a submarine drifting down past the deepest point it was ever meant to reach. The fix sounds easy. Blow the water out of the tanks, and float back up to the surface.",
 ["deepest", "easy", "float"],
 "Navy water, one cutaway submarine sinking slowly; amber depth gauge on the right edge, needle creeping down past a dashed line.",
 "Slow follow-shot downward with the sub; slight push-in.", ["depth gauge"]),
("S02_hook2", "Hook",
 "In nineteen sixty-three, one crew tried exactly that, and it did not work. By the end of this video, you will know why the obvious fix failed, and what the Navy changed so it would never fail that way again.",
 ["1963", "did not work", "never"],
 "A '1963' date card slides in; the sub fades to a dark silhouette; title card 'WHY COULDN'T IT FLOAT BACK UP?'.",
 "Pan down past the silhouette into darker water.", ["1963"]),

# ---------------- Chapter 2: How a submarine floats
("S03_float", "How a submarine floats and sinks",
 "First, how does a submarine go up and down at all? It is not the propeller doing the work. It is weight, and the trick is changing that weight while you are underwater.",
 ["up and down", "weight"],
 "Cutaway submarine at the surface; a big 'WEIGHT?' question tag hangs off it; propeller spins but an X appears over it.",
 "Push-in from wide shot to the hull.", ["NOT THE PROPELLER"]),
("S04_tanks", "How a submarine floats and sinks",
 "Wrapped around the hull are ballast tanks. Open the vents at the top and seawater pours in through openings at the bottom. The submarine gets heavier than the water it pushes aside, so it sinks.",
 ["ballast tanks", "heavier", "sinks"],
 "Cutaway: outer tanks highlighted amber; vents open at top (air puffs out), water fills from bottom flood openings; sub dips.",
 "Hold, then slow tilt down as the sub sinks.", ["BALLAST TANKS", "VENTS", "FLOOD OPENINGS"]),
("S05_air", "How a submarine floats and sinks",
 "To come back up, the crew opens bottles of compressed air into the same tanks. The air shoves the water back out of the bottom, the submarine gets lighter, and up it goes.",
 ["compressed air", "lighter"],
 "Air bottles (flasks) inside the hull glow; arrows run through pipes to the tanks; blue water pushed out the bottom; sub rises.",
 "Follow the air along the pipe, then pull back to see the whole boat rise.", ["AIR FLASKS"]),
("S06_emergency", "How a submarine floats and sinks",
 "Normally this is done gently, a little at a time. But there is also an emergency version. It dumps a big store of high-pressure air into the tanks all at once, to throw out the water as fast as possible.",
 ["gently", "emergency", "all at once"],
 "Split frame: left, a slow trickle of bubbles labelled NORMAL; right, a red EMERGENCY BLOW handle pulled and a burst of air.",
 "Side-by-side, quick push onto the emergency side.", ["NORMAL", "EMERGENCY BLOW"]),
("S07_simple", "How a submarine floats and sinks",
 "So the plan really does look simple. Something goes wrong deep down, you hit the emergency blow, and you rise. To see why it can fail, we need to look at the water itself.",
 ["simple", "fail"],
 "Checklist card: 'Problem deep? -> Emergency blow -> Rise' with a tick mark that then wobbles.",
 "Static card, then a slow zoom out into the ocean.", []),

# ---------------- Chapter 3: The weight of the ocean
("S08_atm", "The weight of the ocean",
 "Right now, the air above you presses on every part of your body. Scientists call that one atmosphere. You do not feel it, because the air inside you pushes back just as hard.",
 ["one atmosphere", "pushes back"],
 "Simple figure-free scene: a small cube at the beach; a tall column of air above it labelled '1 atm'; arrows press in and out equally.",
 "Tilt up the air column, then back down.", ["1 ATMOSPHERE"]),
("S09_ten", "The weight of the ocean",
 "Water is far heavier than air. Every ten metres you go down, the sea adds about one more atmosphere. That is like stacking a whole extra sky on top of you, again and again.",
 ["ten metres", "one more", "extra sky"],
 "Depth ruler on the left; the cube sinks; at each 10 m tick a translucent 'sky slab' stacks on the cube; counter 1, 2, 3, 4 atm.",
 "Camera follows the cube down the ruler.", ["+1 atm every 10 m"]),
("S10_300", "The weight of the ocean",
 "Take a submarine three hundred metres down. The water outside is pushing about thirty times harder than the air inside. That difference is what the hull has to hold back, every second.",
 ["three hundred", "thirty times"],
 "Depth gauge sweeps to 300 m; inside the hull a small '1 atm' badge, outside a big '31 atm' badge; arrows press inward on the hull.",
 "Push-in on the hull wall.", ["300 m", "about 31 atm outside", "about 1 atm inside"]),
("S11_cars", "The weight of the ocean",
 "Here is what that feels like. Draw a postcard on the side of the hull. At that depth, the sea is pressing on that one postcard with about the weight of three cars.",
 ["postcard", "three cars"],
 "Amber postcard rectangle drawn on the hull skin; three flat cartoon cars drop and stack on it, one per beat.",
 "Close-up on the postcard; each car lands with a small camera bump.", ["about 4.6 tonnes"]),
("S12_whole", "The weight of the ocean",
 "Now cover the whole submarine in postcards. Thousands of them, each one carrying three cars, all squeezing inward at once. That is the job of the hull.",
 ["whole submarine", "squeezing inward"],
 "Grid of postcards spreads over the entire hull; inward arrows multiply all around.",
 "Slow pull-out to show the whole boat.", []),

# ---------------- Chapter 4: Test depth vs collapse depth
("S13_rings", "When the hull gives way",
 "A pressure hull is basically a long steel tube, stiffened on the inside by rings, like the hoops of a barrel. The rings have one main job. They keep the tube perfectly round.",
 ["steel tube", "rings", "round"],
 "Cutaway slices away to show the hull as a tube with evenly spaced ring frames inside (generic).",
 "Camera flies along the inside of the tube past the rings.", ["RING FRAMES", "generic"]),
("S14_round", "When the hull gives way",
 "Round matters because a perfect circle shares the squeeze evenly all the way around. If one spot gets a little flatter, the pressure starts pushing that spot in even harder.",
 ["perfect circle", "flatter", "harder"],
 "Cross-section ring with even arrows; then one side flattens slightly and its arrows grow longer and redder.",
 "Static cross-section, slow push on the flat spot.", []),
("S15_depths", "When the hull gives way",
 "So engineers give every submarine a test depth, the deepest it is proven to go. Below that, they leave a safety margin. Below the margin is collapse depth, where the hull is expected to fail.",
 ["test depth", "safety margin", "collapse depth"],
 "Depth scale: TEST DEPTH line (amber), hatched SAFETY MARGIN band, COLLAPSE DEPTH line (red). No numbers.",
 "Pan down the scale line by line.", ["TEST DEPTH", "SAFETY MARGIN", "COLLAPSE DEPTH"]),
("S16_secret", "When the hull gives way",
 "The real numbers for military submarines are kept secret, so you will not see them here. What matters is the shape of the danger, and it is not what most people expect.",
 ["secret", "not what most people expect"],
 "The depth scale numbers are blacked out with a 'CLASSIFIED' stamp.",
 "Small zoom on the stamp.", ["CLASSIFIED"]),
("S17_allatonce", "When the hull gives way",
 "A hull past its limit does not dent slowly like a can in your hand. It holds, and holds, and then the rings lose their round shape and the whole section gives way in a fraction of a second.",
 ["holds", "fraction of a second"],
 "Cross-section ring under growing arrows: perfectly still for a beat... then snaps into a buckled shape in a few frames (generic).",
 "Hold steady, then a sharp short camera shake on the snap.", ["generic"]),
("S18_noslow", "When the hull gives way",
 "That is why there is no slow warning to wait for. The only safe plan is to never get that deep, and if something goes wrong, to get back up long before the line.",
 ["no slow warning", "never get that deep"],
 "Back to the depth scale; sub icon well above the hatched band; an upward arrow from the sub.",
 "Pull back to the full scale.", []),

# ---------------- Chapter 5: Thresher
("S19_thresher", "USS Thresher, 1963",
 "On the tenth of April, nineteen sixty-three, the American nuclear submarine Thresher was on deep test dives in the Atlantic off New England, with a support ship waiting on the surface.",
 ["Thresher", "test dives"],
 "Paper-style map of the North Atlantic coast; generic attack-sub silhouette (no hull number) below, support ship silhouette above.",
 "Slow zoom from the map onto the dive spot.", ["USS THRESHER", "10 APRIL 1963"]),
("S20_new", "USS Thresher, 1963",
 "Thresher was one of the most advanced submarines of her time, built to dive deeper than the boats before her. On board were one hundred and twenty nine people, sailors and civilian technicians.",
 ["most advanced", "deeper"],
 "Side cutaway of a generic sleek submarine; small dots fill the compartments to suggest crew, no faces.",
 "Slow pan along the hull.", ["129 aboard"]),
("S21_leak", "USS Thresher, 1963",
 "Near her test depth, investigators believed a joint in a seawater pipe gave way. Seawater sprayed in, and soon she lost the power she needed to drive herself upward.",
 ["pipe joint", "lost the power"],
 "Cutaway close-up: a brazed joint in a pipe cracks and sprays; warning lights; the propeller slows and stops.",
 "Quick push into the joint, then pull back to the stopped propeller.", ["PIPE JOINT", "investigators believed"]),
("S22_blow", "USS Thresher, 1963",
 "So the crew did the obvious thing. They hit the emergency blow, and high-pressure air rushed toward the ballast tanks. It should have been enough.",
 ["obvious thing", "emergency blow"],
 "The red EMERGENCY BLOW handle from scene 6 is pulled; air arrows race along the pipes toward the tanks.",
 "Follow the air along the pipe.", ["EMERGENCY BLOW"]),

# ---------------- Chapter 6: Why the blow failed
("S23_cold", "Why the fix froze",
 "Watch the air lines. When air bursts out of a high-pressure bottle and expands, it gets very cold, very fast. It is the same reason a spray can feels icy when you use it.",
 ["air lines", "very cold", "spray can"],
 "Zoom into one pipe: air particles speed up and turn from white to pale blue; a thermometer icon drops; small inset of a spray can frosting.",
 "Zoom from cutaway into the pipe.", ["EXPANDING AIR = COLD"]),
("S24_strainer", "Why the fix froze",
 "Inside the pipes sat small mesh filters called strainers, there to catch dirt. The air carried a little moisture. Investigators believe that moisture froze on the strainers and turned them into plugs of ice.",
 ["strainers", "moisture", "ice"],
 "Mesh strainer inside the pipe; frost crystals grow across the mesh until it is white.",
 "Macro hold on the strainer as frost grows.", ["STRAINER", "ICE", "simplified"]),
("S25_deep", "Why the fix froze",
 "And there is a second problem. To push water out of a tank, the air has to beat the pressure of the sea at the tank's openings. The deeper you are, the harder the air has to push.",
 ["second problem", "beat the pressure", "harder"],
 "Tank close-up: air pushing down, sea pushing up through the flood opening; the sea arrow grows bigger as the depth counter rises.",
 "Split frame: tank on top, depth counter below.", ["AIR vs SEA"]),
("S26_choke", "Why the fix froze",
 "With the strainers choking the flow, only a trickle reached the tanks, and they barely emptied. Instead of rising, Thresher kept sinking, past her test depth and into the margin.",
 ["trickle", "kept sinking"],
 "Air particles slow to a trickle behind the iced strainer; cut to the depth scale: sub icon slides past TEST DEPTH into the hatched band.",
 "Cut, then slow follow downward.", ["TEST DEPTH"]),
("S27_loss", "Why the fix froze",
 "The ship on the surface heard a report of minor difficulties and an attempt to blow, then garbled messages, and then nothing. Thresher was lost with all one hundred and twenty nine people aboard.",
 ["all", "lost"],
 "Quiet and respectful: the surface ship alone on a grey sea; the depth scale fades to dark; 129 small dots in a calm grid, no faces.",
 "Very slow fade; no shake.", ["129"]),
("S28_tinosa", "Why the fix froze",
 "Later, the Navy tried a full emergency blow at the dock on a sister submarine. The same thing happened. The air flow choked. A system everyone trusted had never been tested at full power the way it would be used.",
 ["sister submarine", "never been tested"],
 "Dockside generic sister-sub silhouette; a gauge needle stalls; a stamp 'FULL BLOW TEST: FAILED'.",
 "Static, stamp slams in.", ["FULL BLOW TEST: FAILED"]),

# ---------------- Chapter 7: SUBSAFE
("S29_strengthened", "What changed: SUBSAFE",
 "Reviews afterward found a deeper pattern. Many of Thresher's systems were older designs that had been strengthened for more pressure, not designed for it from the start. And many pipe joints had never been properly checked.",
 ["strengthened", "designed", "never been properly checked"],
 "Two blueprints side by side: an old pipe with extra patches labelled STRENGTHENED FOR, and a clean new pipe labelled DESIGNED FOR.",
 "Pan from left blueprint to right.", ["STRENGTHENED FOR", "DESIGNED FOR"]),
("S30_subsafe", "What changed: SUBSAFE",
 "So the Navy created a program called SUBSAFE. The air now has to be dried before it is stored. The emergency blow must work at every depth the submarine can go. And critical joints are welded and inspected.",
 ["SUBSAFE", "dried", "every depth", "welded"],
 "Blueprint checklist ticks on each spoken item: DRY AIR, BLOW WORKS AT EVERY DEPTH, WELDED + INSPECTED JOINTS. The pipe from scene 24 reappears, frost-free, with a dryer box.",
 "Static checklist; each tick lands on its word.", ["SUBSAFE", "DRY AIR", "EVERY DEPTH", "WELDED JOINTS"]),
("S31_proof", "What changed: SUBSAFE",
 "The big change was not a thicker hull. It was proof, on paper and in testing. Every part that keeps the sea out, or helps the boat recover from flooding, has to be certified, documented, and checked again and again.",
 ["not a thicker hull", "proof", "certified"],
 "A thick hull icon gets crossed out; a stack of stamped certificates and a magnifying glass appear over a pipe joint.",
 "Push-in on the certificate stack.", ["CERTIFIED", "AUDITED"]),
("S32_record", "What changed: SUBSAFE",
 "The Navy says that since SUBSAFE began, no submarine certified under the program has been lost at sea.",
 ["no submarine", "lost"],
 "The cutaway sub rises smoothly through the water toward light; depth gauge needle climbs back up.",
 "Follow-shot upward with the sub.", []),

# ---------------- Ending
("S33_ending", "Ending",
 "So the scariest part of the deep is not the crushing water. Engineers can plan for that. The scary part is trusting a rescue plan that nobody has tried under real pressure.",
 ["not the crushing water", "nobody has tried"],
 "Sub breaks the surface; frame splits: left the frozen strainer, right the dry one; hold on the dry strainer.",
 "Gentle pull-out.", []),
("S34_cta", "Ending",
 "Which safety system in your own life have you trusted without ever seeing it tested? Tell us in the comments, and subscribe for more of how things really work.",
 ["trusted", "tested"],
 "Calm surface at sunset in the navy and amber palette; channel name small in the corner; end-screen space on the right.",
 "Static, slow drift.", []),
]


def main():
    scenes = []
    for sid, ch, nar, emph, vis, cam, ov in SCENES:
        scenes.append({"id": sid, "chapter": ch, "beat": ch, "narration": nar, "emphasis": emph,
                       "visual": vis, "camera": cam, "overlays": ov, "sfx": []})
    spec = {
        "project": "002-submarine-long",
        "status": "gate3_draft_2026-12-03",
        "format": {"aspect": "16:9", "width": 1920, "height": 1080, "fps": 30},
        "voice": {"engine": "kokoro", "voice": "am_liam", "speed": 1.0},
        "style": {
            "structure": "naive fix on an extreme case",
            "look": "Cartoon cutaway house look (as 001) with real camera moves; NEW submarine drawings.",
            "palette": "deep navy water darkening with depth, amber for key parts, red only for danger lines, frost white for ice",
            "captions": {"position": "lower part (16:9 starter)", "mode": "word-by-word", "emphasis": "amber on listed key words"},
            "audio": {"music": "tense, low bed, continuous", "loudness": "-16 LUFS"},
        },
        "scenes": scenes,
        "sources_checked": "see research_notes.md and ../002-submarine-too-deep/research_notes.md",
        "unverified": ["Emergency blow works without power: softened, not spoken",
                       "Loss of power after the flooding: Court finding per secondary sources; wording kept general"],
    }
    json.dump(spec, open(os.path.join(here, "scenes.json"), "w", encoding="utf-8"), indent=2, ensure_ascii=False)

    lines, full, ch = [], [], None
    for i, s in enumerate(scenes, 1):
        if s["chapter"] != ch:
            ch = s["chapter"]; lines.append(f"\n## {ch}\n")
        lines.append(f"[{i}] {s['narration']}\n")
        full.append(s["narration"])
    open(os.path.join(here, "voiceover_script.txt"), "w", encoding="utf-8").write(
        "".join(lines) + "\nFull text:\n\n" + " ".join(full) + "\n")

    text = " ".join(full)
    n = len(text.split())
    print(f"{len(scenes)} scenes, {n} words, about {n/150:.1f} min at 150 wpm")
    for s in scenes:
        for sent in re.split(r"(?<=[.?!])\s+", s["narration"]):
            if 0 < len(sent.split()) <= 3:
                print("SHORT SENTENCE:", s["id"], "->", sent)


if __name__ == "__main__":
    main()
