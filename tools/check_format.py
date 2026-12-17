#!/usr/bin/env python3
"""
Shorts format check (CHANNEL_RULES section I, templates/shorts_format.md).

Usage:
  python tools/check_format.py videos/NNN/audio/scenes_timed.json

Reads the timed scenes (after voice_gen.py) and FAILS (exit code 1) if:
  - the narration does not start within 0.5 s, or no question ending in "?" is finished by 9 s
  - a scene has no shots, or a shot's trigger word ("on") is not found in that scene's words
  - a shot is shorter than 1.0 s or longer than 6.0 s, or a shot over 3.0 s has no "motion" field
    saying what keeps moving inside it (rule I2, changed 2026-12-17: motion sets the pace, not cuts)
    (shots with "cut": false are reveals inside the current shot and do not count as cuts)
  - shots are marked but tools/place_sfx.py has not been run (no sfx_cues), or a cut has no whoosh (rule J11)
  - the voice is not a US English Kokoro voice (am_* / af_*)
Warnings (not failures): no prop or tool sound placed in the whole video (rule J11).
Times are narration times; the 0.5 s cover card (D6) is not counted.
"""
import json, re, sys

HOOK_START, QUESTION_BY = 0.5, 9.0
MIN_SHOT, MAX_SHOT, STILL_MAX = 1.0, 6.0, 3.0


def clean(w):
    return re.sub(r"[^\w']", "", w.lower())


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    spec = json.load(open(sys.argv[1], encoding="utf-8"))
    scenes = spec["scenes"]
    problems, warnings, cuts = [], [], []
    starts = {}  # cut time -> (scene id, shot)

    voice = spec.get("voice", {}).get("voice", "am_liam")
    recorded = spec.get("voice", {}).get("engine") == "recorded"  # owner-supplied narration
    if not recorded and not re.match(r"a[mf]_", voice):
        problems.append(f"voice '{voice}' is not US English (use am_liam)")

    words = [w for s in scenes for w in s.get("captions", [])]
    if not words:
        problems.append("no word timings; run tools/voice_gen.py first")
    else:
        if words[0]["start"] > HOOK_START:
            problems.append(f"narration starts at {words[0]['start']:.2f} s; the hook must start within {HOOK_START} s")
        q = next((w for w in words if w["word"].rstrip('"\'').endswith("?")), None)
        if q is None or q["end"] > QUESTION_BY:
            where = "none found" if q is None else f"first one ends at {q['end']:.2f} s"
            problems.append(f"hook question must be spoken by {QUESTION_BY} s ({where})")

    for s in scenes:
        caps = s.get("captions", [])
        shots = s.get("shots", [])
        if not shots:
            problems.append(f"{s['id']}: no shots listed")
            continue
        i = 0
        for shot in shots:
            target = clean(shot.get("on", ""))
            while i < len(caps) and clean(caps[i]["word"]) != target:
                i += 1
            if i == len(caps):
                problems.append(f"{s['id']}: shot trigger '{shot.get('on')}' not found (in order) in the narration")
                break
            if shot.get("cut", True):
                cuts.append((caps[i]["start"], s["id"], shot.get("on"), shot.get("whoosh", True)))
                starts[round(caps[i]["start"], 3)] = (s["id"], shot)

    if words and cuts:
        end = words[-1]["end"]
        times = sorted({round(t, 3) for t, *_ in cuts} | {round(words[0]["start"], 3)})
        times.append(end)
        gaps = [(b - a, a) for a, b in zip(times, times[1:])]
        for g, at in gaps:
            sid, shot = starts.get(at, ("?", {}))
            if g > MAX_SHOT:
                problems.append(f"shot from {at:.2f} s lasts {g:.2f} s (max {MAX_SHOT} s)")
            elif g > STILL_MAX and not str(shot.get("motion", "")).strip():
                problems.append(f"{sid}: shot on '{shot.get('on')}' lasts {g:.2f} s; over {STILL_MAX} s it needs a \"motion\" field "
                                "(what keeps moving inside it), or split it")
            elif g < MIN_SHOT:
                problems.append(f"shot from {at:.2f} s lasts only {g:.2f} s (min {MIN_SHOT} s); merge it or make it a reveal (cut: false)")
        avg = (end - times[0]) / (len(times) - 1)
        print(f"{len(times) - 1} pictures over {end - times[0]:.1f} s, average {avg:.2f} s")

    if cuts and "sfx_cues" not in spec:
        problems.append("no sfx_cues: run python tools/place_sfx.py on this file")
    elif cuts:
        whooshes = [c["hit"] for c in spec["sfx_cues"] if "whoosh" in c["sound"]]
        for t, sid, on, wants in sorted(cuts)[1:]:  # the very first frame gets none
            if wants and not any(abs(h - t) < 0.06 for h in whooshes):
                problems.append(f"{sid}: the cut on '{on}' ({t:.2f} s) has no whoosh; re-run tools/place_sfx.py")
        if all("whoosh" in c["sound"] for c in spec["sfx_cues"]):
            warnings.append("no prop or tool sound placed (rule J11): add `sfx` entries such as { \"on\": \"drilling\", \"sound\": \"drill\" }")

    for w in warnings:
        print("warning:", w)
    if problems:
        print("FORMAT CHECK FAILED:")
        for p in problems:
            print(" -", p)
        return 1
    print("FORMAT CHECK PASSED.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
