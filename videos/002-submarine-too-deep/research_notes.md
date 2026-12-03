# Research notes: What happens when a submarine goes deeper than its hull is built for?

Video ID: 002-submarine-too-deep
Date started: 2026-12-02
Status: Gate 2 APPROVED by owner 2026-12-02 (topic, angle, real event = USS Thresher only; Titan left out)

## Topic and question
If a submarine sinks past the depth its hull can take, why can't it just blow its tanks and float back up?

## Our original angle (required)
**The obvious fix can itself fail, for a reason nobody expects: ice.** In 1963 USS Thresher tried exactly the "blow the tanks" fix. Investigators believe the fast-expanding air chilled the strainers in the air lines until moisture froze and choked the flow, so the blow was weak and too late. Most results explain "pressure crushes the hull"; few explain that the rescue system itself had never been tested at full blow from test depth, and that the fix ("emergency blow must work at every depth", plus dry air) is why SUBSAFE exists. Second layer: a hull past its limit does not dent slowly; it holds, then gives way all at once, so the safety is the margin left between test depth and collapse depth.

## Real event (approved)
- **Main: USS Thresher (SSN-593), 10 April 1963.** Fits the structure exactly: the naive fix (emergency blow) was tried and failed. Military vessel, investigated by a Navy Court of Inquiry, with documents released 2020–2023.
- Titan (2023): **left out by owner decision.** Its sources (#7, #8) stay only as background for the general physics of hull implosion; not mentioned in the script.

## Sources (at least 3; at least 1 primary or technical)
| # | Source (title, publisher) | URL | What it supports | Primary? |
|---|---------------------------|-----|------------------|----------|
| 1 | "What Did the Thresher Disaster Court of Inquiry Find?", Proceedings, US Naval Institute (2021) | https://www.usni.org/magazines/proceedings/2021/august/what-did-thresher-disaster-court-inquiry-find | Court findings: likely flooding from a silver-brazed pipe joint; blow system problems; Tinosa dockside blow test | No (summarises primary) |
| 2 | USS Thresher (SSN-593), Naval History and Heritage Command | https://history.navy.mil/browse-by-topic/ships/submarines/uss-thresher--ssn-593-.html | Date, deep-dive trials with Skylark, crew 16 officers + 96 enlisted + 17 civilians = 129 | Yes (official) |
| 2b | USS Thresher history article, Navy | https://usnhistory.navylive.dodlive.mil/Recent/Article-View/Article/2686373/uss-thresher-ssn-593-3-august-1961-10-april-1963 | Loss, SUBSAFE afterwards | Yes (official) |
| 3 | Thresher Court of Inquiry documents (released record, OCR) | https://assets.documentcloud.org/documents/7216658/Ocr-THRESHER-Pg-1-300.pdf | Primary record for blow / strainer details (to quote exact findings) | Yes |
| 4 | "Was Thresher Ready for Sea?", Proceedings, USNI (2023) | https://m.usni.org/magazines/proceedings/2023/april/was-thresher-ready-sea | HP air system not tested at full blow from test depth | No |
| 5 | Pressure, NOAA Ocean Service | https://oceanservice.noaa.gov/facts/pressure.html | +1 atmosphere per 33 ft (10.06 m) | Yes (agency) |
| 6 | NOAA Ocean Exploration, pressure fact page | https://oceanexplorer.noaa.gov/?p=1842 | ~1 atm per 10 m; 100 m ≈ 10 atm | Yes (agency) |
| 7 | Coast Guard MBI report on Titan, press release (Aug 2025) | https://www.news.uscg.mil/Press-Releases/Article/4265651/coast-guard-marine-board-of-investigation-releases-report-on-titan-submersible/ | Titan: loss of structural integrity of the pressure hull; "preventable"; contact lost at 3,346 m | Yes |
| 8 | NTSB investigation DCA23FM036 (Titan) | https://www.ntsb.gov/investigations/pages/dca23fm036.aspx | Hull failure and implosion 18 June 2023 | Yes |
| 9 | "Submarine depth ratings", Wikipedia (orientation only, not cited in script) | https://en.wikipedia.org/wiki/Submarine_depth_ratings | Terms: test / design / collapse depth | No |

## Claims and checks
| Claim in script | Source # | Verified? | Notes |
|-----------------|----------|-----------|-------|
| Pressure rises about 1 atmosphere every 10 m | 5, 6 | yes | Total at depth also includes 1 atm of air |
| Thresher was lost on 10 April 1963 during deep-dive trials | 2 | yes | Spoken "nineteen sixty-three" |
| Court of Inquiry: most likely cause was flooding from a failed silver-brazed piping joint | 1 | softened | Say "investigators believed"; cause is still debated |
| The emergency blow did not bring her up | 1, 4 | yes | |
| Ice formed in strainers in the air lines and choked the blow | 1, 4 | softened | Say "investigators believe"; confirmed by a dockside test on sister ship Tinosa, where the full blow failed |
| HP air system had never been tested at full blow from test depth | 4 | yes | Confirm wording in #3 |
| After Thresher: SUBSAFE; emergency blow must work at all depths; no SUBSAFE-certified sub lost since | 1, 2 | softened | Navy statement; keep "since then, no submarine certified under it has been lost" |
| 129 people lost (16 officers, 96 enlisted, 17 civilian technicians) | 2 | yes | |
| Thresher test depth about 1,300 ft (about 400 m) | 9 only | softened / prefer cut | No official source found yet. Script uses "her test depth" without a number, or check #3 for the figure |
| Collapse depth is deeper than test depth by a safety margin | 9 | softened | No single public ratio; do NOT give "1.5x". Say "a margin engineers keep secret" or "well beyond" |
| A hull past its limit fails all at once (buckling/implosion) | 7, 8 | yes (as general physics + Titan finding) | Show animation as generic |
| (Titan) | 7, 8 | cut | Owner decision: Thresher only |

## Simplifications in the animation (say what is generic)
- Hull ring buckling is a generic illustration, not Thresher's real failure shape.
- Air line, strainer and ice are a simplified diagram; real systems have many valves.
- Thresher's silhouette is a generic attack-submarine shape, no hull numbers.
- No real people; crew shown only as tiny silhouettes, or not at all.

## Numbers turned into pictures
- 1 atm per 10 m → every 10 m down, add the whole sky's weight of air pressing on you again.
- 300 m → about 31 atm outside vs about 1 atm inside, so a 30 atm difference ≈ 31 kg per cm². A postcard is 10 × 15 cm = 150 cm², so ≈ 4.6 tonnes ≈ three 1.5-tonne cars. Script: "about the weight of three cars" (300 m is a generic example, not Thresher's depth).

## Names and pronunciation (add fixes to tools/pronunciation.json)
- Thresher → "THRESH-er"
- 1963 → "nineteen sixty-three"
- Tinosa → "tih-NO-suh" (only if used)
- SUBSAFE → "sub safe"

## Competitor / reference check (learning only, no copying)
- To do in Gate 3: look at the top 3 Shorts for "submarine crush depth" and "Thresher".
- Expected difference: most cover "pressure crushes subs"; we centre on the failed fix (ice in the blow system).

## Music
- Track: "Heaven and Hell" by Jeremy Blake. Source: YouTube Audio Library (owner downloaded, 2026-12-03). Licence: YouTube Audio Library, no attribution required (as selected by owner). Mixed about 22 dB under the voice, compressed, 1.5 s fade in, fade out at the end. Final mix -16 LUFS.
