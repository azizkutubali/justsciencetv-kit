# Parse hear_audio.py transcribe --words output into data/words.json: [{w, t}] (word starts; Whisper base.en, real audio)
import re, json, sys
src, dst = sys.argv[1], sys.argv[2]
words = []
for line in open(src, encoding='utf-8'):
    if line.startswith('   '):
        for m in re.finditer(r'(\S+)@(\d+\.\d+)', line): words.append({'w': m.group(1), 't': float(m.group(2))})
json.dump(words, open(dst, 'w', encoding='utf-8'), indent=0)
print(len(words), 'words, last', words[-1])
