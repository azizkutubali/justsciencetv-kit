# SFX sources (rule I5): note the licence of every file here

| File | Original file | Use | Source / licence |
|---|---|---|---|
| whoosh.mp3 | dragon-studio-whoosh-cinematic-376875.mp3 (2.1 s) | big whips, scene changes | Pixabay, Dragon Studio: royalty-free (Pixabay Content License), no attribution required |
| whoosh-simple.mp3 | dragon-studio-simple-whoosh-382724.mp3 (0.6 s) | quick whips between fast cuts | Pixabay, Dragon Studio: royalty-free (Pixabay Content License), no attribution required |
| ding.mp3 | freesound_community-ding-101492.mp3 (2.7 s) | reveals: numbers, labels, the answer | Pixabay, freesound_community: royalty-free (Pixabay Content License), no attribution required |

## 008 Air France 447, draft cold open + chapter 1 (2026-12-16)

Files live in `videos/008-air-france-447/production/film/sfx/raw/` (made locally, nothing downloaded). Mix code: `production/film/build/mix.py`.

| File | Original file | Use | Source / licence |
|---|---|---|---|
| engine_jet_01.wav | sfxwright `synth jet` (throttle 0.72, spool 0.1, whine 0.35, 24 s) | engine drone bed (low-passed at 900 / 1600 Hz) and the engine heard in the cabin (low-passed at 380 Hz) | procedural, made on this PC with the sfxwright skill (MIT); no recording inside, no third-party rights |
| cabin_roomtone_01.wav | sfxwright `synth roomtone` (fan 0.55, hum 0.25 at 115 Hz, 24 s) | cabin and cockpit air/hum bed | procedural, sfxwright (MIT); no third-party rights |
| wind_rush_01.wav | sfxwright `synth wind` (strength 0.6, 6 s) | air past the nose; wind under the descent | procedural, sfxwright (MIT); no third-party rights |
| ice_crackle_02.wav, ice_crackle_03.wav | sfxwright `synth shaker` (40 beans, 5.2 kHz) | ice forming on the air-speed tube | procedural, sfxwright (MIT); no third-party rights |
| ice_crack.wav | earshot `make` ice/crack | ice forming on the air-speed tube | earshot: a new take rendered from a public-domain recording; free to use, commercial too, no credit (earshot's terms) |
| switch_panel.wav | earshot switch/panel | click as the speed tape goes blank | earshot, from public-domain recordings; free, commercial, no credit |
| door_open.wav, door_close.wav | earshot door/opening, door/close | cockpit door when the captain leaves | earshot, from public-domain recordings; free, commercial, no credit |
| thunder_crack.wav, thunder_roll.wav, thunder_distant.wav | earshot thunder/crack, thunder/roll, thunder/distant | storm around the aircraft; distant storm line | earshot, from public-domain recordings; free, commercial, no credit |
| rain_roof.wav | earshot rain/roof (20 s loop) | rain on the aircraft in the storm | earshot, from public-domain recordings; free, commercial, no credit |
| clock_tick.wav | earshot clock/tick | soft ticks as the 4 min 23 s are counted on the clock | earshot, from public-domain recordings; free, commercial, no credit |
| (generated in mix.py) | Lemo-Opuscar `core/audio/sfx.py` whoosh and brown noise | 5 whooshes on set changes; low rumble under the engine | procedural (MIT library code); no third-party rights |

## 008 Air France 447, draft chapters 2-5 (2026-12-16)

Files live in `videos/008-air-france-447/production/film/sfx/raw/` (made locally, nothing downloaded). Earlier files (engine, cabin, thunder, rain, ice, door, switch, tick) are listed in the section above and reused.

| File | Original file | Use | Source / licence |
|---|---|---|---|
| car_pass.wav | earshot pass/car | the car in the "hand out of the window" picture | earshot, from public-domain recordings; free, commercial, no credit |
| wind_window.wav | earshot wind/window (12 s loop) | wind on the hand at the car window; air rushing into the tube | earshot, from public-domain recordings; free, commercial, no credit |
| heartbeat.wav | earshot heart/beat | "your heart races" | earshot, from public-domain recordings; free, commercial, no credit |
| buzzer.wav | earshot buzzer/deny | the bedside alarm going off (repeated buzz) | earshot, from public-domain recordings; free, commercial, no credit |
| key_click.wav | earshot keyboard/mechanical | small instrument clicks (speed blinks, timeline marks) | earshot, from public-domain recordings; free, commercial, no credit |
| servo_01.wav | sfxwright `synth motor` (1.2 s, 4200 rpm) | side stick / control surfaces moving | procedural, sfxwright (MIT); no third-party rights |
| low_tone_01.wav | sfxwright `synth subdrop` (110 to 45 Hz) | soft low tone when the stall protection fades | procedural, sfxwright (MIT); no third-party rights |
| wind_strong_01.wav | sfxwright `synth wind` (strength 0.8) | made, not used in this draft | procedural, sfxwright (MIT); no third-party rights |
| alarm_ap_off.wav | `production/film/build/make_alarms.py` | generic autopilot-off warning: three short falling chirps, twice | synthesized here; generic, not a copy of any real aircraft sound, no voice; no third-party rights |
| alarm_stall_loop.wav | `make_alarms.py` | generic stall / master warning: alternating two-tone pulses | synthesized here; generic, no voice; no third-party rights |
| alarm_ground.wav | `make_alarms.py` | generic ground warning ("sink rate", "pull up" shown as lights and this tone, no voice) | synthesized here; generic, no voice; no third-party rights |
| waves.wav | earshot waves/rocks (20 s loop) | calm sea where pieces were found (AF447 ch. 6) | earshot, from public-domain recordings; free, commercial, no credit |
| underwater.wav | earshot underwater/deep (20 s loop) | the deep sea (AF447 ch. 6-7) | earshot, from public-domain recordings; free, commercial, no credit |
| motor_hum_01.wav | sfxwright `synth` recipe motor | search robot and simulator (AF447 ch. 7-8) | procedural, sfxwright (MIT); no third-party rights |
| train-rumble.mp3 | earshot train/pass (trimmed 0.8–4.0 s) | 009: the freight train rolling toward the fork | earshot, from public-domain recordings; free, commercial, no credit |
| switch-clunk.mp3 | earshot gate/metal (first 1.6 s) | 009: point machine moving the switch points | earshot, from public-domain recordings; free, commercial, no credit |
| wheel-clack.mp3 | earshot train/pass (trimmed 1.0–3.4 s) | 009: wheels running over the switch | earshot, from public-domain recordings; free, commercial, no credit |
| flange-squeal.mp3 | earshot subway/arrive (trimmed 1.4–3.8 s, the high squeal) | 009: train curving through the turnout | earshot, from public-domain recordings; free, commercial, no credit |
| lock-click.mp3 | earshot lock/latch | 009: facing point lock seating | earshot, from public-domain recordings; free, commercial, no credit |
