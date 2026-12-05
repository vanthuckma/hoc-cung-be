# -*- coding: utf-8 -*-
"""Kiểm tra lại từ ngắn bằng câu dẫn 'Đây là ...' và sinh lại nếu phát âm chưa chuẩn."""
import sys, os, json
sys.path.insert(0, '/home/claude/tts'); sys.path.insert(0, '/home/claude/build')
import numpy as np, soundfile as sf
from multiprocessing import Pool
from gen_audio import CACHE, cer, finish, ONOMA
from phrases import pid, tts_text

_i = False
def init():
    global benam, recog, carrier, _i
    if _i: return
    from voice import benam as B; from asr import recog as R
    benam, recog = B, R
    carrier = finish(*benam('Đây là', length=1.1, ratio=1.12)) if False else None
    c = sf.read('/home/claude/build/carrier.wav', dtype='float32')[0]
    carrier = c; _i = True

def score(x, text):
    sr = 24000; pad = np.zeros(int(sr * .4), np.float32)
    hyp = recog(np.concatenate([pad, carrier, np.zeros(int(sr * .06), np.float32), x, pad]), sr)
    return cer('đây là ' + text, hyp), hyp

def work(text):
    init()
    p = f'{CACHE}/{pid(text)}.wav'; mp = p + '.json'
    m = json.load(open(mp))
    if m.get('chk'): return m
    x = sf.read(p, dtype='float32')[0]
    best = (*score(x, text), x)
    k = 0
    while best[0] > 0.06 and k < 6:
        k += 1
        y = finish(*benam(tts_text(text), length=1.1, ratio=1.12))
        c, h = score(y, text)
        if c < best[0]: best = (c, h, y)
    sf.write(p, best[2], 24000)
    m.update({'cer2': round(best[0], 3), 'asr2': best[1], 'chk': 1, 'retries': k})
    json.dump(m, open(mp, 'w'), ensure_ascii=False)
    return m

if __name__ == '__main__':
    rep = json.load(open('/home/claude/build/audio_report.json'))
    todo = [r['text'] for r in rep if r['text'] not in ONOMA and len(r['text'].split()) <= 4 and r['cer'] > 0.06]
    print(len(todo), 'to recheck', flush=True)
    out = []
    with Pool(2) as pl:
        for i, m in enumerate(pl.imap_unordered(work, todo, chunksize=2)):
            out.append(m)
            if i % 40 == 0: print(i, m['text'], m['cer2'], m['asr2'], flush=True)
    bad = sorted([m for m in out if m['cer2'] > 0.15], key=lambda m: -m['cer2'])
    print('DONE still-bad', len(bad))
    for m in bad: print(m['text'], '|', m['asr2'], m['cer2'])
