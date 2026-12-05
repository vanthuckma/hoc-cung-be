# -*- coding: utf-8 -*-
"""Đóng gói app: hình Twemoji, sprite âm thanh MP3, data.js, precache.js, icon, font."""
import os, sys, json, shutil, subprocess, glob, datetime
import numpy as np, soundfile as sf
sys.path.insert(0, '/home/claude/build')
from content import *
from phrases import build, pid

SITE = '/home/claude/site'
TW = '/home/claude/emo/pkg/package'
CACHE = '/home/claude/build/cache'
STATIC = '/home/claude/build/static'
VERSION = datetime.datetime.now().strftime('%Y%m%d-%H%M')

COUNT_OBJS = ['🍎', '🐥', '⭐', '🚗', '🎈', '🐟', '🌸', '🍓', '🐞', '⚽']
STICKERS = ['🦁', '🐼', '🦄', '🐬', '🚀', '🌈', '🍉', '🦖', '🚒', '🐝', '🎂', '🧸', '🦋', '🐢', '🚅', '🍦', '🐧', '🌻', '⚽', '🎈',
            '🦒', '🐙', '🚁', '🍓', '🐨', '🌟', '🦉', '🚜', '🐳', '🏆']
UI = ['🏡', '🌼', '📖', '🎬', '🧩', '⭐', '🎁', '🎨', '🔍', '🐮', '🔢', '🃏', '🎈']

def tw_file(e):
    cps = [f'{ord(c):x}' for c in e]
    cand = ['-'.join(cps), '-'.join(c for c in cps if c != 'fe0f')]
    for c in cand:
        if os.path.exists(f'{TW}/{c}.svg'): return c + '.svg'
    return None

def main():
    if os.path.exists(SITE):
        for p in os.listdir(SITE):
            if p != 'video': shutil.rmtree(f'{SITE}/{p}') if os.path.isdir(f'{SITE}/{p}') else os.remove(f'{SITE}/{p}')
    for d in ['img', 'audio', 'font', 'video']: os.makedirs(f'{SITE}/{d}', exist_ok=True)

    # ---- emoji ----
    emos = set(UI + COUNT_OBJS + STICKERS)
    for cid, icon, title, items in CATS:
        emos.add(icon)
        for it in (items or []):
            if not it[0].startswith('#') and it[0] not in ('circle','square','triangle','rect','star','heart','diamond','oval'): emos.add(it[0])
    for L_ in LETTERS: emos.add(L_[3])
    for s in STORIES:
        emos.add(s[0]); [emos.add(p[0]) for p in s[2]]
    for p in POEMS: emos.add(p[0])
    emo_map, missing = {}, []
    for e in sorted(emos):
        f = tw_file(e)
        if f: shutil.copy(f'{TW}/{f}', f'{SITE}/img/{f}'); emo_map[e] = f
        else: missing.append(e)
    print('emoji', len(emo_map), 'missing', missing)
    bundle = {f: open(f'{SITE}/img/{f}', encoding='utf-8').read() for f in set(emo_map.values())}
    json.dump(bundle, open(f'{SITE}/img/emoji.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for f in set(emo_map.values()): os.remove(f'{SITE}/img/{f}')

    # ---- audio sprites ----
    G = build(); placed = set(); audio = {}; groups = {}
    for g, texts in G.items():
        texts = [t for t in texts if t not in placed]
        if not texts: continue
        parts, t0 = [], 0.0
        gap = np.zeros(int(24000 * .25), np.float32)
        parts.append(gap); t0 = len(gap) / 24000
        for t in texts:
            x = sf.read(f'{CACHE}/{pid(t)}.wav', dtype='float32')[0]
            audio[t] = [g, round(t0 - .03, 3), round(len(x) / 24000 + .09, 3)]
            parts += [x, gap]; t0 += (len(x) + len(gap)) / 24000
            placed.add(t)
        wav = f'/tmp/{g}.wav'; sf.write(wav, np.concatenate(parts), 24000)
        out = f'{SITE}/audio/{g}.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '48k', '-ar', '24000', '-ac', '1', out], check=True)
        groups[g] = f'audio/{g}.mp3'
    # mp3 encoder delay: LAME + decoder ~ 0.05s lead-in handled by gaps (0.25s)
    print('audio groups', len(groups), 'clips', len(audio), 'MB', round(sum(os.path.getsize(f'{SITE}/{p}') for p in groups.values()) / 1e6, 2))

    # ---- videos ----
    videos = json.load(open('/home/claude/build/videos.json')) if os.path.exists('/home/claude/build/videos.json') else []

    # ---- data.js ----
    cats = []
    for cid, icon, title, items in CATS:
        cats.append({'id': cid, 'icon': icon, 'title': title, 'items': items or []})
    data = {'version': VERSION, 'cats': cats, 'numbers': NUMBERS, 'letters': LETTERS, 'calls': CALLS,
            'stories': STORIES, 'poems': POEMS, 'lines': LINES, 'quizCats': GAMES_QUIZ, 'emo': emo_map,
            'audio': audio, 'groups': groups, 'videos': videos, 'countObjs': COUNT_OBJS, 'stickers': STICKERS}
    # check every spoken text exists
    need = [n for c in cats for it in c['items'] for n in [it[1]]] + list(LINES.values()) + list(CALLS.values())
    need += [f'Bạn hãy tìm số {n[1][0].lower()+n[1][1:]} nhé!' for n in NUMBERS]
    miss = [t for t in need if t not in audio]
    print('missing audio', miss[:10], len(miss))

    # ---- static files ----
    for f in os.listdir(STATIC): shutil.copy(f'{STATIC}/{f}', f'{SITE}/{f}')
    sw = open(f'{SITE}/sw.js').read().replace('__VERSION__', VERSION)
    open(f'{SITE}/sw.js', 'w').write('// Phiên bản ' + VERSION + '\n' + sw)
    # font subset (Latin + Vietnamese)
    subprocess.run(['pyftsubset', '/home/claude/emo/font/package/700Bold/Baloo2_700Bold.ttf', '--output-file=' + SITE + '/font/baloo.woff2',
                    '--flavor=woff2', '--unicodes=U+0000-00FF,U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB,U+2013-2026'], check=True)
    # icons
    inner = open(f'{STATIC}/nam.svg').read().split('>', 1)[1].replace('</svg>', '')
    open('/tmp/icon.svg', 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#ffe7a8"/><circle cx="100" cy="100" r="90" fill="#d9efd9"/><g transform="translate(18 16) scale(.82)">' + inner + '</g></svg>')
    for s in (180, 192, 512):
        subprocess.run(['rsvg-convert', '-w', str(s), '-h', str(s), '/tmp/icon.svg', '-o', f'{SITE}/icon-{s}.png'], check=True)
    json.dump({"name": "Học cùng bé", "short_name": "Học cùng bé", "lang": "vi", "id": "./", "start_url": "./", "scope": "./",
               "display": "standalone", "orientation": "any", "background_color": "#fbf6ea", "theme_color": "#fbf6ea",
               "description": "Bé học và chơi tiếng Việt, giọng bé trai, chạy offline.",
               "icons": [{"src": "./icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "./icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"}]},
              open(f'{SITE}/manifest.json', 'w'), ensure_ascii=False, indent=1)

    # ---- precache list (everything except mp4) ----
    files = []
    for root, _, fs in os.walk(SITE):
        for f in fs:
            rel = os.path.relpath(os.path.join(root, f), SITE).replace(os.sep, '/')
            if rel.endswith('.mp4') or rel in ('precache.js',): continue
            files.append('./' + rel)
    files = sorted(set(files + ['./', './precache.js', './data.js']))
    data['precacheCount'] = len(files)
    open(f'{SITE}/data.js', 'w', encoding='utf-8').write('window.APP=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(f'{SITE}/precache.js', 'w').write(f"self.VERSION='{VERSION}';\nself.PRECACHE={json.dumps(files)};\n")
    tot = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(SITE) for f in fs)
    print('files', len(files), 'total MB', round(tot / 1e6, 2), 'version', VERSION)

if __name__ == '__main__':
    main()
