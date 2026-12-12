"""Test opening: re-cut the recorded voice so the question lands by second 9, and re-time the words."""
import json, subprocess
# (start, end) in the original recording, in playing order
SEG = [(0.00, 2.95), (8.40, 10.90), (16.55, 19.90), (30.98, 33.95), (10.90, 16.55), (19.90, 25.25), (25.25, 30.98), (33.95, 39.75)]
words = json.load(open("timing.json", encoding="utf-8"))["words"]
out, cuts, at = [], [], 0.0
for a, b in SEG:
    cuts.append(round(at, 2))
    out += [{"word": w["word"], "start": round(w["start"] - a + at, 2), "end": round(min(w["end"], b) - a + at, 2)} for w in words if a <= w["start"] < b]
    at += b - a
json.dump({"words": out, "cuts": cuts, "duration": round(at, 2)}, open("remotion/src/opening.json", "w"))
f = ";".join(f"[0]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b - a - 0.04:.2f}:d=0.04[s{i}]" for i, (a, b) in enumerate(SEG))
f += ";" + "".join(f"[s{i}]" for i in range(len(SEG))) + f"concat=n={len(SEG)}:v=0:a=1"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "remotion/public/voiceover.mp3", "-filter_complex", f, "-b:a", "192k", "remotion/public/opening.mp3"], check=True)
print("cuts", cuts, "length", round(at, 2))
print(" ".join(w["word"] for w in out))
