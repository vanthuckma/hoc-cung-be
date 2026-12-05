# -*- coding: utf-8 -*-
"""Sinh giọng bé Nam: VAIS-1000 (tiếng Việt, có thanh điệu) -> nâng cao độ + formant (giọng trẻ em),
chọn bản tốt nhất bằng nhận dạng giọng nói (ASR) để kiểm tra phát âm."""
import sys, os, json, re, unicodedata
sys.path.insert(0, '/home/claude/tts')
import numpy as np, soundfile as sf
from multiprocessing import Pool
from phrases import build, pid, tts_text, CALLS

CACHE = '/home/claude/build/cache'; os.makedirs(CACHE, exist_ok=True)
ONOMA = set(CALLS.values())

def norm(s):
    s = unicodedata.normalize('NFC', s.lower())
    return re.sub(r'[^\w]', '', s)

def cer(a, b):
    a, b = norm(a), norm(b)
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[len(b)] / max(1, len(a))

def finish(x, sr):
    # trim silence, pad, normalize loudness
    thr = 0.02 * np.max(np.abs(x))
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx): x = x[max(0, idx[0] - int(.03 * sr)): idx[-1] + int(.08 * sr)]
    rms = np.sqrt(np.mean(x ** 2)) + 1e-9
    x = x * min(0.12 / rms, 0.95 / np.max(np.abs(x)))
    fade = int(.01 * sr); x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade)
    return x.astype(np.float32)

_init = False
def work(text):
    global _init, benam, recog
    out = f'{CACHE}/{pid(text)}.wav'
    meta = out + '.json'
    if os.path.exists(meta): return json.load(open(meta))
    if not _init:
        from voice import benam as B; from asr import recog as R
        benam, recog = B, R; _init = True
    best = None
    tries = 2 if text in ONOMA else 5
    for k in range(tries):
        x, sr = benam(tts_text(text), length=1.1, ratio=1.12)
        pad = np.zeros(int(sr * .4), np.float32)
        hyp = recog(np.concatenate([pad, x, pad]), sr)
        c = cer(text, hyp)
        if best is None or c < best[0]: best = (c, x, sr, hyp)
        if c <= 0.08: break
    c, x, sr, hyp = best
    sf.write(out, finish(x, sr), sr)
    m = {'text': text, 'cer': round(c, 3), 'asr': hyp, 'tries': k + 1}
    json.dump(m, open(meta, 'w'), ensure_ascii=False)
    return m

if __name__ == '__main__':
    G = build()
    allt = []
    for g, ts in G.items():
        for t in ts:
            if t not in allt: allt.append(t)
    print(len(allt), 'phrases', flush=True)
    res = []
    with Pool(2) as p:
        for i, m in enumerate(p.imap_unordered(work, allt, chunksize=4)):
            res.append(m)
            if i % 50 == 0: print(i, m, flush=True)
    bad = sorted([r for r in res if r['cer'] > 0.2 and r['text'] not in ONOMA], key=lambda r: -r['cer'])
    json.dump(res, open('/home/claude/build/audio_report.json', 'w'), ensure_ascii=False, indent=0)
    print('DONE. avg CER', np.mean([r['cer'] for r in res]), 'bad', len(bad))
    for r in bad[:60]: print(r)
