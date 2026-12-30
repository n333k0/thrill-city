"""Cuts Google Sans Flex (SIL OFL, colour/type-OFL.txt) into colour/type.js: capitals, figures and signs at the nine corners of width and weight.
The font only has those nine masters, so a letter drawn between them is exact. Run: python3 colour/src/glyphs.py <GoogleSansFlex.ttf>"""
import sys, json, os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:!?&+-/'’()%$#@Ññ"
W, H = (25, 100, 151), (1, 400, 1000); out = {}
for a in W:
    for b in H:
        f = instantiateVariableFont(TTFont(sys.argv[1]), dict(opsz=144, ROND=0, slnt=0, wdth=a, wght=b)); m = f.getBestCmap(); gl = f['glyf']
        for c in CH:
            n = m.get(ord(c));
            if not n: continue
            co, ends, fl = gl[n].getCoordinates(gl); g = out.setdefault(c, dict(a=[], e=list(map(int, ends)), f=''.join('1' if x & 1 else '0' for x in fl), p=[]))
            g['a'].append(f['hmtx'][n][0]); g['p'].append([int(round(v)) for xy in co for v in xy]); assert len(g['p'][0]) == len(g['p'][-1])
s = '// Google Sans Flex (SIL Open Font Licence, see type-OFL.txt), cut by src/glyphs.py. a: advance, e: contour ends, f: on-curve, p: points, each at the nine corners (width 25, 100, 151 by weight 1, 400, 1000).\nexport const CAP = 1432, G = ' + json.dumps(out, separators=(',', ':'), ensure_ascii=False) + ';\n'
p = os.path.join(os.path.dirname(__file__), '..', 'type.js'); open(p, 'w').write(s); print(len(s) // 1024, 'KB', len(out))
