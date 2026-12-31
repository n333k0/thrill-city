"""A five panel cap: a soft crown with a tall flat front, a curved peak, stitching, eyelets and a button. The front print and the peak have their own flat maps.
Blender -b -P cap.py -- out.blend"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
OUT = sys.argv[sys.argv.index('--')+1]; clean(); T = math.tau
# the crown: rings from the band up to the button. a = 0 is the front
NA, NR = 180, 64; RX, RY, H = .094, .112, .118
def crown(a, q, off=0):
    """a round the head, q 0 at the band, 1 at the top"""
    f = max(0, math.cos(a)); front = f**1.4; s = q*math.pi/2; w = math.cos(s)**(.62-.10*front) if q < 1 else 0; h = H*(1+.13*front*(1-q)*q*4*.5); z = h*math.sin(s)**(1.02-.10*front)
    lean = .010*front*math.sin(q*math.pi); x = math.sin(a)*(RX*w+off*w); y = -math.cos(a)*(RY*w+off*w) - lean
    pan = abs(math.sin(a*2.5+math.pi/2*0+.0)); dip = .0016*(1-min(1, abs(((a/T*5+.5) % 1)-.5)*2*0+abs(((a/T*5) % 1)-.5)*16))*0
    return Vector((x, y, z))
seams = [math.radians(d) for d in (-46, 46, 118, 180, -118)]
def near(a): return min(abs((a-s+math.pi) % T-math.pi) for s in seams)
v, f = [], []
for j in range(NR+1):
    for i in range(NA):
        a = i/NA*T-math.pi; q = min(.985, j/NR); p = crown(a, q); d = near(a)*max(.02, (p.x**2+p.y**2)**.5); g = math.exp(-(d/.0022)**2); k = p.normalized(); wr = .0009*math.sin(a*7+q*9)*math.sin(q*math.pi)*(1 if abs(a) > .8 else .2)+.0006*math.sin(a*17-q*14)*math.sin(q*math.pi)*(1 if abs(a) > .9 else .1); v.append(tuple(p-k*.0017*g+k*wr))
for j in range(NR):
    for i in range(NA): f.append((j*NA+i, j*NA+(i+1) % NA, (j+1)*NA+(i+1) % NA, (j+1)*NA+i))
f.append(tuple(NR*NA+i for i in range(NA)))
cr = mesh('crown', v, f); uv = cr.data.uv_layers.new(name='flat'); [setattr(p, 'use_smooth', True) for p in cr.data.polygons]
for p in cr.data.polygons:
    for li in p.loop_indices:
        vi = cr.data.loops[li].vertex_index; j, i = divmod(vi, NA); a = i/NA*T-math.pi
        if p.index % NA == NA-1 and i == 0 and len(p.vertices) == 4: a = math.pi
        q = j/NR; w = math.cos(min(.985, q)*math.pi/2)**.62; uv.data[li].uv = (.365+a*RY*(.35+.65*w)/.96, .5+(q*H*1.18-.062)/.24)     # the sheet is 96 x 24 cm: the crown unrolled, then the peak
m = cr.modifiers.new('t', 'SOLIDIFY'); m.thickness = .0016; m.offset = -1
# the peak: a curved sheet with a soft bend, thick, with eight rows of stitching
NU, NV = 220, 44; v, f, fl = [], [], []; HA = math.radians(64)
def peak(u, t):
    a = u*HA; p = crown(a, 0)*(1-.05*abs(u)**6); L = .076*max(0, 1-abs(u)**2.3)**.78; out = Vector((math.sin(a)*.42, -1, 0)).normalized(); q = p+out*L*t; bend = 1.9*q.x**2; return Vector((q.x, q.y, .004-bend*(.25+.75*t)-L*t*.17)), L*t
for j in range(NV+1):
    for i in range(NU+1):
        u = math.sin((i/NU-.5)*math.pi); t = j/NV; p, d = peak(u*.999, t); row = min(abs(d-.009*k-.006) for k in range(8)); v.append(tuple(p-Vector((0, 0, .0005*math.exp(-(row/.0009)**2))))); fl.append((u*.108, d))
for j in range(NV):
    for i in range(NU): f.append((j*(NU+1)+i, j*(NU+1)+i+1, (j+1)*(NU+1)+i+1, (j+1)*(NU+1)+i)[::-1])
pk = mesh('peak', v, f); uv = pk.data.uv_layers.new(name='flat'); [setattr(p, 'use_smooth', True) for p in pk.data.polygons]
for p in pk.data.polygons:
    for li in p.loop_indices: x, d = fl[pk.data.loops[li].vertex_index]; uv.data[li].uv = (.87+x/.96, .5+(.037-d)/.24)
m = pk.modifiers.new('t', 'SOLIDIFY'); m.thickness = .0046; m.offset = 0; m.use_rim = True; m = pk.modifiers.new('b', 'SUBSURF'); m.levels = m.render_levels = 1
for p in pk.data.polygons: p.use_smooth = True
bt = ball(0, -.0005, H+.0006, .0068, None, 'button', 24); bt.scale = (1, 1, .55)
# stitches along the seams, eyelets, the band inside and the strap
S = []
for s in seams:
    for sd in (-1, 1):
        L = [crown(s+sd*.0036/max(.012, abs(math.cos(q*math.pi/2)**.62)*.1), q, .0004) for q in [i/60*.95 for i in range(61)]]
        for i in range(2, 58, 2): S.append((tuple(L[i]*1.004), tuple(L[i+1]*1.004)))
rods('stitch', S, .00042, None, 5); E = []
for d in (0, 82, 149, -149, -82):
    a = math.radians(d); c = crown(a, .66)
    if d == 0: continue
    n = Vector((c.x, c.y, c.z*.9)).normalized(); u = n.cross(Vector((0, 0, 1))).normalized(); w = n.cross(u); curve('eye', [tuple(c+n*.0006+(u*math.cos(i/20*T)+w*math.sin(i/20*T))*.0034) for i in range(20)], .0009, mat('eye'), True)
bn = [crown(i/NA*T, .0)*.985 for i in range(NA)]; v = [tuple(p+Vector((0, 0, .001))) for p in bn]+[tuple(p*.985+Vector((0, 0, .030))) for p in bn]; mesh('band', v, [(i, (i+1) % NA, NA+(i+1) % NA, NA+i) for i in range(NA)])
D.objects['band'].data.polygons.foreach_set('use_smooth', [True]*NA)
bpy.ops.wm.save_as_mainfile(filepath=OUT); print('SAVED')
