"""One full turn of a shirt or a cap, as layers: three lights in one picture (red the key, green the left, blue the right) and a map of where the print falls.
Blender -b -P turn.py -- file.blend outdir shirt|cap frames [first last] [size%]"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh; from mathutils import Vector
A = sys.argv[sys.argv.index('--')+1:]; F, OUT, KIND, N = A[0], A[1], A[2], int(A[3]); a0, a1 = (int(A[4]), int(A[5])) if len(A) > 5 else (0, N-1); PC = int(A[6]) if len(A) > 6 else 100
os.makedirs(OUT, exist_ok=True); bpy.ops.wm.open_mainfile(filepath=F); D = bpy.data; s = bpy.context.scene; col = s.collection
from kit import mesh, area, world
for o in list(D.objects):
    if o.name.startswith(('body', 'arm')): D.objects.remove(o)
root = D.objects.new('root', None); col.objects.link(root)
if KIND == 'shirt':
    o = D.objects['shirt']; me = o.data; bm = bmesh.new(); bm.from_mesh(me); loops = []; left = {e for e in bm.edges if e.is_boundary}
    while left:
        e = left.pop(); L = [e.verts[0], e.verts[1]]
        while True:
            n = next((x for x in L[-1].link_edges if x in left), None)
            if not n: break
            left.discard(n); L.append(n.other_vert(L[-1]))
        loops.append([v.co.copy() for v in L[:-1]])
    nk = max(loops, key=lambda L: sum(p.z for p in L)/len(L)); bm.free(); n = 200; ln = [0]
    for i in range(len(nk)): ln.append(ln[-1]+(nk[(i+1) % len(nk)]-nk[i]).length)
    def at(q):
        d = (q % 1)*ln[-1]; i = next(k for k in range(len(nk)) if ln[k+1] >= d); return nk[i].lerp(nk[(i+1) % len(nk)], (d-ln[i])/max(1e-9, ln[i+1]-ln[i]))
    R = [sum((at((i+k)/n) for k in range(-4, 5)), Vector())/9 for i in range(n)]; c = sum(R, Vector())/n; v, f, M = [], [], 9     # the collar: a folded band of rib that follows the neck
    for i in range(n):
        p = R[i]; t = (R[(i+1) % n]-R[i-1]).normalized(); inn = Vector((c.x-p.x, c.y-p.y, 0)).normalized(); up = (inn*.50+Vector((0, 0, .82))).normalized(); up = (up-t*up.dot(t)).normalized(); o2 = up.cross(t).normalized(); o2 = o2 if o2.dot(inn) < 0 else -o2
        for j in range(M): q = j/(M-1); h = .021*math.sin(q*math.pi*.5) if q < .999 else .021; v.append(tuple(p-up*.004+up*(h+.002)+o2*(.0016*math.sin(q*math.pi)+.0010)))
    m2 = n
    f = [(i*M+j, ((i+1) % n)*M+j, ((i+1) % n)*M+j+1, i*M+j+1) for i in range(n) for j in range(M-1)]; k = mesh('collar', v, f); u = k.data.uv_layers.new(name='flat')
    for p in k.data.polygons:
        p.use_smooth = True
        for li in p.loop_indices: i, j = divmod(k.data.loops[li].vertex_index, M); u.data[li].uv = (i/n if not (p.index//(M-1) == n-1 and i == 0) else 1, j/M)
    m = k.modifiers.new('t', 'SOLIDIFY'); m.thickness = .0022; m.offset = 0; m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = 2; sm = o.modifiers.new('sm', 'SMOOTH'); sm.factor = .35; sm.iterations = 2; o.modifiers.move(1, 0)
    C = sum((Vector(b) for b in o.bound_box), Vector())/8; size, lens, dist, el = 1.0, 85, 2.78, .10
else: C = Vector((0, -.032, .052)); size, lens, dist, el = .25, 85, .84, .13
parts = [o for o in D.objects if o.type in ('MESH', 'CURVE')]
dg = bpy.context.evaluated_depsgraph_get()                                                                              # freeze the cloth: folds and thickness worked out once
for o in parts:
    if o.type == 'MESH' and o.modifiers: nm = D.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); o.modifiers.clear(); o.data = nm
for o in parts: o.parent = root; o.matrix_parent_inverse.identity()
def shader(kind):
    """cloth that takes light, or the map of the print; id 1 the print, .5 plain cloth, .25 the trim"""
    m = D.materials.new(kind); m.use_nodes = True; nt = m.node_tree; nd = nt.nodes; nd.clear(); out = nd.new('ShaderNodeOutputMaterial'); L = nt.links; return m, nd, L, out
def math_(nd, L, op, a, b):
    x = nd.new('ShaderNodeMath'); x.operation = op
    for i, q in enumerate((a, b)):
        if isinstance(q, (int, float)): x.inputs[i].default_value = q
        elif q is not None: L.new(q, x.inputs[i])
    return x.outputs[0]
def cloth(name, sc, amp, rib=0):
    m, nd, L, out = shader(name); b = nd.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (.72, .72, .72, 1); b.inputs['Roughness'].default_value = .88; b.inputs['Sheen Weight'].default_value = .35; b.inputs['Sheen Roughness'].default_value = .45; uv = nd.new('ShaderNodeUVMap'); uv.uv_map = 'flat'; sp = nd.new('ShaderNodeSeparateXYZ'); L.new(uv.outputs[0], sp.inputs[0])
    if rib: h = math_(nd, L, 'SINE', math_(nd, L, 'MULTIPLY', sp.outputs[0], rib*6.2832), None)
    else:
        n = nd.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = 2; L.new(uv.outputs[0], n.inputs['Vector']); h = n.outputs[0]
    bp = nd.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = amp; bp.inputs['Distance'].default_value = .0008 if KIND == 'shirt' else .0004; L.new(h, bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); L.new(b.outputs[0], out.inputs[0]); return m
def flat(name, idv):
    m, nd, L, out = shader(name); e = nd.new('ShaderNodeEmission'); uv = nd.new('ShaderNodeUVMap'); uv.uv_map = 'flat'; sp = nd.new('ShaderNodeSeparateXYZ'); L.new(uv.outputs[0], sp.inputs[0]); cb = nd.new('ShaderNodeCombineXYZ'); L.new(sp.outputs[0], cb.inputs[0]); L.new(sp.outputs[1], cb.inputs[1]); g = nd.new('ShaderNodeNewGeometry')
    if idv == 1: L.new(math_(nd, L, 'SUBTRACT', 1, math_(nd, L, 'MULTIPLY', g.outputs['Backfacing'], .5)), cb.inputs[2])
    else: cb.inputs[2].default_value = idv
    L.new(cb.outputs[0], e.inputs[0]); L.new(e.outputs[0], out.inputs[0]); return m
def normal():
    m, nd, L, out = shader('normal'); e = nd.new('ShaderNodeEmission'); g = nd.new('ShaderNodeNewGeometry'); t = nd.new('ShaderNodeVectorTransform'); t.vector_type = 'NORMAL'; t.convert_from = 'WORLD'; t.convert_to = 'CAMERA'; L.new(g.outputs['Normal'], t.inputs[0]); a = nd.new('ShaderNodeVectorMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = (.5, .5, .5); a.inputs[2].default_value = (.5, .5, .5); L.new(t.outputs[0], a.inputs[0]); L.new(a.outputs[0], e.inputs[0]); L.new(e.outputs[0], out.inputs[0]); return m
CL = {'main': cloth('c', 900 if KIND == 'shirt' else 700, .55), 'rib': cloth('r', 0, .8, 230), 'trim': cloth('t', 300, .2)}; FL = {'main': flat('f', 1), 'rib': flat('f5', .5), 'trim': flat('f2', .25)}; NO = normal()
def role(o): return 'main' if o.name in ('shirt', 'crown', 'peak') else 'rib' if o.name in ('collar', 'band') else 'trim'
def wear(S):
    for o in parts: o.data.materials.clear(); o.data.materials.append(NO if S is None else S[role(o)])
# three lights in three colours, still, while the piece turns
k = size; P = lambda x, y, z: (C.x+x*k, C.y+y*k, C.z+z*k)
def lamp(p, to, w, h, pw, c): o = area(*P(*p), P(*to), w*k, h*k, pw*k*k, 'x'); o.data.color = c
lamp((-1.1, -2.3, 1.7), (0, 0, 0), 1.5, 1.5, 78, (1, 0, 0)); lamp((1.9, -1.7, .1), (0, 0, 0), 1.2, 2.2, 15, (1, 0, 0)); lamp((-2.2, .8, .5), (0, 0, 0), .7, 2.4, 62, (0, 1, 0)); lamp((2.2, .8, .6), (0, 0, 0), .7, 2.4, 62, (0, 0, 1)); bg = world((1, 0, 0), .085)
cam = D.cameras.new('c'); cam.lens = lens; cam.clip_start = .05; q = D.objects.new('c', cam); col.objects.link(q); s.camera = q; q.location = C+Vector((0, -dist*math.cos(el), dist*math.sin(el))); q.rotation_euler = (C-q.location).to_track_quat('-Z', 'Y').to_euler()
r = s.render; r.engine = 'BLENDER_EEVEE_NEXT'; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '16'; r.image_settings.compression = 20; s.view_settings.view_transform = 'Raw'; s.sequencer_colorspace_settings.name = s.sequencer_colorspace_settings.name; e = s.eevee; e.use_shadows = True; e.use_raytracing = False; e.shadow_ray_count = 2; e.shadow_step_count = 6
try: e.use_gtao = True
except Exception: pass
from mathutils import Matrix
def angle(t): return 2*math.pi*t-(.42*math.sin(4*math.pi*t) if KIND == 'shirt' else .80*math.sin(2*math.pi*t)) - (0 if KIND == 'shirt' else .36)
import time; t0 = time.time()
for i in range(a0, a1+1):
    t = i/N; root.matrix_world = Matrix.Translation(C) @ Matrix.Rotation(math.radians(3.2)*math.sin(2*math.pi*t+.6), 4, 'X') @ Matrix.Rotation(angle(t), 4, 'Z') @ Matrix.Rotation(math.radians(2.2)*math.sin(4*math.pi*t), 4, 'Y') @ Matrix.Translation(-C)
    for k2 in ('L', 'M', 'N'):
        fn = f'{OUT}/{k2}{i:04d}.png'
        if os.path.exists(fn): continue
        light = k2 == 'L'; wear(CL if light else FL if k2 == 'M' else None); bg.inputs[1].default_value = .085 if light else 0; e.taa_render_samples = 16 if light else 1; r.filter_size = 1.3 if light else .01; r.resolution_x, r.resolution_y = (1080, 1350) if k2 != 'M' else (1620, 2025); r.resolution_percentage = PC; r.image_settings.color_mode = 'RGBA' if light else 'RGB'; r.filepath = fn+'.tmp.png'; t1 = time.time(); bpy.ops.render.render(write_still=True); i < 1 and print(k2, round(time.time()-t1, 1)); os.rename(fn+'.tmp.png', fn)
    if i % 10 == 0: print('TURN', i, round(time.time()-t0), 's', flush=True)
