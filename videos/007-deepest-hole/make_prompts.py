import json, os
here = os.path.dirname(os.path.abspath(__file__))
beats = json.load(open(os.path.join(here, "timing.json"), encoding="utf-8"))["beats"]
STYLE = ("Bold flat cartoon illustration, very thick black outlines, a few large simple shapes, very little small detail, "
         "flat colours with a single hard shadow, high contrast, natural real-world colours on objects, deep plum-purple sky or background "
         "with bright mustard-yellow accents. Not photorealistic, not 3D. Wide 16:9 landscape, bottom fifth simple. "
         "No text, no numbers, no labels, no logos, no flags. Subject: ")
CAP = "a small round rusty steel cap with heavy bolts on a cracked concrete slab"
TOWER = "a tall grey enclosed drilling tower with square industrial buildings"
BIT = "a chunky steel drill bit with three toothed cone wheels"
S = [
 f"{CAP}, in a snowy Arctic ruin of broken concrete",
 f"a cutaway: {CAP} on the surface and a very thin dark shaft going straight down through brown and grey rock layers",
 f"a giant close-up of {CAP} next to a short wooden school ruler with no markings, showing the hole is narrower than the ruler",
 "a cutaway of the Earth with a very long thin shaft, and a huge snowy mountain turned to sit inside the depth beside it",
 "a tiny mountain peak far below the surface line in a deep cutaway, and simple faceless workers in hard hats looking down the shaft",
 f"{TOWER} under a polar night sky, and {BIT} resting against solid grey rock in the foreground",
 "a chain of large interlocked steel links dangling down a dark shaft",
 "planet Earth sliced in half like a fruit, showing a thin brown crust",
 "planet Earth sliced in half showing crust, thick orange mantle and bright yellow core",
 "earthquake waves as curved yellow rings travelling through a sliced planet Earth, simple seismograph machines on top",
 "a hand knocking on a thick brick wall with curved sound rings",
 "a thick closed brick wall with a single large yellow question mark shape made of light behind it",
 "simple faceless engineers in hard hats beside an early drilling rig on frozen ground",
 "a stylised map view of a northern peninsula with rocky tundra, snow and very old striped rock, under an aurora",
 "a deep cutaway showing a short shaft stopping high above a glowing orange mantle far below",
 "an empty workshop bench with engineers' blueprints showing a drilling machine drawn as simple shapes, a mustard-yellow lamp",
 "a simple cordless hand drill boring into a wooden block, large and centred",
 f"a surface oil rig cutaway: a motor at the top turning a long silver-grey pipe with {BIT} at the bottom",
 "a very long silver-grey pipe running down a winding shaft, scraping against rough rock walls with yellow sparks",
 "a long silver-grey pipe twisted like a wrung wet towel",
 "a twisted silver-grey pipe cracking and snapping apart with a sharp yellow burst",
 f"a cutaway of the bottom of a shaft: thick brown mud flowing around a cylindrical motor attached above {BIT}",
 "a cutaway of a long pipe with thick brown mud arrows rushing down inside it into a turbine with curved blades",
 "a wooden water mill wheel turned by rushing water",
 f"a cutaway of a turbodrill: a still grey outer pipe, turbine blades inside, only {BIT} spinning with yellow motion arcs",
 "a cutaway shaft with mud flowing up outside the pipe carrying grey rock chips to the surface",
 "one bright broken gear beside a much larger dark broken gear",
 "a very long pipe hanging down a deep shaft from a tower, stretched tight",
 "a chain of simple faceless cartoon people hanging hand to hand from a cliff ledge",
 "close view of the top person on a cliff ledge straining to hold a long chain of hanging people, fingers slipping",
 "a heavy steel pipe section on a giant weighing scale tipping far down",
 "a silver-grey pipe stretching and tearing apart near the top under its own weight",
 "a very thick heavy steel pipe section crushing a weighing scale",
 "a row of shiny pale silver aluminium drill pipe sections stacked in a workshop",
 "an aircraft made of pale silver metal flying beside an aluminium pipe section",
 f"{BIT} with its teeth completely worn flat",
 f"{BIT} grinding into very hard dark granite with yellow sparks",
 "a workbench with a hand drill and a small drill bit being swapped, a deep shaft visible beside it",
 "a very deep cutaway with a tiny worn drill bit far at the bottom of a long pipe, tower tiny at the top",
 "inside a drilling tower: a crane hook lifting a long pipe section out of the hole while simple faceless workers unscrew the joint",
 f"a long rack of many stacked pipe sections beside the hole, a worker fitting a new {BIT}",
 "pipe sections being screwed back together one by one and lowered into the hole",
 "a large hourglass with most of the sand used up, pipe sections on one side and a small pile of rock chips on the other",
 "a worker holding up a surprising cylinder of rock core with puzzled posture",
 "scientists at a desk with a large layered rock diagram and curved wave lines bending at one level",
 "a clean cutaway with a pink speckled granite layer on top and a solid black basalt layer underneath",
 f"{BIT} at the bottom of a shaft still cutting into pink speckled granite, no black layer anywhere",
 "a cylinder of grey speckled rock core squeezed by two large arrows of pressure with a glowing orange base",
 "a rock core sample cracked open showing blue water drops, a surprised worker's gloved hand holding it",
 "a deep cutaway with blue water trapped in cracks inside rock under a solid darker rock lid",
 "a huge magnified slice of rock showing small round fossil shells of ancient sea plankton",
 "an ancient prehistoric sea with tiny round plankton, seen through a round magnifying glass",
 "a deep cutaway with the drill far down and happy faceless workers cheering at the tower on top",
 "a deep cutaway with the drill close to a bright yellow target line, a dark storm cloud gathering over the tower",
 "a very long thin silver thread-like drill string going down a slightly crooked shaft",
 "a cutaway of tilted rock layers with a drill shaft bending sideways as it passes a soft layer",
 "close view of a bent pipe rubbing hard against the outer curve of a shaft wall with yellow sparks",
 "a drill pipe snapped in two deep inside a crooked shaft with a yellow burst",
 f"a lost broken section of pipe with {BIT} stuck alone at the bottom of a dark shaft",
 "a cutaway where the lower part of the shaft is crossed out by rubble and abandoned",
 "a cutaway showing a new side branch starting from halfway up a shaft and curving downward",
 "a drill working its way down a new branch beside the old abandoned one",
 "a deep cutaway with the drill at its deepest point, a mustard-yellow glow at the very bottom",
 "a cutaway where rock layers glow warmer from brown at the top to deep orange at the bottom",
 "a large kettle of boiling water with steam beside a glowing thermometer with no markings",
 "a cutaway of a kitchen oven glowing hot with a rock inside",
 "a deeper extension of a shaft drawn as dashed outline going into bright red-hot rock",
 f"a glowing red-hot {BIT} and a smoking motor seal and a softening silver pipe",
 "rock layers around a shaft glowing and softening, edges sagging",
 "a brick wall on one side and a lump of thick stretchy putty on the other",
 "a lump of grey putty with a round hole slowly closing as a rod is pulled out",
 "the bottom of a glowing shaft squeezing inward as a pipe is withdrawn",
 "four panels side by side: a snapped pipe, a motor at the bottom, a heavy pipe and a light silver pipe",
 "three panels side by side: a worn drill bit, a crooked shaft, a broken pipe",
 "a deep shaft with heat glowing stronger and stronger toward the bottom",
 "a thermometer glowing hot beside a shaft, and a question shape of light above the surface",
 "a few coins and banknotes with no markings draining down a hole beside a drilling tower",
 "trays of labelled-free rock samples and dusty measuring instruments, then an empty oil barrel",
 f"{TOWER} being dismantled, standing empty and silent",
 f"abandoned broken concrete buildings in snow around {CAP}",
 "a cartoon microphone being lowered into a dark hole with spooky exaggerated red shadows",
 f"{CAP} sitting quietly in daylight, a torn spooky paper ghost cut-out lying beside it",
 "a car driving along a long straight road seen from the side under a big sky",
 "planet Earth sliced in half with a very long arrow of light from surface to the bright core",
 "planet Earth sliced in half with a tiny barely visible needle scratch at the top of the crust",
 "a big red apple with an unbroken skin beside a small space probe flying past distant planets",
 f"{CAP} in soft evening light, a simple faceless person in a parka about to step over it",
]
assert len(S) == len(beats), (len(S), len(beats))
with open(os.path.join(here, "image_prompts.md"), "w", encoding="utf-8") as f:
    f.write("# 007 image prompts (Google Flow, 16:9)\n\n## Style block (start every prompt with this)\n\n" + STYLE + "\n\n## One picture per moment\n\n| # | Starts | Narration | Subject |\n|---|---|---|---|\n")
    for n, (b, s) in enumerate(zip(beats, S)):
        f.write(f"| {n} | {int(b['start']//60)}:{int(b['start']%60):02d} | {b['text']} | {s} |\n")
json.dump({"style": STYLE, "subjects": S}, open(os.path.join(here, "prompts.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(len(S), "prompts")
for n in [0, 8, 14, 19, 24, 39, 45, 56, 68, 85]:
    print(f"--- {n}: {STYLE}{S[n]}")
