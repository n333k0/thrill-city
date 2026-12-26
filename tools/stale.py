"""Finds small copies that are older than the piece they were made from (this is how old shadows came back once).
   python3 tools/stale.py          lists the poster and Launch copies that no longer match     --fix   makes the poster copies again"""
import os, sys, glob
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageChops, ImageStat
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def pairs():
    for t in glob.glob('posters/t/*.webp'):
        o = f"posters/out/{os.path.basename(t)[:-5]}.jpg"
        if os.path.exists(o): yield o, t
    used = open('launch/all.js').read()
    for t in glob.glob('launch/thumbs/*.jpg'):
        if os.path.basename(t)[:-4].rsplit('-', 1)[0] not in used: continue
        for d in ('campaign/out/', 'motion/out/', 'social/out/'):
            o = d + os.path.basename(t)
            if os.path.exists(o): yield o, t; break
def cmp(p):
    a, b = (Image.open(x).convert('RGB') for x in p)
    if abs(a.width / a.height - b.width / b.height) > .02: return 99, *p
    a.draft('RGB', (400, 400)); s = (160, round(160 * a.height / a.width)); return ImageStat.Stat(ImageChops.difference(a.resize(s), b.resize(s)).convert('L')).mean[0], *p
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex: R = [r for r in ex.map(cmp, list(pairs()), chunksize=16) if r[0] > 3]
    for d, o, t in sorted(R, reverse=True):
        print(f'{d:5.1f}  {t}  differs from  {o}')
        if '--fix' in sys.argv and t.startswith('posters/'): w, h = Image.open(t).size; Image.open(o).convert('RGB').resize((w, h), Image.LANCZOS).save(t, quality=80, method=6)
    print(len(R), 'old copies')
