import json
S=[
("S01_hook","hook","If a submarine starts sinking deeper than its hull can take, the fix seems obvious. Blow the water out of the tanks and float back up, right?",
 ["deeper","obvious","float"],"3D: low-poly submarine sinking slowly through a navy gradient; a coral depth needle on a 2D gauge at the right edge (inside the safe 85% width) creeps down.","Slow 3D orbit, slight downward drift with the sub.",["depth gauge"],["low hull groan","bubbles"]),
("S02_setup","setup","That's exactly what one crew tried in 1963, and it didn't work. To see why, start with the water itself.",
 ["1963","didn't"],"2D: a paper-thin date card '1963' slides in, then the sub fades to a silhouette and the camera dives past it into open water.","Push down through the frame.",["1963"],["sonar ping"]),
("S03_pressure","naive fix fails: scale","Every ten metres down, the sea adds the weight of a whole extra sky of air pressing on you.",
 ["ten","extra sky"],"2D depth ruler on the left; at each 10 m tick a new translucent 'sky slab' stacks on top of a small cube. Counter: 1 atm, 2 atm, 3 atm...","Fixed, ruler scrolls up as we go deeper.",["+1 atm every 10 m"],["soft tick per slab"]),
("S04_picture","number to picture","At three hundred metres, every postcard-sized patch of hull is holding up about the weight of three cars.",
 ["postcard","three cars"],"3D hull section (rotating ring); a coral postcard rectangle glows on its skin; three simple low-poly cars stack on top of it.","Orbit 30 degrees, then hold.",["300 m","≈ 31 atm"],["thud x3"]),
("S05_tanks","how it normally works","A submarine floats or sinks using ballast tanks. Fill them with seawater and it gets heavy. Push the water out with compressed air and it gets light again.",
 ["ballast tanks","heavy","light"],"2D cutaway side view of the hull: outer tanks fill blue (sub dips), then air bottles push the blue out (sub rises). Generic layout.","Fixed cutaway.",["BALLAST TANKS","AIR"],["water rush","air hiss"]),
("S06_limit","the real limit","But the hull has a limit. Engineers test it to a depth they trust, and they keep a safety margin below that. Past the margin, the hull doesn't dent slowly. It holds, and holds, and then it gives way all at once.",
 ["limit","margin","all at once"],"2D depth scale with two lines: TEST DEPTH (coral) and a hatched SAFETY MARGIN band below. Then 3D ring section under pressure arrows: holds still... then snaps into a buckled shape in a few frames (generic).","Hold on the ring, sudden tiny shake on buckle.",["TEST DEPTH","SAFETY MARGIN","generic"],["creak","sharp crack"]),
("S07_thresher","real case","On the tenth of April, 1963, the nuclear submarine Thresher was on a deep test dive in the North Atlantic.",
 ["Thresher","test dive"],"Paper-style map of the North Atlantic (no logos), small generic attack-sub silhouette with no hull number, a support ship silhouette on the surface.","Slow zoom onto the dive spot.",["USS THRESHER","10 APRIL 1963"],["calm sea"]),
("S08_leak","real case","Investigators believed a pipe joint gave way and let seawater in. So the crew did the obvious thing and blew the tanks.",
 ["pipe joint","blew the tanks"],"2D cutaway: a small joint in an inside pipe sprays water. Then valve handles turn and arrows show air heading to the tanks.","Quick cut from joint close-up to whole cutaway.",["PIPE JOINT"],["spray","valve clunk"]),
("S09_ice","surprising danger","Watch the air lines. Air rushing out of a high-pressure tank gets very cold, very fast. Inside the pipes sat small filters called strainers, and any moisture in that air froze on them.",
 ["air lines","cold","strainers","froze"],"Macro 2D zoom into one air pipe: fast blue air particles, a mesh strainer, frost crystals growing on the mesh. Temperature arrow drops.","Zoom from cutaway into the pipe.",["STRAINER","ICE","simplified"],["hiss","crackle of frost"]),
("S10_choke","surprising danger","Investigators believe that ice choked the flow. The tanks barely emptied, and Thresher kept sinking past her test depth.",
 ["choked","kept sinking"],"Air particles slow to a trickle behind the iced strainer. Cut to depth scale: sub icon slides past the TEST DEPTH line into the margin band.","Split screen: pipe top half, depth scale bottom half (keep bottom 25% clear).",["TEST DEPTH"],["air trickle","low groan"]),
("S11_loss","consequence","All 129 people aboard were lost. Later, a full-pressure blow test on her sister ship failed the same way.",
 ["129"],"Quiet, respectful: the depth scale fades to dark; 129 small dots appear as a calm grid (no faces). Then a dockside sister-ship silhouette with a red 'BLOW TEST: FAILED' stamp.","Very slow fade, no shake.",["129","BLOW TEST: FAILED"],["music dips"]),
("S12_fix","what changed","The emergency blow had never been tested at full power from that depth. So the Navy started a program called SUBSAFE. Now the air has to be dried, and the emergency blow must work at every depth.",
 ["never been tested","SUBSAFE","every depth"],"Blueprint-style checklist card ticks on: DRY AIR, BLOW WORKS AT EVERY DEPTH. Air pipe from S09 shown again, now frost-free with a dryer box.","Fixed, checklist ticks on spoken words.",["SUBSAFE","DRY AIR","EVERY DEPTH"],["tick sounds"]),
("S13_result","what changed","Since then, no submarine certified under that program has been lost.",
 ["no submarine"],"3D sub rises smoothly through the gradient toward light; depth gauge needle climbs back up.","Orbit up with the sub.",[],["bubbles rising"]),
("S14_ending","ending","So the scariest part of the deep isn't the crushing water. It's trusting a rescue plan that nobody has tried under real pressure.",
 ["scariest","nobody has tried"],"Sub surfaces; frame splits: left the frozen strainer, right the dry one. Final line holds on the dry strainer.","Gentle pull-out.",[],["surface splash","music resolves"]),
]
scenes=[dict(id=i,beat=b,narration=n,emphasis=e,visual=v,camera=c,overlays=o,sfx=x) for i,b,n,e,v,c,o,x in S]
doc={"project":"002-submarine-too-deep","status":"script_approved_2026-12-02",
"format":{"aspect":"9:16","width":1080,"height":1920,"fps":30},
"voice":{"engine":"kokoro","voice":"am_liam","speed":1.0},
"style":{"structure":"naive fix on an extreme case","look":"3D + 2D mix: low-poly 3D submarine and hull ring (@remotion/three) with flat 2D depth scales, cutaways and a macro pipe view. 2D-only fallback planned.",
 "palette":"deep navy gradient (darker with depth), coral orange for key parts and warnings, pale cyan for water/air, frost white for ice",
 "captions":{"position":"upper third","mode":"word-by-word","emphasis":"coral on listed key words"},
 "audio":{"music":"tense, low bed, continuous","loudness":"-16 LUFS"}},
"scenes":scenes,
"youtube":{"title":"","description":"","tags":[]},
"sources_checked":["see research_notes.md #1-#6"],
"unverified":["Thresher test depth number (not used in script)"]}
json.dump(doc,open("scenes.json","w",encoding="utf-8"),indent=2,ensure_ascii=False)
txt="\n\n".join(f"[{k+1}] {s['narration']}" for k,s in enumerate(scenes))
full=" ".join(s['narration'] for s in scenes)
open("voiceover_script.txt","w",encoding="utf-8").write(txt+"\n\nFull text:\n\n"+full+"\n")
import re
w=len(full.split()); print("words",w,"sec@190",round(w/190*60))
for s in scenes:
  for sent in re.split(r'(?<=[.?!])\s+',s['narration']):
    if len(sent.split())<=3: print("SHORT:",s['id'],sent)
