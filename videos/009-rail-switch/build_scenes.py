"""Build scenes.json for 009 from the approved-draft script, and sanity-check shot timing at 176 wpm."""
import json, re
W = lambda s: re.findall(r"[A-Za-z0-9'-]+", s)
SC = [
 ("S01_hook","hook","A five-thousand-tonne freight train is racing toward a fork. The driver has no steering wheel. So what decides which way it goes? Three answers sound right.",[
  ("A","Low side view: long freight train (dark green locos, rust-brown hoppers) thunders right to left on ballast","train rolls, wheels spin, ties stream past, dust kicks up","cut"),
  ("toward","Top-down: the track ahead splits in a Y, two signal-red route arrows flicker left/right","train's nose slides up the frame toward the fork","whip"),
  ("driver","Cab interior: throttle and brake handle, empty space where a wheel would be","driver's hand rests on throttle, a ghost steering wheel fades in then pops away","cut"),
  ("So","Fork close-up from rail level, train headlight growing behind","headlight grows, rails vibrate, '?' over the fork","cut"),
 ],[("A","train-rumble")]),
 ("S02_wrong1","answer_one","Answer one: the driver steers it. But there's nothing in the cab to turn. Each pair of wheels is fixed to one solid axle, so they can't turn like a car's wheels.",[
  ("Answer","Card-free: a big '1' chalked on a sleeper, cab window above","the 1 draws itself on","cut"),
  ("nothing","Cab dashboard, hand pats an empty spot, red X stamps over it",None,"cut"),
  ("Each","Cutaway: one wheelset, two wheels on one axle, spinning together","wheelset spins, axle glints as it turns","whip"),
  ("so","Split screen: a car's front wheels swivel left and right; the train wheelset stays locked straight","car wheels swivel, train wheels refuse","cut"),
 ],[]),
 ("S03_wrong2","answer_two","Answer two: the track itself moves. Closer, but not the whole track. Shoving rails, ties and gravel across before every train would take far too long.",[
  ("Answer","A '2' on a sleeper; the whole track section starts sliding sideways like a gate","whole section creeps sideways, gravel spills","cut"),
  ("Closer","Green tick half-appears then shrinks to a small 'almost'",None,"cut"),
  ("Shoving","Tiny workers and a crane strain against a huge track panel, a clock spins fast","panel barely moves while the clock hands whirl","cut"),
 ],[]),
 ("S04_points","answer_three","Answer three is the real one. Just before the fork, two thin, tapered rails called switch points can slide. A motor beside the track pushes them about twelve centimetres, roughly the width of your hand. One point presses tight against the outer rail, and the other swings open.",[
  ("Answer","A '3' on a sleeper, camera swoops low to the fork","swoop down to rail level","whip"),
  ("two","Top-down macro: the two tapered switch points glow signal red, everything else fades grey","points pulse, outline traces their taper","cut"),
  ("motor","Point machine box beside the track, rod to the points","rod pushes, both points slide across together","cut"),
  ("twelve","A hand lays flat in the gap; a 12 cm measure line draws across",None,"cut"),
  ("One","Points close: left one slams against the stock rail, right one opens a gap","points slide, contact flash at the closed point, the gap opens","cut"),
 ],[("motor","switch-clunk")]),
 ("S05_flange","flange","Now look at the wheel. On its inside edge is a lip called a flange, only about three centimetres tall. The closed point catches that lip and leads it onto the new rail. The open point leaves a gap for the wheel on the other side. One wheelset follows, then the next, until all forty loaded cars have turned, and nobody steered.",[
  ("Now","Huge cross-section of a wheel on the rail, inside edge toward camera","wheel rolls slowly toward camera","cut"),
  ("flange","The flange lip highlights; a 3 cm height bar grows beside it","height bar grows, lip glows","cut"),
  ("closed","Top-down: flange rides along the closed point's edge and is led onto the curve","flange slides along the blade, a bright trail marks its path","whip"),
  ("open","Other side: the far wheel's flange passes cleanly through the open gap","flange drops through the gap, gap glows","cut"),
  ("One","Drone view: the whole train snakes through the fork, car counter ticks 1 to 40","cars peel onto the new track one by one, counter climbs","cut"),
 ],[("closed","wheel-clack"),("One","flange-squeal")]),
 ("S06_danger","danger","So the dangerous part is not the move, it's the gap. If a point stops a few millimetres short, about a pencil's width, a flange can slip into that crack and split the train across both tracks. That's why the switch only locks, and the signal only turns green, when the point is pressed fully home.",[
  ("So","Wide: point slides across and stops just short of the rail","point slides then halts with a judder","cut"),
  ("If","Macro: a hairline crack of light between point and rail","the crack widens a little, light flickers through it","cut"),
  ("pencil's","A pencil slides into the crack, fits exactly",None,None),
  ("flange","What-if (marked with a red frame): a flange wedges into the crack, the wheelset splits across both routes","wheels drift apart onto both tracks, then the shot freezes and rewinds","whip"),
  ("That's","Lock bar slides home through the point and clicks","lock bar slides and seats","cut"),
  ("signal","Signal head beside the track flips from red to green","lamp fades red to green, train headlight appears behind","cut"),
 ],[("That's","lock-click")]),
 ("S07_end","ending","Feel a quick sideways jolt on a train at a junction? That's a blade the width of your hand, handing your wheels to a new rail.",[
  ("Feel","Passenger view: coffee cup on a tray table sways as the window scene shifts sideways","cup sways, landscape slides across the window","cut"),
  ("That's","Under the floor, x-ray: wheels pass over the closed point at full speed","wheels roll through, blade glows red for a beat, then all fades","whip"),
 ],[("Feel","wheel-clack")]),
]
scenes, total_words = [], 0
print(f"{'shot':10} {'on':10} {'start':>6} {'dur':>5}")
t0 = 0.0
for sid, beat, nar, shots, sfx in SC:
    words = [w.lower() for w in W(nar)]
    idx, pos = [], 0
    for on, *_ in shots:
        k = words.index(on.lower(), pos); idx.append(k); pos = k + 1
    idx.append(len(words))
    out = []
    cut_idx = [idx[j] for j, sh in enumerate(shots) if sh[3]] + [len(words)]
    for i, (on, pic, motion, join) in enumerate(shots):
        nxt = min(c for c in cut_idx if c > idx[i]) if join else idx[i]
        dur = (nxt-idx[i]) / (176/60)
        flag = " <-- too short" if dur < 1 else (" <-- too long" if dur > 6 else (" needs motion" if dur > 3 and not motion else ""))
        print(f"{sid[:10]:10} {on:10} {t0+idx[i]/(176/60):6.1f} {dur:5.1f}{flag}")
        s = {"on": on, "picture": pic}
        if motion: s["motion"] = motion
        if join: s["join"] = join
        else: s["cut"] = False; s["reveal"] = True
        out.append(s)
    t0 += len(words)/(176/60); total_words += len(words)
    scenes.append({"id": sid, "beat": beat, "narration": nar, "emphasis": [], "visual": shots[0][1], "camera": "push/orbit inside each shot; no camera shake", "overlays": [], "shots": out, "sfx": [{"on": o, "sound": s} for o, s in sfx]})
doc = {"project": "009_rail_switch", "status": "draft_v1", "format": {"aspect": "9:16", "width": 1080, "height": 1920, "fps": 30},
       "voice": {"engine": "kokoro", "voice": "am_liam", "speed": 1.0},
       "palette": "rail-yard green + signal red on warm grey ballast; objects in natural colours",
       "renderer": "Remotion or HyperFrames, drawn in code (no Google Flow, owner 2026-12-17)",
       "scenes": scenes,
       "youtube": {"title": "Train Switch: 12 cm Steers 5,000 Tonnes", "description": "", "tags": []},
       "sfx_to_make": ["train-rumble", "switch-clunk", "wheel-clack", "flange-squeal", "lock-click"],
       "sources_checked": ["see research_notes.md"], "unverified": []}
json.dump(doc, open("scenes.json", "w", encoding="utf-8"), indent=2, ensure_ascii=False)
print(f"\n{total_words} words, about {total_words/(176/60):.0f} s at 176 wpm (+0.5 s cover card)")
