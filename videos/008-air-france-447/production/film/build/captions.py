# Short caption lines timed to the real speech (data/words.json from Whisper word starts).
# Each chunk below is the script's wording (digits for numbers); 'at' is the first transcript word of the chunk,
# searched forward from the previous chunk. A chunk shows from that word's start until the next chunk starts,
# or, when the speaker pauses longer than 0.8 s, until 0.45 s after its last word starts.
# Output: data/captions.json [{t0, t1, text, ch}]. Later chapters append their own chunk lists.
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '..', 'data')
words = json.load(open(os.path.join(D, 'words.json'), encoding='utf-8'))
norm = lambda s: re.sub(r"[^a-z0-9]", '', s.lower())

CHUNKS = {
 'c00': [
  ('At ten past two in the morning,', 'At'), ("by the plane's own clock,", 'by'), ('over the Atlantic,', 'over'),
  ('a working airliner lost its speed readings.', 'a'), ('Four minutes later,', 'Four'),
  ('228 people were gone.', '228'), ('Here is what makes it hard to believe.', 'Here'),
  ('No engine failed, and no wing broke.', 'No'), ('The storm did not tear the plane apart.', 'The'),
  ('So how does a plane that is not broken', 'So'), ('fall out of the sky?', 'fall'), ('The answer sits inside', 'The'),
  ('four minutes and 23 seconds.', 'four'), ('We will go through every one of them.', 'We'), ('But first, we have to see', 'But'),
  ('the night before it started.', 'the'),
 ],
 'c01': [
  ('It is the evening of May 31, 2009.', 'It'), ('Air France flight 447', 'Air'), ('has left Rio de Janeiro for Paris.', 'has'),
  ('It is an Airbus A330, a modern jet.', 'It'), ('228 people are on board.', '228'), ('216 are passengers,', '216'),
  ('and 12 are crew.', 'and'), ('Up front sit three pilots.', 'Upfronts'), ('A captain, and two younger co-pilots.', 'A'),
  ('The route crosses the open Atlantic,', 'The'), ('far from any airport.', 'far'), ('For hours, the plane has done', 'For'),
  ('most of the flying itself.', 'most'), ('About three and a half hours in,', 'About'), ('the captain leaves for his rest break.', 'the'),
  ('That is normal on a long night flight.', 'That'), ('Two co-pilots stay in charge.', 'Two'), ('Then the plane approaches', 'Then'),
  ('a line of storms near the equator.', 'a'), ('It is dark, and the sea below is invisible.', 'It'),
  ('In a few minutes, a part the size of a thumb', 'In'), ('will start everything.', 'will'),
 ],
}
KEYS = {'Up front sit three pilots.': ['upfronts', 'hit'], 'A captain, and two younger co-pilots.': ['a', 'captain'],
        'Air France flight 447': ['air', 'france'], 'Four minutes later,': ['four', 'minutes'], 'Two co-pilots stay in charge.': ['two', 'co']}
CH_END = {'c00': 27.80, 'c01': 72.333}
out, i = [], 0
for ch, chunks in CHUNKS.items():
    starts = []
    for text, first in chunks:
        key = KEYS.get(text) or [norm(w) for w in text.split()[:2]]
        while [norm(words[i + j]['w']) for j in range(len(key))] != key: i += 1
        starts.append(i); i += 1
    for k, (text, _) in enumerate(chunks):
        a = starts[k]; b = starts[k + 1] if k + 1 < len(chunks) else None
        t0 = words[a]['t']
        if b is not None:
            last = words[b - 1]['t']; nxt = words[b]['t']
            t1 = nxt if nxt - last < 0.8 else min(nxt, last + 0.45 + 0.06 * len(words[b - 1]['w']))
        else:
            last_i = a
            while last_i + 1 < len(words) and words[last_i + 1]['t'] < CH_END[ch] - 0.2: last_i += 1
            t1 = min(CH_END[ch] - 0.05, words[last_i]['t'] + 0.45 + 0.06 * len(words[last_i]['w']))
        out.append({'t0': round(t0, 3), 't1': round(min(t1, CH_END[ch] - 0.02), 3), 'text': text, 'ch': ch})
json.dump(out, open(os.path.join(D, 'captions.json'), 'w', encoding='utf-8'), indent=1)
for c in out: print(f"{c['t0']:6.2f}-{c['t1']:6.2f} {c['text']}")
