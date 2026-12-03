#!/usr/bin/env python3
"""Make an SRT caption file from scenes_timed.json.
Usage: python tools/make_srt.py videos/002-name/audio/scenes_timed.json videos/002-name/captions.srt
"""
import json, re, sys

src, dst = sys.argv[1], sys.argv[2]
d = json.load(open(src, encoding="utf-8"))
W = [w for s in d["scenes"] for w in s["captions"]]
pages, cur, ch = [], [], 0
for w in W:
    cur.append(w); ch += len(w["word"]) + 1
    if re.search(r"[.?!]$", w["word"]) or len(cur) >= 7 or ch > 34:
        pages.append(cur); cur, ch = [], 0
if cur:
    pages.append(cur)


def ts(x):
    ms = int(round(x * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"


out = []
for i, p in enumerate(pages):
    st = p[0]["start"]
    en = pages[i + 1][0]["start"] if i + 1 < len(pages) else p[-1]["end"] + 0.4
    out.append(f"{i + 1}\n{ts(st)} --> {ts(en - 0.02)}\n{' '.join(w['word'] for w in p)}\n")
open(dst, "w", encoding="utf-8").write("\n".join(out))
print(len(pages), "caption blocks written to", dst)
