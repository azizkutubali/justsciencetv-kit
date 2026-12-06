"""TEMPORARY timings (2.5 words/s) so drawings can be built before the real voiceover.
Real run replaces remotion/src/scenes.json with audio/scenes_timed.json. Output: remotion/src/scenes.json"""
import json, os
here = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(here, "scenes.json")))
t = 0.2; WPS = 2.5
for s in d["scenes"]:
    words = s["narration"].split(); caps = []
    for w in words:
        caps.append({"word": w, "start": round(t, 3), "end": round(t + 1 / WPS, 3), "bold": False}); t += 1 / WPS
    s.update(start=caps[0]["start"], end=round(t, 3), duration=round(t - caps[0]["start"], 3), word_count=len(words), captions=caps)
    t += 0.5
d["sync_note"] = "PLACEHOLDER timings, not real audio"
json.dump(d, open(os.path.join(here, "remotion/src/scenes.json"), "w"), indent=1)
print("total", round(t, 1), "s")
