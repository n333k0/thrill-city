# campaign/looks/out/*.jpg -> campaign/looks/t/*.webp (540 px wide), only the ones that changed. python3 campaign/looks/thumbs.py
import glob, os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); os.makedirs(D + '/t', exist_ok=True); n = 0
for f in glob.glob(D + '/out/*.jpg'):
    o = f'{D}/t/{os.path.basename(f)[:-4]}.webp'
    if os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(f): continue
    im = Image.open(f).convert('RGB'); w = 540; im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); im.save(o, quality=80, method=6); n += 1
print(n, 'thumbnails')
