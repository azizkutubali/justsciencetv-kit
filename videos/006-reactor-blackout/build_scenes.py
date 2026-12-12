"""Build scenes.json for 006 from the shot table in script.md."""
import json, os, re
here = os.path.dirname(os.path.abspath(__file__))
rows = {}
for l in open(os.path.join(here, "script.md"), encoding="utf-8"):
    if re.match(r"\| \d+ \|", l):
        c = [x.strip() for x in l.split("|")[1:-1]]
        rows[int(c[0])] = dict(text=c[1], picture=c[2], camera=c[3], join=c[4])
scenes = [("S01_hook", "hook", 1, 4), ("S02_heat", "heat", 5, 9), ("S03_cooling", "cooling", 10, 15),
          ("S04_headfake", "head_fake", 16, 21), ("S05_flood", "flood", 22, 24),
          ("S06_hydrogen", "hydrogen", 25, 30), ("S07_survivor", "surprise", 31, 33),
          ("S08_passive", "payoff", 34, 38)]
reveals = {8: "two", 20: "fifteen", 32: "air,", 38: "pump"}
extra_cuts = {17: ("Japan's", "Close on the plant at the water's edge", "Push in from the sea"),
              9: ("all", "The whole wall of kettles boils over", "Shake with the steam"),
              30: ("tore", "Debris flying past the lens", "Fast push through the debris"),
              6: ("breaking", "One atom splits again, a spark flies", "Punch in"),
              7: ("six", "Gauge needle settling at six", "Push in on the number"),
              14: ("wake", "Smoke puffs from the exhaust stacks", "Tilt up the stacks"),
              18: ("exactly", "Close on a green status lamp", "Snap zoom"),
              19: ("sea", "Dark water filling the frame", "Low push over the water"),
              24: ("cooling", "A pump stops turning", "Push in on the stopped pump")}
out = []
for sid, beat, a, b in scenes:
    shots = []
    words = " ".join(rows[n]["text"] for n in range(a, b + 1)).split()
    clean = lambda w: re.sub(r"[^\w']", "", w.lower())
    pos, start = -1, 0

    def pick(lo, hi):
        """First word in words[lo:hi] that the tools' in-order matcher will land on exactly."""
        for j in range(max(lo, pos + 1), hi):
            if next(k for k in range(max(pos, 0), len(words)) if clean(words[k]) == clean(words[j])) == j:
                return j
        raise SystemExit("no unique trigger in " + " ".join(words[lo:hi]))

    for n in range(a, b + 1):
        r = rows[n]
        end = start + len(r["text"].split())
        pos = pick(start, end)
        shots.append({"on": words[pos], "picture": r["picture"].replace(" (ding)", ""),
                      "camera": r["camera"], "join": r["join"]})
        if n in extra_cuts:
            word, picture, camera = extra_cuts[n]
            pos = pick(words.index(word, start), end)
            shots.append({"on": words[pos], "picture": picture, "camera": camera, "join": "cut"})
        if n in reveals:
            pos = pick(words.index(reveals[n], start), end)
            shots.append({"on": words[pos], "picture": "reveal inside the shot", "cut": False, "reveal": True})
        start = end
    out.append({"id": sid, "beat": beat, "narration": " ".join(rows[n]["text"] for n in range(a, b + 1)),
                "emphasis": [], "visual": rows[a]["picture"], "camera": rows[a]["camera"], "overlays": [],
                "shots": shots, "sfx": []})
# the "200 MW" reveal is its own picture, so that line does not run past 3 s
for sc in out:
    for sh in sc["shots"]:
        if sc["id"] == "S02_heat" and sh.get("reveal") and sh["on"] == "two":
            sh.update(cut=True, picture="200 MW lights a whole town's worth of roofs", camera="Snap pull-out", join="cut")
spec = {"project": "006_reactor_blackout", "status": "approved_script_v2",
        "format": {"aspect": "9:16", "width": 1080, "height": 1920, "fps": 30},
        "voice": {"engine": "kokoro", "voice": "am_liam", "speed": 1.0}, "scenes": out,
        "youtube": {"title": "The Reactor Is Off. Why Can It Melt?", "description": "", "tags": []},
        "sources_checked": ["see research_notes.md"], "unverified": []}
# Lively delivery (owner picked sample B): sentence number -> (spoken text or None, speed, pause after)
D = {1: ("A nuclear plant just lost outside power!", 1.12, .10), 2: (None, 1.05, .08), 3: (None, 1.10, .35),
     4: ("So why... can the fuel still melt?", .98, .45), 5: (None, 1.02, .15), 6: (None, 1.10, .10),
     7: ("At first, that makes six percent of full power!", 1.02, .18), 8: (None, 1.0, .25),
     9: ("That is a hundred thousand kettles, all boiling!", 1.10, .25), 10: (None, 1.08, .10),
     11: ("If it stops... the water boils away.", 1.02, .20), 12: (None, 1.10, .08),
     13: ("And the electricity has just gone!", 1.02, .30), 14: (None, 1.12, .10),
     15: ("Within seconds, the pumps are spinning again!", 1.12, .35),
     16: ("So... is the problem finally solved?", .95, .40), 17: (None, 1.10, .10),
     18: ("Its diesels started, exactly as designed.", 1.12, .45),
     19: ("Then, within an hour... the sea arrived.", .94, .30),
     20: ("The wave stood about fifteen meters high!", 1.02, .10),
     21: ("It poured straight over the sea wall!", 1.15, .20), 22: (None, 1.05, .08), 23: (None, 1.10, .10),
     24: ("Water filled the rooms... and cooling stopped.", .98, .30), 25: (None, 1.05, .10),
     26: (None, 1.10, .08), 27: (None, 1.05, .10), 28: (None, 1.08, .20),
     29: ("The reactors had already shut down...", .96, .35),
     30: ("Hydrogen explosions tore the buildings open!", 1.08, .40),
     31: ("But one diesel generator... kept running.", .98, .25), 32: (None, 1.08, .10),
     33: ("It alone kept two reactors safe!", 1.05, .30), 34: (None, 1.08, .10), 35: (None, 1.08, .10),
     36: (None, 1.10, .08), 37: ("That holds for three full days!", 1.05, .40),
     38: ("The safest backup pump... is no pump at all.", .94, .20)}
spec["delivery"] = {rows[n]["text"]: {**({"say": say} if say else {}), "speed": sp, "pause": pa}
                    for n, (say, sp, pa) in D.items()}
spec["voice"]["polish"] = True
# pacing.json (from match_pacing.py, the owner's reference audio) replaces sample B's speeds, pauses and "!" marks
if os.path.exists(os.path.join(here, "pacing.json")):
    spec["delivery"] = json.load(open(os.path.join(here, "pacing.json"), encoding="utf-8"))
json.dump(spec, open(os.path.join(here, "scenes.json"), "w", encoding="utf-8"), indent=2, ensure_ascii=False)
print(len(rows), "shots,", len(out), "scenes")
