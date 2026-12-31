"""A T-shirt cut from a flat pattern, sewn and dropped on a body by cloth simulation. The print follows the flat pattern, so it folds like the real thing.
Blender -b -P shirt.py -- out.blend [step] [frames]   (step = the size of the weave, .012 is fine)"""
import sys, os, math, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from mathutils.geometry import delaunay_2d_cdt
A = sys.argv[sys.argv.index('--')+1:]; OUT, STEP, N = A[0], float(A[1]) if len(A) > 1 else .014, int(A[2]) if len(A) > 2 else 90
clean(); rnd = random.Random(3)
# the pattern, right half, metres, y up, 0 at the hem: a boxy shirt with wide short sleeves
HW, L, NW, SH = .278, .775, .096, .73
CUT = dict(hem=[(0, 0), (HW, 0)], side=[(HW, 0), (HW, .485)], under=[(HW, .485), (HW+.010, .503), (HW+.026, .502), (.392, .353)], cuff=[(.392, .353), (.518, .513)], top=[(.518, .513), (.40, .614), (.30, .682), (NW, L)])
def run(p):
    o = [];
    for (a, b), (c, d) in zip(p, p[1:]):
        n = max(1, round(math.hypot(c-a, d-b)/STEP)); o += [(a+(c-a)*i/n, b+(d-b)*i/n) for i in range(n)]
    return o + [p[-1]]
def neck(drop): n = round(.2/STEP)+4; return [(NW*math.cos(i/n*math.pi/2), L-drop*math.sin(i/n*math.pi/2)**.9 if i else L) for i in range(n+1)]
def panel(drop):
    half, tags = [], []
    for k in ('hem', 'side', 'under', 'cuff', 'top'):
        for p in run(CUT[k])[:-1]: half.append(p); tags.append(k)
    for p in neck(drop): half.append(p); tags.append('neck')
    pts = half + [(-x, y) for x, y in half[::-1] if abs(x) > 1e-6]; tg = tags + [t for (x, y), t in list(zip(half, tags))[::-1] if abs(x) > 1e-6]; n = len(pts); import bisect
    def inside(x, y):
        c = False; j = n-1
        for i in range(n):
            (a, b), (d, e) = pts[i], pts[j]
            if (b > y) != (e > y) and x < (d-a)*(y-b)/(e-b)+a: c = not c
            j = i
        return c
    far = lambda x, y: min((x-a)**2+(y-b)**2 for a, b in pts) > (STEP*.62)**2
    ins, r = [], 0; y = STEP*.5
    while y < L:
        x = -.54 + (r % 2)*STEP/2
        while x < .54:
            q = (x+rnd.uniform(-.12, .12)*STEP, y+rnd.uniform(-.12, .12)*STEP)
            if inside(*q) and far(*q): ins.append(q)
            x += STEP
        y += STEP*.866; r += 1
    v, e, f, *_ = delaunay_2d_cdt([Vector(p) for p in pts+ins], [], [list(range(n))], 1, 1e-6); return [tuple(p) for p in v], [tuple(q) for q in f], n, tg
F, B = panel(.105), panel(.028); nf = len(F[0]); vs = [(x, -.17, y+.82) for x, y in F[0]] + [(x, .17, y+.82) for x, y in B[0]]; fs = [t for t in F[1]] + [tuple(nf+i for i in t[::-1]) for t in B[1]]
near = lambda P, p: min(range(P[2]), key=lambda i: (P[0][i][0]-p[0])**2+(P[0][i][1]-p[1])**2); sew = [(i, nf+near(B, F[0][i])) for i in range(F[2]) if F[3][i] in ('side', 'under', 'top') or abs(abs(F[0][i][0])-NW) < 1e-4 or math.hypot(abs(F[0][i][0])-CUT['cuff'][0][0], F[0][i][1]-CUT['cuff'][0][1]) < 1e-4]
me = D.meshes.new('shirt'); me.from_pydata(vs, sew, fs); me.update(); o = link(D.objects.new('shirt', me)); uv = me.uv_layers.new(name='flat')
W = 1.06
for p in me.polygons:
    for li in p.loop_indices: i = me.loops[li].vertex_index; b = i >= nf; x, y = (B[0][i-nf] if b else F[0][i]); uv.data[li].uv = ((.5+(-x if b else x)/W)*.5 + (.5 if b else 0), .5+(y-.3875)/W)
# the body inside: stacked ovals for the trunk, two arms held a little away
def loft(sec, name):
    v, f, n = [], [], 40
    for z, a, b, c in sec: v += [(a*abs(math.cos(t))**.86*(1 if math.cos(t) > 0 else -1), c+b*abs(math.sin(t))**.86*(1 if math.sin(t) > 0 else -1), z) for t in [i/n*math.tau for i in range(n)]]
    for j in range(len(sec)-1): f += [(j*n+i, j*n+(i+1)%n, (j+1)*n+(i+1)%n, (j+1)*n+i) for i in range(n)]
    f += [tuple(range(n))[::-1], tuple((len(sec)-1)*n+i for i in range(n))]; return mesh(name, v, f)
def limb(a, b, r1, r2, name):
    a, b = Vector(a), Vector(b); d = (b-a).normalized(); u = d.cross(Vector((0, 1, 0))).normalized(); w = d.cross(u); v, f, n, m = [], [], 24, 12
    for j in range(m+1): q = j/m; r = r1+(r2-r1)*q; r *= math.sqrt(max(.02, 1-(1-min(1, q*5))**2)); v += [tuple(a+(b-a)*q+(u*math.cos(i/n*math.tau)+w*math.sin(i/n*math.tau))*r) for i in range(n)]
    for j in range(m): f += [(j*n+i, j*n+(i+1)%n, (j+1)*n+(i+1)%n, (j+1)*n+i) for i in range(n)]
    return mesh(name, v, f)
Z = .86; body = loft([(Z-.35, .15, .10, 0), (Z-.1, .175, .118, 0), (Z+.05, .172, .115, 0), (Z+.18, .155, .108, 0), (Z+.32, .168, .118, -.005), (Z+.46, .182, .124, -.008), (Z+.56, .188, .112, .002), (Z+.625, .172, .09, .012), (Z+.665, .125, .072, .018), (Z+.695, .078, .06, .018), (Z+.73, .056, .056, .012), (Z+.80, .052, .054, .0)], 'body')
arms = [limb((s*.135, .004, Z+.585), (s*.530, 0, Z+.215), .058, .056, 'arm') for s in (-1, 1)]
for b in [body]+arms:
    b.modifiers.new('s', 'SUBSURF').levels = 1; b.modifiers.new('c', 'COLLISION'); b.collision.thickness_outer = .004; b.collision.cloth_friction = 2.5; b.hide_render = True
cl = o.modifiers.new('cloth', 'CLOTH'); s = cl.settings; s.quality = 8; s.mass = .24; s.tension_stiffness = s.compression_stiffness = 22; s.shear_stiffness = 9; s.bending_stiffness = 4; s.tension_damping = s.compression_damping = 8; s.shear_damping = 6; s.bending_damping = 1.2; s.air_damping = 1.6; s.use_sewing_springs = True; s.sewing_force_max = 9
c = cl.collision_settings; c.collision_quality = 4; c.distance_min = .004; c.use_self_collision = True; c.self_distance_min = .003; c.self_friction = 4; cl.point_cache.frame_end = N
sc = bpy.context.scene; sc.frame_end = N; sc.gravity = (0, 0, -9.8)
sc.gravity = (0, 0, -2.0); sc.keyframe_insert('gravity', frame=1); sc.keyframe_insert('gravity', frame=22); sc.gravity = (0, 0, -9.8); sc.keyframe_insert('gravity', frame=34)
import time; t0 = time.time()
for f in range(1, N+1):
    sc.frame_set(f)
    if f % 10 == 0: print('FRAME', f, round(time.time()-t0), 's', flush=True)
d = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); co = [v.co.copy() for v in d.data.vertices]; o.modifiers.clear()
for v, q in zip(me.vertices, co): v.co = q
sc.animation_data_clear()
# close the seams for good, then sit the weld in the middle of each pair
import bmesh; bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); mp = {}
gap = [(bm.verts[a].co-bm.verts[b].co).length for a, b in sew]; print('SEAMS widest', round(max(gap), 4), 'verts', len(bm.verts))
for a, b in sew: m = (bm.verts[a].co+bm.verts[b].co)/2; bm.verts[a].co = bm.verts[b].co = m; mp[bm.verts[b]] = bm.verts[a]
mp = {k: v for k, v in mp.items() if v not in mp}; bmesh.ops.weld_verts(bm, targetmap=mp); bmesh.ops.dissolve_degenerate(bm, dist=1e-6, edges=bm.edges[:]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free(); me.update()
for p in me.polygons: p.use_smooth = True
bpy.ops.wm.save_as_mainfile(filepath=OUT); print('SAVED', OUT, len(me.vertices))
