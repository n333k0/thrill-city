"""The main stage. Blender -b -P stage.py -- outdir scale samples"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT, SC, SPP = sys.argv[sys.argv.index('--')+1:][:3]; os.makedirs(OUT, exist_ok=True)
clean(); steel = mat('steel', (.32,.32,.34), .38, .9); black = mat('black', (.012,.012,.014), .45); deck = mat('deck', (.02,.02,.022), .25); ground = mat('ground', (.03,.03,.033), .35); led = mat('led', (0,0,0), .3, 0, (1,1,1), 0); tr = mat('track', (.5,.5,.52), .35, .6); leaf = mat('leaf', (.012,.014,.012), .7); bulb = mat('bulb', (1,1,1), .5, 0, (1,1,1), 0); strip = mat('strip', (1,1,1), .5, 0, (1,1,1), 0)
box(0, 0, -.05, 400, 400, .1, ground)
S, Z = 13.0, 2.7; box(0, 6, 1.0, 34, 14, 2.0, deck, bevel=.03); box(0, -1.03, 1.0, 34, .06, 1.9, black)                      # the deck
for i in range(17): box(-16 + i*2, -1.08, 1.0, .05, .05, 1.7, steel)
box(0, 5.0, Z + S/2, S + .5, .5, S + .5, black, 'frame', bevel=.05); scr = box(0, 4.72, Z + S/2, S, .04, S, led, 'screen')
T = []
for x in (-7.6, 7.6): T += truss((x, 5.2, 0), (x, 5.2, 18.2), .8, .8)
T += truss((-17, 5.2, 17.8), (17, 5.2, 17.8), .8, .85)
for x in (-16.6, 16.6): T += truss((x, 5.2, 0), (x, 5.2, 17.8), .8, .8)
for x in (-12.1, 12.1): T += truss((x-4, 3.6, 12.6), (x+4, 3.6, 12.6), .5, .6)
rods('truss', [(tuple(a), tuple(b)) for a, b in T], .035, steel)
F = []                                                                                                                  # scaffolding wings
for s in (-1, 1):
    for i in range(4):
        for j in range(6): x, z = s*(8.6 + i*2.4), 2 + j*2.5; F += [((x, 7.5, z), (x, 7.5, z+2.5))]; i < 3 and F.extend([((x, 7.5, z+2.5), (x+s*2.4, 7.5, z+2.5)), ((x, 7.5, z), (x+s*2.4, 7.5, z+2.5))])
rods('scaff', F, .03, steel)
for s in (-1, 1):                                                                                                       # speaker hangs and subs
    for i in range(12): a = .035*i*1.3; box(s*12.1, 1.2 - .012*i*i, 14.2 - i*.5, 1.5, .9, .46, black, 'pa', (a, 0, 0), .03)
    for i in range(3): box(s*(9 + i*1.6), -2.1, .75, 1.5, 1.1, 1.5, black, 'sub', bevel=.03)
box(0, 1.6, 2.55, 4.6, 1.0, 1.1, black, 'booth', bevel=.04); box(0, 1.07, 2.55, 4.5, .03, .06, strip); 
for x in (-1.1, 0, 1.1): box(x, 1.6, 3.16, .62, .55, .12, black, bevel=.02)
R = 15.5; P = coaster(0, 26, R, 4, tr, 1.4, 90)
for i in range(46, 196, 2): ball(*(P[i] + Vector((0, -1.0, 0))), .15, bulb, 'bulb')
rods('legs', [((s*(17+k*5), 27+k, 0), (s*(11.5-k*1.2), 27, 29-k*10)) for s in (-1,1) for k in range(3)], .5, tr, 10); rods('fence', [((x, -3.4, 0), (x, -3.4, 1.15)) for x in range(-24, 25)] + [((-24, -3.4, 1.15), (24, -3.4, 1.15))], .03, steel)
hill = [(-130 + i*4, 80, 9 + 7*math.sin(i*.33) + 4*math.sin(i*.71+1)) for i in range(66)]; curve('hillrail', hill, .3, tr); rods('hilllegs', [((x, 80, 0), (x, 80, z)) for x, _, z in hill[::2]], .2, tr)
for i, (x, y, h) in enumerate([(-30, 20, 15), (-35, 24, 18), (-26, 30, 13), (29, 19, 16), (34, 26, 19), (39, 21, 14), (-43, 30, 16), (46, 32, 17)]): palm(x, y, h, leaf, i)
L = [-15.6, -13, -10.4, -7.9, -4.7, -1.6, 1.6, 4.7, 7.9, 10.4, 13, 15.6]
for i, x in enumerate(L):
    g = 'A' if i % 2 == 0 else 'B'; box(x, 4.9, 17.1, .42, .42, .6, black, bevel=.05); spot(x, 4.6, 16.9, (x*(2.6 if abs(x) > 6 else 5.5), -26 - abs(x)*.6, (3 + (i%3)*7) if abs(x) > 6 else 30), 16000 if abs(x) > 6 else 9000, g, 4.2)
for i, x in enumerate((-16, -13.6, -11.2, -8.9, 8.9, 11.2, 13.6, 16)):
    g = 'B' if i % 2 == 0 else 'A'; box(x, 1.5, 2.35, .42, .42, .6, black, bevel=.05); spot(x, 1.4, 2.7, (x*2.3, 10, 40), 34000, g, 4.5)
for s in (-1, 1): area(s*21, -4, 9, (s*8, 8, 6), 5, 5, 2600, 'A' if s < 0 else 'B'); area(s*16, 34, 2, (s*6, 27, 24), 8, 4, 9000, 'B' if s < 0 else 'A')
camera((0, -46, 4.6), (0, 6, 10.9), 40); bg = world((.35,.45,.8), .012); haze(.008); s = setup(1680, 1050, int(SPP), scale=int(SC))
W = 13.0/2; json.dump(corners([(-W, 4.7, Z+S), (W, 4.7, Z+S), (W, 4.7, Z), (-W, 4.7, Z)]), open(OUT + '/quad.json', 'w'))
def glow(m, p): next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Emission Strength'].default_value = p
for name in (sys.argv[-1].split(',') if ',' in sys.argv[-1] or sys.argv[-1] in 'screen A B night' and sys.argv[-1] != SPP else ['screen', 'A', 'B', 'night']):
    for o in D.objects:
        if o.type == 'LIGHT': o.hide_render = o['group'] != name
    glow(led, 3.2 if name == 'screen' else 0); glow(bulb, 26 if name == 'night' else 0); glow(strip, 6 if name == 'screen' else 0); bg.inputs[1].default_value = .05 if name == 'night' else 0
    s.render.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True); print('DONE', name)
