# Research notes: video 002 long-form (submarine too deep)

Video ID: 002-submarine-long
Date started: 2026-12-03
Status: Gate 2 draft. Waiting for owner approval of topic and angle (step 6).
Base: all sources, claims, owner decisions and pronunciation in `../002-submarine-too-deep/research_notes.md` (approved 2026-12-02) still apply: Thresher only, no Titan in the script, no Thresher depth figure unless officially sourced, no "1.5x" margin. This file adds what the longer video needs.

## Our original angle (required)
The obvious fix (blow the tanks) can itself fail. On Thresher, investigators believe the expanding air froze moisture on strainers and choked the emergency blow. The long version adds the "why": the hull is a ring-stiffened tube that holds its shape until it doesn't, so it fails all at once; and Thresher's systems were older designs strengthened for more pressure rather than designed for it. SUBSAFE's answer was not a thicker hull but proof: every joint, every blow system, tested to work at every depth.

## New sources (long-form)
| # | Source (title, publisher) | URL | What it supports | Primary? |
|---|---------------------------|-----|------------------|----------|
| 10 | "USS Thresher: A Loss, A Legacy", NAVSEA | https://www.navsea.navy.mil/Media/News/Article/3354927/uss-thresher-a-loss-a-legacy/ | Thresher legacy, SUBSAFE origin | Yes (official) |
| 11 | "Thresher 59th remembrance: SUBSAFE program", NAVSEA | https://www.navsea.navy.mil/Media/News/Article/2998364/thresher-59th-remembrance-subsafe-program/ | SUBSAFE scope (flooding and recovery), annual training, no SUBSAFE-certified sub lost | Yes (official) |
| 12 | "After Thresher: How the Navy Made Subs Safer", USNI News (2013) | https://news.usni.org/2013/04/04/after-thresher-how-the-navy-made-subs-safer | Legacy systems "strengthened for" not "designed for" deeper pressure; no remote flood isolation; welded joints; emergency blow at all depths; many silver-brazed joints untested | No (detailed secondary) |
| 13 | "The Pillars of Submarine Safety", USNI Proceedings (2014) | https://www.usni.org/magazines/proceedings/2014/june/pillars-submarine-safety | SUBSAFE certification, audits | No |
| 14 | DTIC report on ring-stiffened pressure hulls (ADA592293) | https://apps.dtic.mil/sti/pdfs/ADA592293.pdf | Hull = cylinder + ring frames; failure modes (interframe buckling, general collapse); sensitivity to out-of-roundness | Yes (technical) |
| 15 | WWII US Navy design report, Section XVI | https://ibiblio.org/hyperwar/USN/rep/WDR/WDR58/WDR58-16.html | Historical design practice (background only) | Yes (historical) |
| 16 | Emergency main ballast tank blow, Wikipedia (orientation only) | https://en.wikipedia.org/wiki/Emergency_main_ballast_tank_blow | Normal surfacing vs emergency blow; stored high-pressure air; works without power | No |
| 17 | "Modelling and Control of Blowing-Venting Operations in Manned Submarines" (arXiv 1107.0622) | https://arxiv.org/pdf/1107.0622 | Physics of blowing: air must beat sea pressure at the flood ports; air expands as the boat rises | Yes (paper) |

## New claims and checks
| Claim in script | Source # | Verified? | Notes |
|-----------------|----------|-----------|-------|
| Main ballast tanks: flood to sink, push water out with compressed air to rise | 16, 17 | yes | Generic diagram |
| Emergency blow uses stored high-pressure air and works without electrical power | 16 | softened | Say "designed to work even if power is lost"; confirm in a Navy source before Gate 3 |
| Blow air must be at higher pressure than the sea at the tank's openings, so deeper = harder | 17 | yes | Key physics for "why the fix gets weaker deep down" |
| As the sub rises, the air in the tanks expands and pushes out more water (it speeds up) | 16, 17 | yes | Good visual: bubble grows on the way up |
| A pressure hull is a tube stiffened by rings; rings keep it round | 14 | yes | Show generic rings |
| Collapse happens fast once it starts; out-of-roundness makes it worse | 14 | yes | General engineering, not Thresher's exact failure |
| Thresher's systems were older designs strengthened for higher pressure, not designed for it | 12 | softened | "investigators and later reviews found" |
| Many silver-brazed joints had never been tested (USNI: 3,326 joints of 2 in or more) | 12 | softened / prefer cut number | Use "thousands of joints" unless confirmed in #3 |
| No way to quickly shut off all sea connections remotely | 12 | softened | |
| SUBSAFE: welded joints, blow systems that work at all depths, certification and audits | 11, 12, 13 | yes | |
| No SUBSAFE-certified submarine lost since | 11 | yes | Attribute: "the Navy says" |
| Collapse depth about 2x operating depth | 15 | cut | 1930s British practice only; not used |
| Reach surface "in under a minute" | 16 | cut | Wikipedia only |

## Simplifications (generic)
- Ballast tanks, air flasks, valves and strainers are simplified; real systems have many more parts.
- Hull rings and buckling are generic, not Thresher's real structure.

## Pronunciation additions
- silver-brazed → "silver brayzd"
- strainers, flasks: OK
- psi → avoid; say "pounds per square inch" only if used

## Competitor check (Gate 3)
Look at the top long-form results for "USS Thresher" and "submarine crush depth" for learning only. Expected difference: we centre on the failed fix and on "strengthened for vs designed for".

## Gate 3 additions (2026-12-03)
| # | Source | URL | Supports | Primary? |
|---|--------|-----|----------|----------|
| 18 | USS Thresher, Navy history article (NHHC blog) | https://usnhistory.navylive.dodlive.mil/Recent/Article/2687020 | Message "experiencing minor difficulties, have positive up-angle, attempting to blow"; later garbled messages | Yes (official) |
| 19 | "Unraveling Thresher's Story", USNI Proceedings (2017) | https://www.usni.org/magazines/proceedings/2017-10/unraveling-threshers-story | Court finding: piping failure, then loss of power, then could not blow tanks fast enough | No |

| Claim | Source # | Verified? | Notes |
|---|---|---|---|
| Support ship on the surface received "minor difficulties ... attempting to blow", then garbled messages | 18 | yes | Exact wording of later messages disputed; script says only "garbled" |
| After the flooding she lost propulsion power | 1, 19 | softened | Script: "soon she lost the power she needed"; no "reactor scram" claim |
| Lost in the Atlantic off New England | 2 | yes | No exact distance spoken |

## Music
- Track: "Heaven and Hell" by Jeremy Blake, YouTube Audio Library (same licence as the 002 Short, no attribution required). Looped once with a 4 s crossfade to cover 5:37; about 22 dB under the voice, compressed, 1.5 s fade in, 5 s fade out. Final mix -16.3 LUFS (audio/final_mix.mp3).
