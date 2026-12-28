"""Adds a folder of finished pictures to the Pictures page. python3 pictures/add.py
For each one: the picture (all/<id>.jpg), its 640 px copy (all/t/<id>.webp) and the two sizes to post (all/feed/<id>.jpg 4:5, all/story/<id>.jpg 9:16).
The heavy originals stay on the owner's computer, in ~/Developer/RASA/sources/thrill-city. After running it, add a line per picture in list.js."""
import pathlib, sys
from PIL import Image
SRC = pathlib.Path.home() / 'Developer/RASA/sources/thrill-city/pictures-2026-12-28'
OUT = pathlib.Path(__file__).parent / 'all'
SETS = {
    'after-dark': (('01-Originals', '02-Feed-4x5', '03-Story-9x16'), 'dk', {
        '01-Scream': 'scream', '02-Under-the-loop': 'loop', '03-White-noise': 'white', '04-Double-exposure': 'double', '05-Mirror-horse': 'mirror', '06-Night-bloom': 'bloom',
        '07-Runaway': 'runaway', '08-Face-off': 'faceoff', '09-The-drop': 'drop', '10-In-the-booth': 'booth', '11-Cloud-city': 'cloud', '12-Almost-touching': 'touch',
        '13-Come-with-me': 'come', '14-Afterimage': 'after', '15-Crowdsurf': 'surf', '16-Last-ride': 'last'}),
    'one-more-art': (('01-Originales', '02-Flyer-4x5', '03-Story-9x16'), 'om', {
        '01-Ciudad-de-vinilo': 'vinyl', '02-Caballo-en-las-nubes': 'horse', '03-Loop-lunar': 'moon', '04-Subgrave': 'sub', '05-Ciudad-flotante': 'float', '06-Doble-vuelta': 'twice',
        '07-Esfera': 'sphere', '08-Carrusel': 'carousel', '09-Surcos': 'grooves', '10-Primera-fila': 'front', '11-Aurora': 'aurora', '12-Orbita': 'orbit'}),
}
# the second pack: one master per scene and its two sizes. The four with the logo built into the scene are flyers, so they go to posters/
PACK = SRC / 'complete-pack'
CLEAN = {'05-High-Voltage': 'voltage', '06-Turntable': 'turntable', '07-Orbit': 'crowd', '08-Floating-City': 'island', '09-Blue-Loop': 'blue', '10-Ghost-Horse': 'ghost', '11-Red-Carousel': 'valley', '12-Bloom': 'flowers'}
SIGNS = {'01-Magic-Mountain': 'valley', '02-Blue-Hour': 'blue', '03-Front-Row': 'stage', '04-Silver-Rain': 'rain'}
for d in ('t', 'feed', 'story'): (OUT / d).mkdir(exist_ok=True)
total = 0
for folder, (subs, pre, names) in SETS.items():
    for stem, short in names.items():
        for sub, dest, q in zip(subs, ('', 'feed', 'story'), (88, 85, 85)):
            f = next((SRC / folder / sub).glob(stem + '.*')); im = Image.open(f).convert('RGB'); o = OUT / dest / f'{pre}-{short}.jpg'
            im.save(o, quality=q, optimize=True, progressive=True); total += o.stat().st_size
            if not dest: im.thumbnail((640, 9999)); t = OUT / 't' / f'{pre}-{short}.webp'; im.save(t, quality=80, method=6); total += t.stat().st_size
def web(src, o, q):
    global total
    Image.open(src).convert('RGB').save(o, quality=q, optimize=True, progressive=True); total += o.stat().st_size
def small(src, o, w):
    global total
    im = Image.open(src).convert('RGB'); im.thumbnail((w, 9999)); im.save(o, quality=80, method=6); total += o.stat().st_size
for stem, short in CLEAN.items():
    f = PACK / '04-Masters' / f'{stem}.png'; web(f, OUT / f'cp-{short}.jpg', 88); small(f, OUT / 't' / f'cp-{short}.webp', 640)
    for size, dest in (('Feed', 'feed'), ('Story', 'story')): web(next(p for p in PACK.rglob(f'{stem}-{size}.jpg') if 'Logo-arriba' not in p.parts), OUT / dest / f'cp-{short}.jpg', 85)
POST = OUT.parent.parent / 'posters'
for stem, short in SIGNS.items():
    for size in ('Feed', 'Story'): web(PACK / '03-Logo-central' / f'{stem}-{size}.jpg', POST / 'out' / f'sign-{short}-{size.lower()}.jpg', 85)
    small(PACK / '03-Logo-central' / f'{stem}-Feed.jpg', POST / 't' / f'sign-{short}-feed.webp', 540)
print(f'{total / 1e6:.1f} MB')
