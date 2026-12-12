# Builds shots (cuts + reveals) for scenes_timed.json: a cut about every 2.2 s on a phrase start, views cycled per scene.
import json, re, sys
P = "audio/scenes_timed.json"
d = json.load(open(P, encoding="utf-8"))
cl = lambda w: re.sub(r"[^\w']", "", w.lower())
scenes = d["scenes"]
for si, s in enumerate(scenes):
    caps = s["captions"]
    end = scenes[si + 1]["captions"][0]["start"] if si + 1 < len(scenes) else caps[-1]["end"]
    cuts = [0]
    last = caps[0]["start"]
    prev = 0
    for i in range(1, len(caps)):
        t = caps[i]["start"]
        if end - t < 1.2: break
        phrase = caps[i - 1]["word"][-1] in ",.?!"
        gap = t - last
        uniq = all(cl(caps[k]["word"]) != cl(caps[i]["word"]) for k in range(prev, i))
        if uniq and ((gap >= 1.8 and phrase) or gap >= 2.05):
            cuts.append(i); last = t; prev = i
    # split any gap over 2.9 s at the unique word nearest its middle
    changed = True
    while changed:
        changed = False
        ts = [caps[c]["start"] for c in cuts] + [end]
        for a in range(len(cuts)):
            if ts[a + 1] - ts[a] > 2.9:
                lo = cuts[a]
                best = None
                for i in range(lo + 1, len(caps)):
                    t = caps[i]["start"]
                    if t - ts[a] < 1.0 or ts[a + 1] - t < 1.0: continue
                    if any(cl(caps[k]["word"]) == cl(caps[i]["word"]) for k in range(lo, i)): continue
                    if best is None or abs(t - (ts[a] + ts[a + 1]) / 2) < abs(caps[best]["start"] - (ts[a] + ts[a + 1]) / 2): best = i
                if best is not None:
                    cuts.append(best); cuts.sort(); changed = True; break
    ev = [(i, "cut") for i in cuts]
    for o in s["overlays"]:
        if o["kind"] in ("sticker", "pill", "gauge"):
            j = next(k for k, c in enumerate(caps) if cl(c["word"]) == cl(o["on"]))
            ev.append((j, "reveal"))
    ev.sort(key=lambda e: (e[0], e[1] != "cut"))
    ev = [e for n, e in enumerate(ev) if n == 0 or e != ev[n-1]]
    shots, vi = [], 0
    for i, kind in ev:
        sh = {"on": caps[i]["word"], "t": round(caps[i]["start"], 3)}
        if kind == "cut":
            sh["picture"] = s["views"][vi % len(s["views"])]; sh["view"] = sh["picture"]; vi += 1
            sh["join"] = "whip" if (i == 0 or (i - 1 < len(caps) and caps[i-1]["word"][-1] in ".?!")) and vi > 1 or i == 0 and si > 0 else "cut"
        else:
            sh.update({"picture": "label/counter reveal", "cut": False, "reveal": True})
        shots.append(sh)
    s["shots"] = shots
    # verify in-order first-occurrence matching like check_format
    k = 0
    for sh in shots:
        t = cl(sh["on"])
        while k < len(caps) and cl(caps[k]["word"]) != t: k += 1
        assert k < len(caps) and abs(caps[k]["start"] - sh["t"]) < 0.01, (s["id"], sh["on"], sh["t"])
json.dump(d, open(P, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print("ok", sum(len([x for x in s["shots"] if x.get("cut", True)]) for s in scenes), "cuts")
