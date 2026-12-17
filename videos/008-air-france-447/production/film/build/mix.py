# Sound mix for the AF447 film draft. Reads data/events.json (cues exported from the chapters), the voice, and the
# sound files in sfx/raw; writes out/mix.wav, the stems (voice, beds, fx, whoosh) and out/master.wav (-16 LUFS, TP < -1).
# Rules: effects stay under the voice (ducked while it speaks, checked after); whooshes have their loudest point on the cut.
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..'); OUT = os.path.join(ROOT, 'out'); RAW = os.path.join(ROOT, 'sfx', 'raw')
LIB = os.environ.get('LIB', r'C:/Users/azizk/lemo-opuscar'); sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
import sfx  # noqa: E402 (library procedural helpers, MIT)
SR = 48000
def load(name):
    x, sr = sf.read(os.path.join(RAW, name), always_2d=True); x = x.mean(1)
    if sr != SR:
        import soxr; x = soxr.resample(x, sr, SR)
    return x
lp = lambda x, f: sosfilt(butter(4, f, 'low', fs=SR, output='sos'), x)
hp = lambda x, f: sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)
def env(x, w=0.01): n = int(w * SR); return np.sqrt(np.convolve(x ** 2, np.ones(n) / n, 'same'))
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
def level_bed(x, target=-20.0): return x * 10 ** ((target - rms_db(x)) / 20)
def level_hit(x, target=-12.0): return x * 10 ** ((target - 20 * np.log10(env(x, .05).max() + 1e-12)) / 20)
def loop_to(x, n, xf=0.25):                                     # repeat a sound to length n with crossfaded seams
    f = int(xf * SR); out = np.zeros(n); pos = 0; ramp = np.linspace(0, 1, f)
    while pos < n:
        y = x.copy(); y[:f] *= ramp if pos else 1; y[-f:] *= ramp[::-1]
        b = min(n, pos + len(y)); out[pos:b] += y[:b - pos]; pos += len(y) - f
    return out
def slow_wobble(n, seed, depth_db=1.0):
    t = np.arange(n) / SR; r = np.random.default_rng(seed); a = r.uniform(0, 6.28, 3)
    return 10 ** ((depth_db * (0.5 * np.sin(2 * np.pi * 0.11 * t + a[0]) + 0.3 * np.sin(2 * np.pi * 0.23 * t + a[1]) + 0.2 * np.sin(2 * np.pi * 0.05 * t + a[2]))) / 20)

# ---- the sound sources (see SOURCES in out/sfx_used.json and NOTES.md)
jet = load('engine_jet_01.wav'); brown = sfx.lp(sfx.brown(24.0), 180)[:len(jet)] if hasattr(sfx, 'brown') else lp(np.random.default_rng(3).standard_normal(len(jet)).cumsum(), 180)
brown = brown / (np.abs(brown).max() + 1e-9)
SRC = {
    # cruising airliner drone: the synthesized jet kept under 900 Hz (out of the voice band) over a low rumble
    'engine': level_bed(lp(level_bed(jet), 900) + 0.7 * level_bed(brown)),
    # closer to the nose: a little more of the jet's upper body and the air rushing past
    'engine_near': level_bed(lp(level_bed(jet), 1600) + 0.5 * level_bed(brown) + 0.35 * level_bed(loop_to(lp(load('wind_rush_01.wav'), 2500), len(jet)))),
    # inside: the cabin's air and hum, the engines heard through the fuselage
    'cabin': level_bed(level_bed(load('cabin_roomtone_01.wav')) + 0.8 * level_bed(lp(jet, 380))),
    'rain': level_bed(load('rain_roof.wav')), 'wind': level_bed(lp(load('wind_rush_01.wav'), 2600)),
    'ice_crack': level_hit(load('ice_crack.wav')), 'ice_crackle_2': level_hit(load('ice_crackle_02.wav')), 'ice_crackle_3': level_hit(load('ice_crackle_03.wav')),
    'switch': level_hit(load('switch_panel.wav')), 'door_open': level_hit(load('door_open.wav')), 'door_close': level_hit(load('door_close.wav')),
    'thunder_crack': level_hit(load('thunder_crack.wav')), 'thunder_roll': level_hit(load('thunder_roll.wav')), 'thunder_distant': level_hit(load('thunder_distant.wav')),
    'tick': level_hit(load('clock_tick.wav')),
    # chapters 6 to close
    'waves': level_bed(load('waves.wav')), 'underwater': level_bed(load('underwater.wav')), 'motor_hum': level_bed(load('motor_hum_01.wav')),
    # chapters 2-5
    'wind_window': level_bed(load('wind_window.wav')), 'car_pass': level_hit(load('car_pass.wav')), 'key_click': level_hit(load('key_click.wav')),
    'servo': level_hit(load('servo_01.wav')), 'low_tone': level_hit(load('low_tone_01.wav')), 'buzzer': level_hit(load('buzzer.wav')), 'heartbeat': level_hit(load('heartbeat.wav')),
    'alarm_stall': level_bed(load('alarm_stall_loop.wav')), 'alarm_ap_off': level_hit(load('alarm_ap_off.wav')), 'alarm_ground': level_hit(load('alarm_ground.wav')),
}
def make_whoosh(d=0.55, peak_at=0.40, seed=0):          # same design as test 2 v2: builds to one clear peak, falls away in ~50 ms
    sfx._rng = np.random.default_rng(seed)
    n = sfx.noise(d); tt = sfx.t_(d); out = np.zeros_like(n)
    for i in range(0, len(n), 480):
        hi = min(len(n), i + 480); u = i / len(n); f = 500 + 2400 * np.exp(-((u * d - peak_at) / 0.16) ** 2)
        out[i:hi] = sfx.bp(n[max(0, i - 2000):hi], f * .7, f * 1.3)[-(hi - i):]
    e = np.where(tt < peak_at, (tt / peak_at) ** 2.2, np.exp(-(tt - peak_at) / 0.05))
    return sfx.norm(sfx.lp(out * e, 4000))

ev = json.load(open(os.path.join(ROOT, 'data', 'events.json'), encoding='utf-8'))
DUR = ev['dur']; N = int(round(DUR * SR))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(ROOT, '..', 'audio', 'voiceover.mp3'), '-t', f'{DUR:.4f}', '-ar', str(SR), '-ac', '1', os.path.join(OUT, 'voice.wav')], check=True)
voice, _ = sf.read(os.path.join(OUT, 'voice.wav')); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]

beds = np.zeros(N); fx = np.zeros(N); wh = np.zeros(N); rows = []
def place(buf, x, start):
    a = max(0, start); b = min(N, start + len(x))
    if b > a: buf[a:b] += x[a - start:b - start]
for k, e in enumerate(ev['ev']):
    if e['type'] == 'bed':
        src = SRC[e['id']]; a = int(round(e['t'] * SR)); b = int(round(e['t1'] * SR)); n = b - a
        off = (k * 7919 * 37) % max(1, len(src) - 1)
        seg_ = loop_to(np.roll(src, -off), n) * slow_wobble(n, k)
        fi = int(e.get('fin', .03) * SR); fo = int(e.get('fout', .03) * SR)
        g = np.ones(n); g[:fi] = np.linspace(0, 1, fi) if fi else 1; g[n - fo:] = np.linspace(1, 0, fo) if fo else 1
        if e.get('swell'): g *= 10 ** ((np.linspace(-e['swell'], 0, n)) / 20)
        place(beds, seg_ * g * 10 ** (e['db'] / 20), a)
    elif e['type'] == 'sfx':
        x = SRC[e['id']] * 10 ** (e['db'] / 20)
        if 'cut' in e:                                           # keep only the first part of a file, with a fade
            n_ = int(e['cut'] * SR); fo_ = int(min(.4, e['cut'] / 3) * SR); x = x[:n_].copy(); x[-fo_:] *= np.linspace(1, 0, fo_)
        lead = int(e['peak_s'] * SR) if 'peak_s' in e else int(env(x).argmax()) if e.get('align') == 'peak' else 0
        place(fx, x, int(round(e['t'] * SR)) - lead)
    elif e['type'] == 'whoosh':
        w = make_whoosh(seed=k) * 0.14; pk = int(env(w).argmax())
        place(wh, w, int(round(e['t'] * SR)) - pk); rows.append({'cut': e['t'], 'peak_offset_in_file': pk / SR})

# ---- duck beds and effects under the voice (sidechain: up to 6 dB, fast attack, slow release)
ve = env(voice, .05); active = np.clip((20 * np.log10(ve + 1e-9) + 45) / 10, 0, 1)
sm = np.zeros(N); a_up, a_dn = np.exp(-1 / (0.02 * SR)), np.exp(-1 / (0.35 * SR)); acc = 0.0
for i in range(0, N, 48):                                       # 1 ms steps
    v = active[i]; acc = a_up * acc + (1 - a_up) * v if v > acc else a_dn * acc + (1 - a_dn) * v; sm[i:i + 48] = acc
duck = 10 ** (-6 * sm / 20)
beds *= duck; fx *= 10 ** (-3 * sm / 20)
mix = voice + beds + fx + wh
for name, x in [('stem_voice', voice), ('stem_beds', beds), ('stem_fx', fx), ('stem_whoosh', wh), ('mix', mix)]:
    sf.write(os.path.join(OUT, name + '.wav'), x.astype(np.float32), SR, subtype='FLOAT')
json.dump(rows, open(os.path.join(OUT, 'whoosh_rows.json'), 'w'))

# ---- check (400 ms windows): (1) while words are spoken (voice window above -26 dBFS RMS) the effects stay at least 8 dB under
# the voice; (2) anywhere, the effects' loudest window stays 3 dB or more under the voice's median speaking level.
w4 = int(0.4 * SR); sp, allfx = [], []
for i in range(0, N - w4, w4 // 4):
    vv = rms_db(voice[i:i + w4]); ff = rms_db((beds + fx + wh)[i:i + w4]); allfx.append((ff, i / SR))
    if vv > -26: sp.append((vv - ff, i / SR, vv))
speak_med = float(np.median([x[2] for x in sp])); worst = min(sp); loud = max(allfx)
ok1 = worst[0] >= 8; ok2 = loud[0] <= speak_med - 3
report = {'speaking_margin_min_db': round(worst[0], 1), 'at_s': round(worst[1], 2), 'speaking_margin_median_db': round(float(np.median([x[0] for x in sp])), 1),
          'voice_median_speaking_dbfs': round(speak_med, 1), 'effects_loudest_window_dbfs': round(loud[0], 1), 'effects_loudest_at_s': round(loud[1], 2), 'pass': bool(ok1 and ok2)}
print('effects vs voice:', report); print('five closest spoken windows (margin dB, s):', [(round(a,1), round(b,2)) for a,b,_ in sorted(sp)[:5]]); json.dump(report, open(os.path.join(OUT, 'fx_vs_voice.json'), 'w'), indent=1)

# ---- master: two-pass loudnorm to -16 LUFS, true peak -1.5 dBTP
src = os.path.join(OUT, 'mix.wav'); dst = os.path.join(OUT, 'master.wav')
m = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
js = json.loads(m[m.rindex('{'):m.rindex('}') + 1])
af = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:"
      f"measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-af', af, '-ar', str(SR), '-ac', '2', dst], check=True)
print('mix measured', js['input_i'], 'LUFS, TP', js['input_tp'], '-> master.wav')
