"""Three places at night with big screens. Blender -b -P city.py -- highway|corner|street|tunnel outdir scale samples [layers]
highway = a wide billboard over a palm lined road; corner = a tall screen that wraps the corner of a building; street = three lit panels on a pavement; tunnel = a way in with screens on every side."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
A = sys.argv[sys.argv.index('--')+1:]; WHAT, OUT, SC, SPP = A[0], A[1], int(A[2]), int(A[3]); LAY = A[4].split(',') if len(A) > 4 else ['screen', 'A', 'B', 'night']; os.makedirs(OUT, exist_ok=True); clean(); r = random.Random(7)
steel = mat('steel', (.22, .22, .24), .45, .8); black = mat('black', (.015, .015, .017), .5); leaf = mat('leaf', (.10, .12, .10), .6); wall = mat('wall', (.10, .10, .11), .75); wall2 = mat('wall2', (.045, .045, .05), .6); glass = mat('glass', (.02, .022, .03), .08, .2); conc = mat('conc', (.16, .16, .165), .8); led = mat('led', (0, 0, 0), .3, 0, (1, 1, 1), 0); lamp = mat('lamp', (1, 1, 1), .5, 0, (1, 1, 1), 0); win = mat('win', (.6, .6, .6), .5, 0, (1, 1, 1), 0); red = mat('red', (1, 1, 1), .5, 0, (1, 1, 1), 0); paint = mat('paint', (.55, .55, .55), .6)
_palm = palm
def palm(x, y, h, m, seed=0): _palm(x, y, h, m, seed, 34)
def wet(name, col, lo, hi, sc):
    """a road after rain: puddles that mirror, dry asphalt between them"""
    m = mat(name, col, .5); nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); g = nt.nodes.new('ShaderNodeNewGeometry'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = 5; k = nt.nodes.new('ShaderNodeMapRange'); k.inputs['From Min'].default_value = .42; k.inputs['From Max'].default_value = .6; k.inputs['To Min'].default_value = lo; k.inputs['To Max'].default_value = hi; nt.links.new(g.outputs['Position'], n.inputs['Vector']); nt.links.new(n.outputs[0], k.inputs[0]); nt.links.new(k.outputs[0], b.inputs['Roughness']); f = nt.nodes.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value = 34; f.inputs['Detail'].default_value = 6; nt.links.new(g.outputs['Position'], f.inputs['Vector']); bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .16; bp.inputs['Distance'].default_value = .02; nt.links.new(f.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal']); return m
road = wet('road', (.022, .022, .025), .07, .42, .16)
def tower(x, y, w, d, h, m=wall2, lit=.3, fl=3.4, bay=2.6, seed=0):
    """a building with floors, piers and some windows left on"""
    q = random.Random(seed); box(x, y, h/2, w, d, h, m); nf = int(h/fl); nb = max(2, int(w/bay)); on, off = [], []
    for j in range(1, nf):
        for i in range(nb): (on if q.random() < lit else off).append((x-w/2+(i+.5)*w/nb, y-d/2-.03, j*fl+fl*.5, w/nb*.72, fl*.58))
        box(x, y-d/2-.1, j*fl, w, .24, .22, m)
    for L, mt, nm in ((on, win, 'on'), (off, glass, 'off')):
        if L: v = [p for a, b, c, e, f in L for p in ((a-e/2, b, c-f/2), (a+e/2, b, c-f/2), (a+e/2, b, c+f/2), (a-e/2, b, c+f/2))]; mesh(nm, v, [(i*4, i*4+1, i*4+2, i*4+3) for i in range(len(L))], mt)
    for i in range(nb+1): box(x-w/2+i*w/nb, y-d/2-.12, h/2, .26, .3, h, m)
    box(x, y, h+.4, w+.5, d+.5, .8, m)
def car(x, y, s=1, col=black):
    """a parked car seen from behind or in front: enough for a silhouette and a pair of lights"""
    box(x, y, .62, 1.85, 4.4, .62, col, bevel=.22); box(x, y+.15*s, 1.12, 1.6, 2.3, .62, glass, bevel=.28)
    for i in (-1, 1): box(x+i*.66, y-2.2*s, .74, .42, .06, .13, red if s > 0 else lamp); [box(x+i*.82, y+k*1.35, .33, .22, .66, .66, black, bevel=.1) for k in (-1, 1)]
def street_lamp(x, y, h, to, g, pw=900): rods('pole', [((x, y, 0), (x, y, h)), ((x, y, h), (x+to*1.9, y, h+.35))], .075, steel, 8); box(x+to*2.1, y, h+.33, .8, .28, .1, lamp); spot(x+to*2.1, y, h+.2, (x+to*2.1, y, 0), pw, g, 130, 1, .25)
def screen(pts, m=led, depth=.5):
    """a lit face with a frame behind it, corners clockwise from the top left"""
    mesh('screen', pts, [(3, 2, 1, 0)], m); a, b, c, d = map(Vector, pts); n = (b-a).cross(d-a).normalized(); n = -n if n.y > 0 else n; e = .16; u = (b-a).normalized(); w = Vector((0, 0, 1)); P = [a-u*e+w*e, b+u*e+w*e, c+u*e-w*e, d-u*e-w*e]; bk = [p-n*depth for p in P]; P = [p-n*.03 for p in P]; mesh('frame', [tuple(p) for p in P+bk], [(0, 1, 2, 3), (7, 6, 5, 4)]+[(i, (i+1) % 4, 4+(i+1) % 4, 4+i) for i in range(4)], black); QUADS.append([tuple(p) for p in pts])
QUADS = []; box(0, 60, -.05, 500, 500, .1, road)
if WHAT == 'highway':
    W, H, Z = 21.0, 11.8, 8.6; X = 0; screen([(X-W/2, 0, Z+H), (X+W/2, 0, Z+H), (X+W/2, 0, Z), (X-W/2, 0, Z)], depth=1.1); T = []
    for x in (-5.2, 5.2): box(X+x, 1.1, Z/2, .9, .9, Z, steel, bevel=.06)
    T += truss((X-W/2, 1.7, Z+1.2), (X+W/2, 1.7, Z+1.2), 1.1, 1.3); T += truss((X-W/2, 1.7, Z+H-1.2), (X+W/2, 1.7, Z+H-1.2), 1.1, 1.3); T += [((X-W/2, -1.3, Z-1.75), (X+W/2, -1.3, Z-1.75))]+[((X-W/2, z, Z-.85), (X+W/2, z, Z-.85)) for z in (-1.3,)]+[((X-W/2+i*W/14, -1.3, Z-1.75), (X-W/2+i*W/14, -1.3, Z-.85)) for i in range(15)]; rods('truss', [(tuple(a), tuple(b)) for a, b in T], .045, steel); box(X, -.7, Z-1.8, W, 1.25, .08, steel)
    for i in range(9): palm(-34+i*2.1+r.uniform(-.6, .6), 10+i*7, 14+r.uniform(-2, 3), leaf, i); palm(34-i*2.0+r.uniform(-.6, .6), 8+i*7, 13+r.uniform(-2, 3), leaf, 40+i)
    palm(-15.6, 3, 17.5, leaf, 91); palm(15.8, 5, 19.5, leaf, 92); palm(20.5, 1, 15.5, leaf, 95)
    for s in (-1, 1): [spot(s*(14.6+k*2.2), -3+k*9, .4, (s*(16+k*1.6), 4+k*9, 17), 5200, 'A' if (s < 0) == (k % 2 == 0) else 'B', 60, 1, .3) for k in range(4)]
    for i in range(14): h = r.uniform(9, 34); tower(-92+i*14, 95+r.uniform(-8, 8), r.uniform(9, 15), 10, h, wall2, .34, seed=i)
    for x in (-13.5, 13.5): box(x, 40, .42, .35, 260, .84, conc)
    for x in (-4.6, 4.6): [box(x, -34+j*7, .012, .16, 3.2, .02, paint) for j in range(22)]
    rods('rail', [((s*14.2, y, 0), (s*14.2, y, .9)) for s in (-1, 1) for y in range(-34, 60, 3)]+[((s*14.2, -34, .9), (s*14.2, 60, .9)) for s in (-1, 1)], .05, steel)
    car(-9.2, 2, 1); car(8.4, -5, -1); car(-2.0, 24, 1); car(9.6, 21, -1); street_lamp(-15.2, 14, 9.5, 1, 'night'); street_lamp(15.2, 30, 9.5, -1, 'night')
    for i, x in enumerate((-9, -4.5, 4.5, 9)): spot(x, 2.6, Z+H+.4, (x*2.6, 34, 70), 30000, 'A' if i % 2 else 'B', 5)
    for s in (-1, 1): area(s*22, -2, .6, (s*27, 18, 14), 6, 1.5, 3800, 'A' if s < 0 else 'B')
    camera((-3.0, -36, 2.6), (.6, 0, 9.7), 30.5); size = (1440, 900); hz = .006
if WHAT == 'corner':
    H, Z, B = 25.0, 6.4, 15.5; ang = math.radians(43); a = Vector((-math.cos(ang), math.sin(ang), 0)); b = Vector((math.cos(ang), math.sin(ang), 0)); P0 = Vector((0, 0, 0)); L1, L2 = P0+a*B, P0+b*B; z = lambda p, h: (p.x, p.y, h)
    foot = [P0+Vector((0, .5, 0)), P0+Vector((0, .5, 0))+b*24, P0+Vector((0, .5, 0))+b*24+a*24, P0+Vector((0, .5, 0))+a*24]; mesh('tower', [z(p, h) for h in (0, 46) for p in foot], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], wall)
    for d, e in ((a, -b), (b, -a)):                                                                       # floors, piers and windows above and beside the screens
        for j in range(13):
            for i in range(9):
                q0 = foot[0]+d*(i*2.62+.35)+e*.03; q1 = foot[0]+d*(i*2.62+2.3)+e*.03; h0 = 4.9+j*3.2; 
                if h0+2.2 > Z-.4 and h0 < Z+H+.3 and i*2.62 < B: continue
                mesh('w', [z(q0, h0), z(q1, h0), z(q1, h0+2.2), z(q0, h0+2.2)], [(0, 1, 2, 3)], win if r.random() < .28 else glass)
        for i in range(10): p = foot[0]+d*(i*2.62)+e*.12; c = box(p.x, p.y, 23.5, .3, .3, 45, wall); c.rotation_euler.z = math.atan2(d.y, d.x)
        for i in range(6): p = foot[0]+d*(i*3.9+2.1)+e*.05; q = p+d*3.0; mesh('shop', [z(p, .5), z(q, .5), z(q, 3.7), z(p, 3.7)], [(0, 1, 2, 3)], lamp if i % 2 == 0 else glass)
        p = foot[0]+d*11.8+e*.7; c = box(p.x, p.y, 4.25, 23.8, 1.5, .28, black); c.rotation_euler.z = math.atan2(d.y, d.x)
    screen([z(L1, Z+H), z(P0, Z+H), z(P0, Z), z(L1, Z)], depth=.45); screen([z(P0, Z+H), z(L2, Z+H), z(L2, Z), z(P0, Z)], depth=.45)
    for i, (x, y, w, h) in enumerate([(-31, 16, 17, 30), (-50, 34, 20, 44), (33, 18, 18, 26), (52, 32, 20, 40), (-20, 70, 22, 56), (12, 78, 24, 66), (38, 72, 20, 50), (-44, 78, 22, 38)]): tower(x, y, w, 14, h, wall2, .32, seed=20+i)
    for x in (-7.5, 7.5): palm(x*2.0, -4.2, 9.5, leaf, int(x)+60)
    box(0, 3, .08, 60, 11, .16, conc); [box(-13+i*2.2, -9.5, .012, 1.05, 4.2, .02, paint) for i in range(13)]; car(-14.5, -14.5, 1); car(12.8, -9.5, -1); car(17.4, -15, -1)
    for s in (-1, 1): street_lamp(s*12.5, -4.5, 8, s, 'night', 700); area(s*26, 2, 6, (s*31, 10, 22), 5, 3, 2600, 'A' if s < 0 else 'B'); spot(s*13.8, -5.6, .3, (s*15, -4.2, 9.5), 900, 'A' if s < 0 else 'B', 70, 1, .2); spot(s*3, 9, 46.5, (s*42, 60, 96), 60000, 'A' if s > 0 else 'B', 5); spot(s*8, 12, 46.5, (s*64, 40, 80), 60000, 'B' if s > 0 else 'A', 5)
    PPL = [(-5.2, -6.1), (-4.4, -6.4), (3.6, -7.2), (6.1, -5.4), (-9.8, -5.6), (9.6, -6.2), (.4, -9.6)]
    camera((0, -37, 1.75), (0, 0, 15.2), 27); size = (1440, 1440); hz = .006
if WHAT == 'street':
    W, H, Z = 2.15, 3.82, .62; 
    for i, x in enumerate((-3.35, 0, 3.35)):
        screen([(x-W/2, 0, Z+H), (x+W/2, 0, Z+H), (x+W/2, 0, Z), (x-W/2, 0, Z)], depth=.34); box(x, .2, .27, .5, .22, .7, steel, bevel=.02); box(x, .17, .06, 1.7, .5, .12, black, bevel=.02)
    box(0, 4, .06, 90, 14, .12, wet('pave', (.05, .05, .053), .1, .5, .5)); box(0, -3.06, .07, 90, .3, .16, conc)
    for i in range(60): box(-30+i*1.05, 4, .124, .018, 14, .004, black)
    for i, (x, w, h) in enumerate([(-19, 11, 17), (-7.5, 11, 24), (4, 11, 26), (15.5, 11, 28), (27, 11, 16), (-31, 11, 26)]): tower(x, 20, w, 9, h, wall2, .22, 3.0, 1.7, 70+i); [box(x-w/2+1.9+k*3.4, 15.35, 1.75, 2.5, .08, 2.6, lamp if (i+k) % 3 == 0 else glass) for k in range(3)]
    for i, x in enumerate((-10.5, 7.6, 13)): palm(x, 6.4, 8.5+i, leaf, 80+i); spot(x+.8, 5.2, .3, (x, 6.4, 9), 520, 'A' if i % 2 else 'B', 70, 1, .2)
    street_lamp(-7.6, 2.2, 6.6, 1, 'night', 420); street_lamp(9.6, 2.2, 6.6, -1, 'night', 420); car(-11.5, 9.3, 1); 
    for s in (-1, 1): area(s*8.5, 5.5, 3.2, (s*3, 14, 6), 3, 3, 700, 'A' if s < 0 else 'B'); area(s*1.7, 2.6, .25, (s*1.7, 12, 7), 2, .4, 620, 'B' if s < 0 else 'A')
    camera((-1.1, -9.8, 1.6), (.08, 0, 2.42), 33); size = (1440, 900); hz = .012
if WHAT == 'tunnel':
    X, H, L, g = 2.9, 3.7, 10.5, .14; Y0 = 0.0                                                             # walls, ceiling and the end, all screens, over a black mirror floor
    screen([(-X, Y0, H), (-X, L, H), (-X, L, g), (-X, Y0, g)], depth=.02); screen([(X, L, H), (X, Y0, H), (X, Y0, g), (X, L, g)], depth=.02); screen([(-X+g*2, L+.1, H-g), (X-g*2, L+.1, H-g), (X-g*2, L+.1, g*2), (-X+g*2, L+.1, g*2)], depth=.02); screen([(-X+g*2.4, Y0, H+.12), (X-g*2.4, Y0, H+.12), (X-g*2.4, L, H+.12), (-X+g*2.4, L, H+.12)], depth=.02)
    for o in list(D.objects):
        if o.name.startswith('frame'): D.objects.remove(o)
    for x in (-X-.12, X+.12): box(x, L/2, H/2, .1, L+3, H+.6, black)
    box(0, L/2, H+.3, X*2+.4, L+3, .1, black); box(0, L+.3, H/2, X*2+.4, .1, H+.6, black)
    for x in (-X, X): rods('trim', [((x, Y0, H+.05), (x, L, H+.05)), ((x, Y0, .06), (x, L, .06)), ((x, L, 0), (x, L, H))], .05, steel, 8)
    floor = wet('floor', (.012, .012, .014), .05, .2, .5); box(0, L/2, .004, X*2, L+8, .008, floor); [box(0, i*1.5, .009, X*2, .014, .004, black) for i in range(-2, 11)]; [box(x, L/2, .009, .014, L+8, .004, black) for x in (-1.45, 0, 1.45)]
    for s in (-1, 1): area(s*1.6, -2.2, 3.0, (s*.6, 4, 0), 1.2, .4, 60, 'A' if s < 0 else 'B')
    camera((0, -3.05, 1.5), (0, 8, 1.72), 19.5); size = (1440, 900); hz = .012
bg = world((.35, .42, .8), .012); haze(hz); s = setup(*size, SPP, scale=SC); s.eevee.volumetric_end = 160
json.dump([corners(q) for q in QUADS], open(OUT+'/quads.json', 'w')); json.dump([corners([(x, y, -z) for x, y, z in q]) for q in QUADS], open(OUT+'/mirror.json', 'w'))
def glow(m, p): next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Emission Strength'].default_value = p
for name in LAY:
    for o in D.objects:
        if o.type == 'LIGHT': o.hide_render = o['group'] != name
    glow(led, 3.0 if name == 'screen' else 0); n = name == 'night'; glow(lamp, 5 if n else 0); glow(win, .55 if n else 0); glow(red, 5 if n else 0); bg.inputs[1].default_value = .06 if n else 0; s.render.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True); print('DONE', name, flush=True)
