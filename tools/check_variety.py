#!/usr/bin/env python3
"""
Variety check: enforces the anti-mass-production rule.

Usage:
  python tools/check_variety.py --structure "myth bust" --visual "blueprint" --hook "myth" \
      --palette "cool" --topic-area "transport" --sources 4 --angle "why X is not Y"

It reads log/video_log.csv (the videos already made) and FAILS (exit code 1) if the proposed video is too
similar to the last 3 videos:
  - structure must differ from each of the last 3
  - palette must differ from each of the last 3 (the house visual style may repeat; see CHANNEL_RULES A3)
  - at least 2 of [structure, visual_style, hook_type, palette] must differ from the immediately previous video
  - topic_area must differ from the previous video
  - at least 3 sources, and an original angle (not empty)
Run it BEFORE production and again BEFORE publishing.
"""
import argparse, csv, os, sys

here = os.path.dirname(os.path.abspath(__file__))
LOG = os.path.join(here, "..", "log", "video_log.csv")


def norm(x):
    return (x or "").strip().lower()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--structure", required=True)
    ap.add_argument("--visual", required=True)
    ap.add_argument("--hook", required=True)
    ap.add_argument("--palette", required=True)
    ap.add_argument("--topic-area", required=True)
    ap.add_argument("--sources", type=int, required=True)
    ap.add_argument("--angle", default="")
    ap.add_argument("--log", default=LOG)
    a = ap.parse_args()

    rows = list(csv.DictReader(open(a.log, encoding="utf-8"))) if os.path.exists(a.log) else []
    last3 = rows[-3:]
    problems = []

    for r in last3:
        if norm(r["structure"]) == norm(a.structure):
            problems.append(f"structure '{a.structure}' was already used in {r['id']}")
        if norm(r["palette"]) == norm(a.palette):
            problems.append(f"palette '{a.palette}' was already used in {r['id']}")
    if rows:
        prev = rows[-1]
        same = [n for n, v in (("structure", a.structure), ("visual_style", a.visual),
                               ("hook_type", a.hook), ("palette", a.palette))
                if norm(prev[n]) == norm(v)]
        if len(same) > 2:
            problems.append(f"too similar to {prev['id']}: same {', '.join(same)} (at most 2 may match)")
        if norm(prev["topic_area"]) == norm(a.topic_area):
            problems.append(f"topic area '{a.topic_area}' is the same as the previous video {prev['id']}")
    if a.sources < 3:
        problems.append("need at least 3 independent sources")
    if len(a.angle.strip()) < 15:
        problems.append("write our original angle (at least a sentence)")

    if problems:
        print("VARIETY CHECK FAILED:")
        for p in problems:
            print(" -", p)
        return 1
    print("VARIETY CHECK PASSED. Compared with:", ", ".join(r["id"] for r in last3) or "(no previous videos)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
