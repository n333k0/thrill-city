# cuts the wide swipe boards into three slides: python3 posters/swipe.py <folder with sw-<id>.png>   (from thrill-city/)
import sys, glob, os
from PIL import Image
for f in glob.glob(sys.argv[1] + '/sw-*.png'):
    im = Image.open(f).convert('RGB'); i = os.path.basename(f)[3:-4]
    for k in range(3): im.crop((k * 1080, 0, k * 1080 + 1080, 1350)).save(f'posters/out/swipe-{i}-{k + 1}.jpg', quality=86, optimize=True, progressive=True)
