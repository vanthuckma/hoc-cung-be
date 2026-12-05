# -*- coding: utf-8 -*-
"""Tạo video truyện MP4: hình minh họa chuyển động + lời kể giọng bé trai + phụ đề + nhạc nền nhẹ."""
import os, sys, json, subprocess, math, io
import numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, '/home/claude/build')
from content import STORIES, LINES
from phrases import pid
from build_site import tw_file, TW

W, H, FPS, SR = 960, 540, 24, 24000
OUT = '/home/claude/site/video'; os.makedirs(OUT, exist_ok=True)
CACHE = '/home/claude/build/cache'
FONT = ImageFont.truetype('/home/claude/emo/font/package/700Bold/Baloo2_700Bold.ttf', 46)
FONT_T = ImageFont.truetype('/home/claude/emo/font/package/800ExtraBold/Baloo2_800ExtraBold.ttf', 64)
FONT_S = ImageFont.truetype('/home/claude/emo/font/package/600SemiBold/Baloo2_600SemiBold.ttf', 30)
_png = {}

def emoji_img(e, size):
    k = (e, size)
    if k not in _png:
        f = tw_file(e)
        png = subprocess.run(['rsvg-convert', '-w', str(size), '-h', str(size), f'{TW}/{f}'], capture_output=True, check=True).stdout
        _png[k] = Image.open(io.BytesIO(png)).convert('RGBA')
    return _png[k]

def nam_img(size):
    k = ('nam', size)
    if k not in _png:
        png = subprocess.run(['rsvg-convert', '-w', str(size), '-h', str(size), '/home/claude/build/static/nam.svg'], capture_output=True, check=True).stdout
        _png[k] = Image.open(io.BytesIO(png)).convert('RGBA')
    return _png[k]

def clip(t):
    return sf.read(f'{CACHE}/{pid(t)}.wav', dtype='float32')[0]

PALS = [((222, 240, 214), (253, 240, 210)), ((214, 232, 250), (238, 246, 255)), ((253, 226, 210), (255, 245, 228)),
        ((236, 224, 248), (250, 242, 255)), ((210, 240, 232), (240, 252, 246))]
NIGHT = ((40, 58, 104), (78, 96, 150))

def gradient(c1, c2):
    a = np.linspace(0, 1, H)[:, None, None]
    g = (np.array(c1)[None, None] * (1 - a) + np.array(c2)[None, None] * a).astype(np.uint8)
    return Image.fromarray(np.repeat(g, W, axis=1), 'RGB')

def wrap(text, font, maxw):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if font.getlength(t) <= maxw: cur = t
        else: lines.append(cur); cur = w
    lines.append(cur); return lines

def subtitle(img, text):
    d = ImageDraw.Draw(img)
    lines = wrap(text, FONT, W - 160)
    lh = 58; bh = lh * len(lines) + 26; y0 = H - bh - 22
    d.rounded_rectangle([60, y0, W - 60, H - 22], 28, fill=(255, 253, 246), outline=(230, 220, 196), width=3)
    for i, l in enumerate(lines):
        tw = FONT.getlength(l); d.text(((W - tw) / 2, y0 + 8 + i * lh), l, font=FONT, fill=(47, 74, 92))

def scene(bg, main_e, t, dur, night, text, title=None):
    img = bg.copy()
    # trang trí
    if night:
        for i in range(14):
            s = emoji_img('⭐', 28)
            x = (i * 137) % W; y = 30 + (i * 53) % 220
            a = 0.5 + 0.5 * math.sin(t * 2 + i)
            st = s.copy(); st.putalpha(st.getchannel('A').point(lambda v: int(v * a)))
            img.paste(st, (x, y), st)
    else:
        for i, x0 in enumerate((80, 520)):
            c = emoji_img('☁️', 110)
            x = int((x0 + t * 18 * (1 + i * .5)) % (W + 200)) - 120
            img.paste(c, (x, 26 + i * 40), c)
        d = ImageDraw.Draw(img); d.ellipse([-200, H - 150, W + 200, H + 260], fill=(186, 222, 172))
        for i, e in enumerate(('🌼', '🌷', '🌱', '🌼')):
            f = emoji_img(e, 54); img.paste(f, (40 + i * 270, H - 205 + (i % 2) * 14), f)
    # hình chính: phóng to dần + nhún nhẹ
    k = min(1, t / 0.45)
    size = int(300 * (0.6 + 0.4 * (1 - (1 - k) ** 3)) * (1 + 0.03 * t / max(dur, 1)))
    m = emoji_img(main_e, 320).resize((size, size), Image.LANCZOS)
    y = int(150 - size / 2 + 115 + 10 * math.sin(t * 2.4))
    if title: y -= 20
    img.paste(m, (W // 2 - size // 2, y), m)
    if title:
        d = ImageDraw.Draw(img); tw = FONT_T.getlength(title)
        d.text(((W - tw) / 2 + 3, 383), title, font=FONT_T, fill=(255, 255, 255))
        d.text(((W - tw) / 2, 380), title, font=FONT_T, fill=(47, 74, 92))
        n = nam_img(130); img.paste(n, (W - 170, H - 160), n)
        d.text((40, H - 50), 'Học cùng bé', font=FONT_S, fill=(98, 120, 138))
    elif text:
        subtitle(img, text)
    return img

def music(seconds, seed):
    # giai điệu dân gian (phạm vi công cộng): Twinkle Twinkle / Frère Jacques, rất nhỏ
    tunes = [[60, 60, 67, 67, 69, 69, 67, 0, 65, 65, 64, 64, 62, 62, 60, 0], [60, 62, 64, 60, 60, 62, 64, 60, 64, 65, 67, 0, 64, 65, 67, 0]]
    tune = tunes[seed % 2]; beat = 0.5; n = int(seconds * SR); out = np.zeros(n, np.float32)
    t = 0.0; i = 0
    while t < seconds:
        m = tune[i % len(tune)]; i += 1
        if m:
            L = int(beat * SR); tt = np.arange(L) / SR; f = 440 * 2 ** ((m - 69) / 12)
            env = np.minimum(1, tt / 0.02) * np.exp(-tt * 3.2)
            w = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * env
            s = int(t * SR); e = min(n, s + L); out[s:e] += w[:e - s].astype(np.float32)
        t += beat
    return out * 0.045

def make(i):
    icon, title, pages = STORIES[i]
    night = icon == '🌙'
    segs = [('title', icon, title, clip(title), 1.2)]
    for e, line in pages: segs.append(('page', e, line, clip(line), 1.1))
    segs.append(('end', '⭐', LINES['story_end'], clip(LINES['story_end']), 1.2))
    total = sum(len(s[3]) / SR + 0.5 + s[4] for s in segs)
    voice = np.zeros(int(total * SR) + SR, np.float32); duck = np.ones_like(voice)
    starts, t = [], 0.0
    for s in segs:
        a = s[3]; st = int((t + 0.5) * SR); voice[st:st + len(a)] += a
        duck[max(0, st - 2400):st + len(a) + 2400] = 0.35
        d = len(a) / SR + 0.5 + s[4]; starts.append((t, d)); t += d
    from scipy.ndimage import uniform_filter1d
    duck = uniform_filter1d(duck, 2400)
    mix = voice * 1.0 + music(len(voice) / SR, i) * duck
    mix = mix / max(1, np.max(np.abs(mix)) / 0.95)
    wav = f'/tmp/v{i}.wav'; sf.write(wav, mix, SR)
    name = f'truyen-{i + 1:02d}'
    mp4 = f'{OUT}/{name}.mp4'
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-i', wav, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', '-pix_fmt', 'yuv420p', '-profile:v', 'main',
                          '-c:a', 'aac', '-b:a', '64k', '-shortest', '-movflags', '+faststart', mp4], stdin=subprocess.PIPE)
    prev = None; poster = None
    for k, (s, (t0, d)) in enumerate(zip(segs, starts)):
        pal = NIGHT if night else PALS[k % len(PALS)]
        bg = gradient(*pal)
        nf = int(round(d * FPS))
        for f in range(nf):
            tt = f / FPS
            kind = s[0]
            img = scene(bg, s[1], tt, d, night, None if kind == 'title' else s[2], title if kind == 'title' else None)
            if prev is not None and f < 8:
                img = Image.blend(prev, img, (f + 1) / 8)
            if f == nf - 1: prev = img
            if k == 1 and f == int(FPS * 1.2): poster = img
            p.stdin.write(img.tobytes())
    p.stdin.close(); p.wait()
    poster.convert('RGB').resize((480, 270), Image.LANCZOS).save(f'{OUT}/{name}.jpg', quality=82)
    return {'id': name, 'title': title, 'icon': icon, 'file': f'video/{name}.mp4', 'poster': f'video/{name}.jpg', 'dur': round(total, 1)}

if __name__ == '__main__':
    which = [int(a) for a in sys.argv[1:]] or range(len(STORIES))
    res = []
    for i in which:
        r = make(i); res.append(r); print(r, os.path.getsize('/home/claude/site/' + r['file']) // 1024, 'KB', flush=True)
    if not sys.argv[1:]:
        json.dump(res, open('/home/claude/build/videos.json', 'w'), ensure_ascii=False, indent=1)
