"""Captions and chapter times for the rebuilt video: new opening words, then the recording shifted."""
import json, subprocess
opening = json.load(open("remotion/src/opening.json"))
words = json.load(open("timing.json", encoding="utf-8"))["words"]
shift = 39.75 - opening["duration"]
rest = [{"word": w["word"], "start": round(w["start"] - shift, 2), "end": round(w["end"] - shift, 2), "para": w["para"]} for w in words if w["para"] > 0]
json.dump({"scenes": [{"captions": opening["words"] + rest}]}, open("out/srt_input_v2.json", "w"))
subprocess.run(["python", "../../tools/make_srt.py", "out/srt_input_v2.json", "captions.srt"], check=True)
times = [0.0] + [next(w for w in rest if w["para"] == p)["start"] for p in range(1, 10)]
print(" ".join(f"{int(t // 60)}:{int(t % 60):02}" for t in times))
