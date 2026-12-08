#!/usr/bin/env python3
"""
Place the whooshes and dings automatically (rule I5). Run after voice_gen.py, before the render.

Usage:
  python tools/place_sfx.py videos/NNN/audio/scenes_timed.json

Reads each scene's `shots` and word timings and writes `sfx_cues` into the same file. The Remotion
starter plays those cues. You only mark the shots:
  { "on": "valley", "picture": "...", "join": "whip" }       -> whoosh lands on "valley"
  { "on": "1,300",  "picture": "...", "reveal": true }       -> ding lands on "1,300"
Explicit scene `sfx` entries ({ "on": "word", "sound": "ding" }) are kept as extra requests.

Placement rules:
  - Each sound starts early so its loudest moment lands exactly on the word (PEAK below).
  - Whip: the big cinematic whoosh when the cut opens a new scene or follows a shot of 1 s or more;
    otherwise the short whoosh. A cut too early for the full lead-in starts the sound part-way in.
  - Ding: only on reveals, and sparingly: at most one per scene, at least 3 s apart, never on a
    question word, never within 0.3 s of a whoosh (the whoosh wins). A reveal with "ding": false stays silent.
  - A sound is cut short with a quick fade when the next sound of the same kind starts.
"""
import json, re, sys

FPS = 30
# Measured from remotion-starter/public/sfx: seconds from file start to the loudest point, and audible length.
SOUNDS = {
    "whoosh": {"peak": 0.85, "length": 1.40, "volume": 0.30},
    "whoosh-simple": {"peak": 0.15, "length": 0.35, "volume": 0.35},
    "ding": {"peak": 0.10, "length": 1.10, "volume": 0.25},
}
DING_GAP, CLEAR_OF_WHOOSH, BIG_AFTER, DINGS_PER_SCENE = 3.0, 0.3, 1.0, 1


def clean(w):
    return re.sub(r"[^\w']", "", w.lower())


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    path = sys.argv[1]
    spec = json.load(open(path, encoding="utf-8"))
    hits, missing, skipped_q = [], [], []  # hit: (time, sound, priority, label)
    prev_cut = None
    for s in spec["scenes"]:
        caps = s.get("captions", [])
        i = 0
        for n, shot in enumerate(s.get("shots", [])):
            target = clean(shot.get("on", ""))
            while i < len(caps) and clean(caps[i]["word"]) != target:
                i += 1
            if i == len(caps):
                missing.append(f"{s['id']}: '{shot.get('on')}'")
                break
            t = caps[i]["start"]
            if shot.get("join") == "whip":
                big = n == 0 or prev_cut is None or t - prev_cut >= BIG_AFTER
                hits.append((t, "whoosh" if big else "whoosh-simple", 0, f"{s['id']} whip on '{shot['on']}'"))
            if shot.get("reveal") and shot.get("ding", True):
                if caps[i]["word"].rstrip("\"'").endswith("?"):
                    skipped_q.append(f"{s['id']} reveal '{shot['on']}' (no ding on a question)")
                else:
                    hits.append((t, "ding", 1, f"{s['id']} reveal '{shot['on']}'"))
            if shot.get("cut", True):
                prev_cut = t
        for x in s.get("sfx", []):
            if not isinstance(x, dict) or x.get("sound") not in SOUNDS:
                continue
            w = next((c for c in caps if clean(c["word"]) == clean(x.get("on", ""))), None)
            if w is None:
                missing.append(f"{s['id']} sfx: '{x.get('on')}'")
            else:
                hits.append((w["start"], x["sound"], 0 if "whoosh" in x["sound"] else 1, f"{s['id']} sfx on '{x['on']}'"))

    hits.sort(key=lambda h: (h[0], h[2]))
    kept, dropped, last_ding, per_scene = [], list(skipped_q), -99.0, {}
    whooshes = [h[0] for h in hits if h[2] == 0]
    for h in hits:
        if any(k[0] == h[0] and k[1] == h[1] for k in kept):
            continue  # duplicate request
        if h[1] == "ding":
            if any(abs(h[0] - w) < CLEAR_OF_WHOOSH for w in whooshes):
                dropped.append(f"{h[3]} (too close to a whoosh)"); continue
            if h[0] - last_ding < DING_GAP:
                dropped.append(f"{h[3]} (ding less than {DING_GAP} s after the last)"); continue
            scene = h[3].split(" ")[0]
            if per_scene.get(scene, 0) >= DINGS_PER_SCENE:
                dropped.append(f"{h[3]} (scene already has a ding)"); continue
            per_scene[scene] = per_scene.get(scene, 0) + 1
            last_ding = h[0]
        kept.append(h)

    cues = []
    for t, sound, _, label in kept:
        info = SOUNDS[sound]
        start = t - info["peak"]
        offset = max(0.0, -start)
        start = max(0.0, start)
        length = info["length"] - offset
        kind = lambda name: "whoosh" if "whoosh" in name else name
        nxt = next((k[0] - SOUNDS[k[1]]["peak"] for k in kept if k[0] > t and kind(k[1]) == kind(sound)), None)
        if nxt is not None and nxt - start < length:
            length = max(0.1, nxt - start)
        cues.append({"at": round(start, 3), "hit": round(t, 3), "sound": sound, "from": round(offset, 3),
                     "duration": round(length, 3), "volume": info["volume"], "label": label,
                     "frame": round(start * FPS), "from_frame": round(offset * FPS), "frames": max(3, round(length * FPS))})
    spec["sfx_cues"] = cues
    json.dump(spec, open(path, "w", encoding="utf-8"), indent=2, ensure_ascii=False)

    for c in cues:
        print(f"{c['hit']:7.2f}s  {c['sound']:<14} starts {c['at']:.2f}s  plays {c['duration']:.2f}s  {c['label']}")
    for d in dropped:
        print("skipped:", d)
    for m in missing:
        print("NOT FOUND:", m)
    print(f"{len(cues)} SFX cues written to {path}")
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
