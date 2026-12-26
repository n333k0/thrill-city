"""Small copies for launch/all.html, always made again from the piece each card opens, so a copy can never be older than its original.
   python3 launch/thumbs.py            run it after any flyer, Story or film on that page changes, then raise ?r= in all.js"""
import re, os, sys
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); s = open('launch/all.js').read(); D = {'C': 'campaign/out/', 'F': 'motion/out/', 'S': 'social/out/'}; L = {}
for v, f, t in re.findall(r"([CFS]) \+ '([^']+)', '([^']+)'", s): L[t] = D[v] + f.replace('.mp4', '.jpg')
for k, n in re.findall(r"\.\.\.(fe|st)\('([^']+)'\)", s): t = f"{n}-{'feed' if k == 'fe' else 'story'}"; L[t] = f'campaign/out/{t}.jpg'
miss = [f for f in L.values() if not os.path.exists(f)]
if miss: print('MISSING', miss)
for t, f in L.items():
    if f in miss: continue
    p = f'launch/thumbs/{t}.jpg'; im = Image.open(f).convert('RGB'); im.thumbnail((747, 560), Image.LANCZOS); im.save(p, quality=82, optimize=True)
print(len(L), 'made'); print('not used any more:', [x for x in os.listdir('launch/thumbs') if x[:-4] not in L])
