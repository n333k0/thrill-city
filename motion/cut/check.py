"""First and last frame of every shot, side by side, to spot a stray frame of another scene.   python3 motion/cut/check.py out.jpg"""
import sys, numpy as np
from PIL import Image, ImageDraw
from cut import clip, SRC, B
from films import FILMS
P = []
for n, f in FILMS.items():
    for L in [f['shots']] + [r for _, s in f['shots'] for r in s.get('rows', [])]:
        for i, (b, s) in enumerate(L):
            if s.get('src') not in SRC: continue
            z = L[i + 1][0] if i + 1 < len(L) else (20 if L is not f['shots'] else f['beats']); V = clip(s['src']); q = SRC[s['src']][3]; a, e = s['t'] * q, (s['t'] + ((z - b) * B - 1 / 30) * s['v']) * q + (s['v'] < .75); P.append((f'{n[:9]} {b} {s["src"]}{s["t"]:.2f}-{e / q:.2f}', V[int(a)], V[min(len(V) - 1, int(e))]))
c = Image.new('RGB', (10 * 200, (len(P) + 9) // 10 * 122)); d = ImageDraw.Draw(c)
for i, (t, x, y) in enumerate(P):
    for k, m in enumerate((x, y)): m = Image.fromarray(m); m.thumbnail((97, 105)); c.paste(m, (i % 10 * 200 + k * 98, i // 10 * 122))
    d.text((i % 10 * 200, i // 10 * 122 + 107), t, fill='white')
c.save(sys.argv[1]); print(len(P))
