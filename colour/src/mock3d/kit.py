"""Shared pieces for the mockup scenes: materials, truss, lamps with haze, palms, the coaster loop, and one render per light.
Every scene is saved as grey layers (the screen's own light, lamps A, lamps B, the night), so the page can light it with any colours."""
import bpy, math, random, os, sys
from mathutils import Vector, Matrix
D = bpy.data
def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name, col=(.05,.05,.05), rough=.5, metal=0, emit=None, power=1):
    m = D.materials.get(name) or D.materials.new(name); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = power
    return m
def link(o): bpy.context.scene.collection.objects.link(o); return o
def mesh(name, v, f, m=None):
    me = D.meshes.new(name); me.from_pydata(v, [], f); me.update(); o = link(D.objects.new(name, me)); m and me.materials.append(m); return o
BOX = [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
def box(x, y, z, w, d, h, m, name='box', rot=(0,0,0), bevel=0):
    v = [(a*w/2, b*d/2, c*h/2) for a in (-1,1) for b in (-1,1) for c in (-1,1)]; o = mesh(name, v, BOX, m); o.location = (x, y, z); o.rotation_euler = rot
    if bevel: q = o.modifiers.new('b', 'BEVEL'); q.width = bevel; q.segments = 3
    return o
def rods(name, segs, r, m, sides=6):
    """many straight pipes in one mesh"""
    v, f = [], []
    for a, b in segs:
        a, b = Vector(a), Vector(b); d = (b - a).normalized(); u = d.cross(Vector((0,0,1)) if abs(d.z) < .95 else Vector((1,0,0))).normalized(); w = d.cross(u); n = len(v)
        for p in (a, b): v += [tuple(p + (u*math.cos(i*math.tau/sides) + w*math.sin(i*math.tau/sides))*r) for i in range(sides)]
        f += [(n+i, n+(i+1)%sides, n+sides+(i+1)%sides, n+sides+i) for i in range(sides)]
    o = mesh(name, v, f, m); [setattr(p, 'use_smooth', True) for p in o.data.polygons]; return o
def ball(x, y, z, r, m, name='ball', seg=16):
    v = [(0,0,r)] + [(r*math.sin(math.pi*j/8)*math.cos(math.tau*i/seg), r*math.sin(math.pi*j/8)*math.sin(math.tau*i/seg), r*math.cos(math.pi*j/8)) for j in range(1,8) for i in range(seg)] + [(0,0,-r)]
    f = [(0, 1+i, 1+(i+1)%seg) for i in range(seg)] + [(1+j*seg+i, 1+(j+1)*seg+i, 1+(j+1)*seg+(i+1)%seg, 1+j*seg+(i+1)%seg) for j in range(6) for i in range(seg)] + [(len(v)-1, 1+6*seg+(i+1)%seg, 1+6*seg+i) for i in range(seg)]
    o = mesh(name, v, f, m); o.location = (x, y, z); [setattr(p, 'use_smooth', True) for p in o.data.polygons]; return o
def truss(a, b, s=.6, step=.75):
    """a square lighting truss between two points, as a list of pipes"""
    a, b = Vector(a), Vector(b); d = (b-a); L = d.length; d.normalize(); u = d.cross(Vector((0,0,1)) if abs(d.z) < .95 else Vector((0,1,0))).normalized(); w = d.cross(u); n = max(1, round(L/step)); c = [(u*i + w*j)*s/2 for i, j in ((-1,-1),(1,-1),(1,1),(-1,1))]; out = [(a+q, b+q) for q in c]
    for i in range(n):
        p, q = a + d*L*i/n, a + d*L*(i+1)/n
        for k in range(4): e = c[k], c[(k+1)%4]; out += [(p+e[i%2], q+e[1-i%2]), (p+e[0], p+e[1])]
    return out
def curve(name, pts, r, m, cyclic=False):
    cu = D.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3; s = cu.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u = cyclic
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    cu.materials.append(m); return link(D.objects.new(name, cu))
def coaster(cx, cy, R, z0, m, gauge=1.1, lead=60):
    """a vertical loop with its run in and run out, ties, backbone and legs"""
    P = []; n = 160
    for i in range(41): P.append((cx - lead + lead*i/40, cy, z0 + .0))
    for i in range(1, n): a = i/n*math.tau; k = 1 - .16*math.sin(a/2)**2; P.append((cx + math.sin(a)*R*k, cy + i/n*gauge*2.6, z0 + (1-math.cos(a))*R*.98))
    for i in range(41): P.append((cx + lead*i/40, cy + gauge*2.6, z0))
    P = [Vector(p) for p in P]; L, Rr, B, ties = [], [], [], []
    for i, p in enumerate(P):
        t = (P[min(i+1, len(P)-1)] - P[max(i-1, 0)]).normalized(); s = Vector((0,1,0)); nrm = t.cross(s).normalized()*-1
        L.append(p - s*gauge/2); Rr.append(p + s*gauge/2); B.append(p + nrm*-.9)
        if i % 2 == 0: ties += [(p - s*gauge/2, B[-1]), (p + s*gauge/2, B[-1]), (p - s*gauge/2, p + s*gauge/2)]
    curve('railL', L, .09, m); curve('railR', Rr, .09, m); curve('spine', B, .24, m); rods('ties', ties, .05, m)
    return P
def palm(x, y, h, m, seed=0, n=14):
    r = random.Random(seed); lean = r.uniform(-.06, .06); pts = [(x + lean*h*(i/12)**2, y, h*i/12) for i in range(13)]; curve('trunk', pts, .16, m); top = Vector(pts[-1]); v, f = [], []
    for k in range(26):
        a = k*2.399 + r.random(); el = r.uniform(-.5, 1.1); L = r.uniform(2.1, 3.0); d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-d.y, d.x, 0)); P = [top + d*L*q*math.cos(el*.5) + Vector((0,0, math.sin(el)*L*q - 1.35*L*q*q)) for q in [i/n for i in range(n+1)]]
        for i in range(1, n):
            p = P[i]; t = (P[i+1]-P[i-1]).normalized(); w = .75*math.sin(math.pi*min(1, i/n*1.02))**.6
            for g in (-1, 1): b = len(v); e = p + s*g*w + t*.35 - Vector((0,0,.32*w)); v += [tuple(p - t*.7/n), tuple(p + t/n), tuple(e)]; f.append((b, b+1, b+2))
    mesh('fronds', v, f, m)
def spot(x, y, z, to, power, group, size=9, blend=.35, r=.12):
    l = D.lights.new('spot', 'SPOT'); l.energy = power; l.spot_size = math.radians(size); l.spot_blend = blend; l.shadow_soft_size = r; l.volume_factor = 14; o = link(D.objects.new('spot', l)); o.location = (x, y, z); o.rotation_euler = (Vector(to) - Vector((x, y, z))).to_track_quat('-Z', 'Y').to_euler(); o['group'] = group; return o
def area(x, y, z, to, w, h, power, group):
    l = D.lights.new('area', 'AREA'); l.shape = 'RECTANGLE'; l.size = w; l.size_y = h; l.energy = power; o = link(D.objects.new('area', l)); o.location = (x, y, z); o.rotation_euler = (Vector(to) - Vector((x, y, z))).to_track_quat('-Z', 'Y').to_euler(); o['group'] = group; return o
def haze(density=.012, aniso=.35):
    """smoke in the whole air, thicker in some places"""
    nt = bpy.context.scene.world.node_tree; o = next(n for n in nt.nodes if n.type == 'OUTPUT_WORLD'); v = nt.nodes.new('ShaderNodeVolumePrincipled'); n = nt.nodes.new('ShaderNodeTexNoise'); g = nt.nodes.new('ShaderNodeNewGeometry'); k = nt.nodes.new('ShaderNodeMapRange')
    n.inputs['Scale'].default_value = .11; n.inputs['Detail'].default_value = 3; k.inputs['From Min'].default_value = .3; k.inputs['From Max'].default_value = .75; k.inputs['To Min'].default_value = density*.35; k.inputs['To Max'].default_value = density*1.7; v.inputs['Anisotropy'].default_value = aniso; v.inputs['Color'].default_value = (1,1,1,1)
    nt.links.new(g.outputs['Position'], n.inputs['Vector']); nt.links.new(n.outputs[0], k.inputs[0]); nt.links.new(k.outputs[0], v.inputs['Density']); nt.links.new(v.outputs[0], o.inputs['Volume'])
def camera(loc, to, lens, shift=(0,0)):
    c = D.cameras.new('cam'); c.lens = lens; c.shift_x, c.shift_y = shift; c.clip_end = 2000; o = link(D.objects.new('cam', c)); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o; return o
def world(col, power):
    w = D.worlds.new('w'); w.use_nodes = True; b = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); b.inputs[0].default_value = (*col, 1); b.inputs[1].default_value = power; bpy.context.scene.world = w; return b
def corners(pts):
    """where points of the scene fall in the picture, 0-1 from the top left"""
    from bpy_extras.object_utils import world_to_camera_view as f
    bpy.context.view_layer.update(); return [[round(q.x, 5), round(1 - q.y, 5)] for q in (f(bpy.context.scene, bpy.context.scene.camera, Vector(p)) for p in pts)]
def setup(w, h, samples=64, engine='BLENDER_EEVEE_NEXT', scale=100):
    s = bpy.context.scene; r = s.render; r.engine = engine; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, scale; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'BW'; r.image_settings.color_depth = '16'
    s.view_settings.view_transform = 'Filmic' if 'Filmic' in [i.identifier for i in s.view_settings.bl_rna.properties['view_transform'].enum_items] else s.view_settings.view_transform
    if 'EEVEE' in engine:
        e = s.eevee; e.taa_render_samples = samples; e.use_raytracing = True; e.volumetric_tile_size = '2'; e.volumetric_samples = 128; e.volumetric_end = 220; e.volumetric_start = .5; e.use_volumetric_shadows = True; e.volumetric_shadow_samples = 32; e.use_shadows = True; e.shadow_pool_size = '1024'
    else: s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.device = 'CPU'
    return s
