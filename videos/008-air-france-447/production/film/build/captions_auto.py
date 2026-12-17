# Captions for chapters from the script text (script.md, read only), aligned word by word to the real speech (data/words.json).
# Display text = script wording with digits for numbers. Alignment: difflib on normalised tokens; unmatched tokens take the
# time of the nearest matched token after them. Chunks: <= 42 characters, split at commas or between words.
import json, os, re, difflib
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '..', 'data')
SCRIPT = os.path.join(HERE, '..', '..', '..', 'script.md')
words = json.load(open(os.path.join(D, 'words.json'), encoding='utf-8'))
norm = lambda s: re.sub(r"[^a-z0-9]", '', s.lower())
DIGITS = [('flight four forty-seven', 'flight 447'), ('only six days', 'only 6 days'), ('thirty-two years', '32 years'),
  ('thirty-five thousand feet', '35,000 feet'), ('about thirty-eight thousand', 'about 38,000'), ('fifty-one seconds past ten', '51 seconds past 10'),
  ('fifty-four seconds', '54 seconds'), ('sixty knots', '60 knots'), ('at 2:11 and 42 seconds', 'at 2:11 and 42 seconds'),
  ('almost eleven thousand feet', 'almost 11,000 feet'), ('about eleven forty-two past two', 'about 11:42 past 2'),
  ('At ten past two, the speed', 'At 10 past 2, the speed'), ('"stall"', 'stall'), ('"sink rate"', 'sink rate'), ('"pull up"', 'pull up')]
def chapter_lines(title):
    txt = open(SCRIPT, encoding='utf-8').read(); s = txt.index('## ' + title); e = txt.index('\n## ', s + 3)
    lines = [l.strip() for l in txt[s:e].splitlines()[1:] if l.strip() and not l.startswith('[')]
    out = []
    for l in lines:
        for a, b in DIGITS: l = l.replace(a, b)
        out.append(l)
    return out
def chunks_of(sentence, maxc=48):
    """Balanced lines: a sentence that fits stays whole; otherwise split at a comma when both sides fit, else into n near-equal parts."""
    if len(sentence) <= maxc: return [sentence]
    for m in re.finditer(r',\s+', sentence):
        a, b = sentence[:m.start() + 1], sentence[m.end():]
        if len(a) <= maxc + 4 and len(b) <= maxc + 4 and min(len(a), len(b)) >= 12: return [a, b]
    ws = sentence.split(); n = -(-len(sentence) // maxc); target = len(sentence) / n; parts, cur = [], ''
    for w in ws:
        if cur and len(cur) + 1 + len(w) > target + 6 and len(parts) < n - 1: parts.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    parts.append(cur); return parts
def build(chapter_title, ch, t_start, t_end):
    ws = [w for w in words if t_start - 0.3 <= w['t'] < t_end]
    wt = [norm(w['w']) for w in ws]
    chunks = [c for line in chapter_lines(chapter_title) for c in chunks_of(line)]
    toks, owner = [], []
    for k, c in enumerate(chunks):
        for w in c.split(): toks.append(norm(w)); owner.append(k)
    times = [None] * len(toks)
    for blk in difflib.SequenceMatcher(None, toks, wt, autojunk=False).get_matching_blocks():
        for j in range(blk.size): times[blk.a + j] = ws[blk.b + j]['t']
    nxt = t_end
    for i in range(len(toks) - 1, -1, -1):                   # fill gaps from the next matched word
        if times[i] is None: times[i] = nxt
        else: nxt = times[i]
    starts = [min(times[i] for i in range(len(toks)) if owner[i] == k) for k in range(len(chunks))]
    ends = [max(times[i] for i in range(len(toks)) if owner[i] == k) for k in range(len(chunks))]
    out = []
    for k, c in enumerate(chunks):
        t0 = starts[k]; nx = starts[k + 1] if k + 1 < len(chunks) else t_end
        t1 = nx if nx - ends[k] < 0.8 else min(nx, ends[k] + 0.45 + 0.04 * len(c.split()[-1]))
        out.append({'t0': round(t0, 3), 't1': round(min(t1, t_end - 0.02), 3), 'text': c, 'ch': ch})
    merged = []                                              # a line shorter than 0.9 s joins the next if the two fit
    for c in out:
        if merged and merged[-1]['t1'] - merged[-1]['t0'] < 0.9 and len(merged[-1]['text']) + 1 + len(c['text']) <= 52:
            merged[-1] = {**merged[-1], 't1': c['t1'], 'text': merged[-1]['text'] + ' ' + c['text']}
        else: merged.append(c)
    return merged
if __name__ == '__main__':
    import sys
    caps = [c for c in json.load(open(os.path.join(D, 'captions.json'), encoding='utf-8')) if c['ch'] in ('c00', 'c01')]
    for title, ch, a, b in [('CHAPTER 2', 'c02', 72.333, 133.433), ('CHAPTER 3', 'c03', 133.433, 206.533), ('CHAPTER 4', 'c04', 206.533, 300.067), ('CHAPTER 5', 'c05', 300.067, 396.4)]:
        caps += build(title, ch, a, b)
    json.dump(caps, open(os.path.join(D, 'captions.json'), 'w', encoding='utf-8'), indent=1)
    for c in caps:
        if c['ch'] != 'c00' and c['ch'] != 'c01': print(f"{c['t0']:7.2f}-{c['t1']:7.2f} {c['t1']-c['t0']:4.1f} {c['text']}")
