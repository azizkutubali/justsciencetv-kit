#!/usr/bin/env python3
"""
Place the SFX automatically (rule J11). Run after voice_gen.py, before the render.

Usage:
  python tools/place_sfx.py videos/NNN/audio/scenes_timed.json

Reads each scene's `shots` and word timings and writes `sfx_cues` into the same file. The Remotion
starter plays those cues. You only mark the shots and list any prop sounds:
  { "on": "valley", "picture": "..." }                        -> whoosh lands on "valley" (every cut gets one)
  { "on": "1,300",  "picture": "...", "cut": false, "reveal": true }  -> no cut, no sound
  { "on": "word", "picture": "...", "whoosh": false }         -> a cut that stays silent
  scene "sfx": [ { "on": "drilling", "sound": "drill" } ]     -> prop or tool sound starts on "drilling"

Placement rules:
  - Whoosh on every scene or frame change (every cut), except the very first frame of the video.
    Big whoosh when the cut opens a scene or follows a shot of 1 s or more, short whoosh otherwise.
  - No dings (retired 2026-12-15). A "ding" request in `sfx` is skipped with a message.
  - Prop sounds: any file `remotion-starter/public/sfx/<sound>.mp3` (or .wav). Its start is measured, so
    the first audible moment lands on the word. Optional "volume" per entry (default 0.25, below the voice).
  - Each whoosh starts early so its loudest moment lands exactly on the word. A cut too early for the
    full lead-in starts the sound part-way in. A sound is cut short with a quick fade when the next sound
    of the same kind starts.
"""
import json, os, re, subprocess, sys

FPS = 30
HERE = os.path.dirname(os.path.abspath(__file__))
SFX_DIR = os.path.join(HERE, "..", "remotion-starter", "public", "sfx")
# Measured from remotion-starter/public/sfx: seconds from file start to the loudest point, and audible length.
SOUNDS = {
    "whoosh": {"peak": 0.85, "length": 1.40, "volume": 0.30},
    "whoosh-simple": {"peak": 0.15, "length": 0.35, "volume": 0.35},
}
BIG_AFTER, PROP_VOLUME = 1.0, 0.25
_cache = {}


def clean(w):
    return re.sub(r"[^\w']", "", w.lower())


def prop_info(name):
    """Measure a prop sound file: where it first becomes audible, and how long it is. None if there is no such file."""
    if name in _cache:
        return _cache[name]
    info = None
    for ext in (".mp3", ".wav"):
        f = os.path.join(SFX_DIR, name + ext)
        if os.path.exists(f):
            try:
                length = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                                              capture_output=True, text=True).stdout.strip())
                out = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "silencedetect=noise=-35dB:d=0.03", "-f", "null", "-"],
                                     capture_output=True, text=True).stderr
                m = re.search(r"silence_start: 0(?:\.0+)?\b.*?silence_end: ([\d.]+)", out.replace("\n", " "))
                onset = float(m.group(1)) if m else 0.0
                info = {"peak": onset, "length": max(0.1, length - onset), "volume": PROP_VOLUME}
            except (OSError, ValueError):
                info = None
            break
    _cache[name] = info
    return info


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    path = sys.argv[1]
    spec = json.load(open(path, encoding="utf-8"))
    hits, missing, notes = [], [], []  # hit: (time, sound, priority, label, volume or None)
    prev_cut, first = None, True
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
            if shot.get("cut", True):
                if not first and shot.get("whoosh", True):
                    big = n == 0 or prev_cut is None or t - prev_cut >= BIG_AFTER
                    hits.append((t, "whoosh" if big else "whoosh-simple", 0, f"{s['id']} cut on '{shot['on']}'", None))
                first = False
                prev_cut = t
        for x in s.get("sfx", []):
            if not isinstance(x, dict):
                continue
            name = x.get("sound")
            if name == "ding":
                notes.append(f"{s['id']} sfx on '{x.get('on')}': dings are retired (rule J11)")
                continue
            info = SOUNDS.get(name) or prop_info(name)
            if info is None:
                notes.append(f"{s['id']} sfx '{name}': no file {name}.mp3 in remotion-starter/public/sfx (skipped)")
                continue
            w = next((c for c in caps if clean(c["word"]) == clean(x.get("on", ""))), None)
            if w is None:
                missing.append(f"{s['id']} sfx: '{x.get('on')}'")
            else:
                hits.append((w["start"], name, 0 if "whoosh" in name else 1, f"{s['id']} sfx on '{x['on']}'", x.get("volume")))

    hits.sort(key=lambda h: (h[0], h[2]))
    kept = []
    for h in hits:
        if any(k[0] == h[0] and k[1] == h[1] for k in kept):
            continue  # duplicate request
        kept.append(h)

    cues = []
    for t, sound, _, label, vol in kept:
        info = SOUNDS.get(sound) or prop_info(sound)
        start = t - info["peak"]
        offset = max(0.0, -start)
        start = max(0.0, start)
        length = info["length"] - offset
        kind = lambda name: "whoosh" if "whoosh" in name else name
        nxt = next((k[0] - (SOUNDS.get(k[1]) or prop_info(k[1]))["peak"] for k in kept if k[0] > t and kind(k[1]) == kind(sound)), None)
        if nxt is not None and nxt - start < length:
            length = max(0.1, nxt - start)
        volume = vol if vol is not None else info["volume"]
        cues.append({"at": round(start, 3), "hit": round(t, 3), "sound": sound, "from": round(offset, 3),
                     "duration": round(length, 3), "volume": volume, "label": label,
                     "frame": round(start * FPS), "from_frame": round(offset * FPS), "frames": max(3, round(length * FPS))})
    spec["sfx_cues"] = cues
    json.dump(spec, open(path, "w", encoding="utf-8"), indent=2, ensure_ascii=False)

    for c in cues:
        print(f"{c['hit']:7.2f}s  {c['sound']:<14} starts {c['at']:.2f}s  plays {c['duration']:.2f}s  {c['label']}")
    for d in notes:
        print("skipped:", d)
    for m in missing:
        print("NOT FOUND:", m)
    print(f"{len(cues)} SFX cues written to {path}")
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
