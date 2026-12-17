# One-time wiring of chapters 6 to close: page, render script, mixer sources and the sound log.
import os
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(HERE, '..')
def edit(path, old, new):
    s = open(path, encoding='utf-8').read()
    if new in s: return
    assert old in s, (path, old)
    open(path, 'w', encoding='utf-8', newline='\n').write(s.replace(old, new))
m = os.path.join(F, 'main.js')
edit(m, "import * as c05 from './chapters/c05.js';", "import * as c05 from './chapters/c05.js';\nimport * as c06 from './chapters/c06.js';\nimport * as c07 from './chapters/c07.js';\nimport * as c08 from './chapters/c08.js';\nimport * as c09 from './chapters/c09.js';")
edit(m, "const CHAPTERS = [c00, c01, c02, c03, c04, c05];", "const CHAPTERS = [c00, c01, c02, c03, c04, c05, c06, c07, c08, c09];")
r = os.path.join(HERE, 'render.sh')
edit(r, 'CHS="c00 c01 c02 c03 c04 c05"', 'CHS="c00 c01 c02 c03 c04 c05 c06 c07 c08 c09"')
s = open(r, encoding='utf-8').read(); open(r, 'w', encoding='utf-8', newline='\n').write(s.replace('draft_coldopen_to_ch5.mp4', 'af447_full.mp4'))
edit(os.path.join(HERE, 'mix.py'), "    # chapters 2-5\n", "    # chapters 6 to close\n    'waves': level_bed(load('waves.wav')), 'underwater': level_bed(load('underwater.wav')), 'motor_hum': level_bed(load('motor_hum_01.wav')),\n    # chapters 2-5\n")
log = os.path.join(F, '..', '..', '..', '..', 'remotion-starter', 'public', 'sfx', 'SOURCES.md')
s = open(log, encoding='utf-8').read()
if 'underwater.wav' not in s:
    open(log, 'a', encoding='utf-8').write(
        "| waves.wav | earshot waves/rocks (20 s loop) | calm sea where pieces were found (AF447 ch. 6) | earshot, from public-domain recordings; free, commercial, no credit |\n"
        "| underwater.wav | earshot underwater/deep (20 s loop) | the deep sea (AF447 ch. 6-7) | earshot, from public-domain recordings; free, commercial, no credit |\n"
        "| motor_hum_01.wav | sfxwright `synth` recipe motor | search robot and simulator (AF447 ch. 7-8) | procedural, sfxwright (MIT); no third-party rights |\n")
print('wired')
