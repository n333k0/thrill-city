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
for d in ('t', 'feed', 'story'): (OUT / d).mkdir(exist_ok=True)
total = 0
for folder, (subs, pre, names) in SETS.items():
    for stem, short in names.items():
        for sub, dest, q in zip(subs, ('', 'feed', 'story'), (88, 85, 85)):
            f = next((SRC / folder / sub).glob(stem + '.*')); im = Image.open(f).convert('RGB'); o = OUT / dest / f'{pre}-{short}.jpg'
            im.save(o, quality=q, optimize=True, progressive=True); total += o.stat().st_size
            if not dest: im.thumbnail((640, 9999)); t = OUT / 't' / f'{pre}-{short}.webp'; im.save(t, quality=80, method=6); total += t.stat().st_size
print(f'{total / 1e6:.1f} MB')
