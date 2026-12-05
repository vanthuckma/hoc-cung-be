# -*- coding: utf-8 -*-
import hashlib
from content import *

TTS_FIX = {"Tàu Shinkansen":"Tàu Shin can xen","Kèn trumpet":"Kèn trum pét","Kèn saxophone":"Kèn xắc xô phôn",
 "Chuột hamster":"Chuột ham xtơ","Quả kiwi":"Quả ki uy","Ghế sofa":"Ghế sô pha","Xe taxi":"Xe tắc xi",
 "Bánh flan":"Bánh phờ lan","Đàn piano":"Đàn pi a nô","Đàn vi ô lông":"Đàn vi ô lông","Ca nô":"Ca nô"}

def lower1(s):
    return s[0].lower() + s[1:] if s else s

def pid(text):
    return hashlib.md5(text.encode('utf-8')).hexdigest()[:10]

def tts_text(t):
    for k, v in TTS_FIX.items():
        t = t.replace(k, v).replace(lower1(k), lower1(v))
    return t

def build():
    """returns dict group -> list of display texts (unique within group)"""
    G = {}
    def add(g, t):
        G.setdefault(g, [])
        if t not in G[g]: G[g].append(t)
    for cid, icon, title, items in CATS:
        if items is None: continue
        g = 'c_' + cid
        add(g, title)
        for e, n in items:
            add(g, n); add(g, f"Bạn hãy tìm {lower1(n)} nhé!")
            if n in CALLS: add(g, CALLS[n])
    add('c_numbers', 'Bé tập đếm')
    for d, n in NUMBERS:
        add('c_numbers', n)
        add('c_numbers', f"Bạn hãy tìm số {lower1(n)} nhé!")
    add('c_letters', 'Làm quen chữ')
    for L, s, w, e in LETTERS:
        add('c_letters', s); add('c_letters', w); add('c_letters', f"Bạn hãy tìm chữ {s} nhé!")
    for i, (e, t, pages) in enumerate(STORIES):
        add('stories', t)
        for _, line in pages: add('stories', line)
    for i, (e, t, body) in enumerate(POEMS):
        add('poems', t)
        for line in body.split('\n'): add('poems', line)
    for k, v in LINES.items(): add('common', v)
    for v in set(CALLS.values()): add('common', v)
    for cid, icon, title, items in CATS: add('common', title)
    return G

if __name__ == '__main__':
    G = build()
    print({k: len(v) for k, v in G.items()}, sum(len(v) for v in G.values()))
