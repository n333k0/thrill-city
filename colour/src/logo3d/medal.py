"""The medal: the logo cut in thick polished metal, hanging from a ribbon printed with one route.
Blender -b -P medal.py -- dir_from_layers right.png,left.png outprefix width samples angles '#light1,#light2,#light3' right,left   (angles: "0,30" or "soft180" = the film's own turn in 180 frames, "loop96" = the first, faster one; right,left = where each print starts at the clamp, 0-1)
With "groups" in place of the three colours the lamps are white and every picture is written in four parts (N, A, B, C .exr): dye.py adds them up in any route's colours, so one render serves all."""
import shutil, bpy, sys, json, math, os, numpy as np
D, RB, OUT, SIZE, SPP, ANG, COL, OF = sys.argv[sys.argv.index('--') + 1:][:8]; RB = RB.split(','); OF = [float(x) for x in OF.split(',')]; SIZE = int(SIZE); K = .01
J = json.load(open(D + '/medal.json')); H = J['h']; CX = J['mass'][0]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
piv = bpy.data.objects.new('pivot', None); sc.collection.objects.link(piv); lin = lambda h: tuple(((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 3294.6 for i in (1, 3, 5))
def metal(name, col, rough):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = rough; return m
hi, lo, side = metal('polish', (.96, .96, .98), .055), metal('satin', (.42, .43, .48), .2), metal('side', (.86, .86, .9), .1); sat = metal('sat', (.2, .205, .24), .26)
def solid(key, z0, z1, bev, top, wall):
    """one step of metal from z0 to z1, mirrored on the back, with a rounded edge"""
    half = (z1 - z0) / 2; c = bpy.data.curves.new(key, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = (half - bev) * K; c.bevel_depth = bev * K; c.offset = -bev * K; c.bevel_resolution = 4
    for ring in J[key]:
        s = c.splines.new('POLY'); s.points.add(len(ring) - 1); s.use_cyclic_u = True
        for p, (x, y) in zip(s.points, ring): p.co = ((x - CX) * K, (H / 2 - y) * K, 0, 1)
    o = bpy.data.objects.new(key, c); sc.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o = bpy.context.object; o.select_set(False); me = o.data
    me.materials.clear(); me.materials.append(wall); me.materials.append(top)
    for p in me.polygons: p.use_smooth = True; p.material_index = 1 if abs(p.normal.z) > .97 else 0
    me.set_sharp_from_angle(angle=math.radians(30)); o.location.z = (z0 + z1) / 2 * K; o.parent = piv; return o
solid('base', -62, 56, 7, lo, side); solid('mid', -76, 72, 5, sat, hi); solid('letters', 40, 90, 6, sat, hi); solid('city', 40, 98, 5, hi, hi)
def relief(name, z0, z1):
    """rounded metal standing on a step, on the front; the back of the medal is the plain stepped plate"""
    h = Z[name]; k, P = int(Z['k']), int(Z['P']); ys, xs = np.nonzero(h > -.3); idx = -np.ones(h.shape, np.int64); idx[ys, xs] = np.arange(len(ys)); q = idx[ys, xs]; ok = (ys + 1 < h.shape[0]) & (xs + 1 < h.shape[1]); y, x = ys[ok], xs[ok]
    f = np.stack([idx[y, x], idx[y + 1, x], idx[y + 1, x + 1], idx[y, x + 1]], 1); f = f[(f >= 0).all(1)]
    for sg in (1,):
        px = xs / k - P; v = np.stack([(px - CX) * K, (H / 2 - (ys / k - P)) * K, sg * (z0 + h[ys, xs] * (z1 - z0)) * K], 1).astype(np.float32); g = f if sg > 0 else f[:, ::-1]; me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(g.size); me.loops.foreach_set('vertex_index', g.ravel().astype(np.int32)); me.polygons.add(len(g)); me.polygons.foreach_set('loop_start', np.arange(0, g.size, 4, dtype=np.int32)); me.polygons.foreach_set('use_smooth', np.ones(len(g), bool)); me.update(calc_edges=True); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); me.materials.append(hi); o.parent = piv
Z = np.load(D + '/tube.npz'); relief('tube', 86, 122); relief('track', 70, 104)
TOP = (H / 2 + 6) * K                                                     # the highest point of the plate
def add(o, m, par=None, smooth=True):
    o.data.materials.append(m); o.parent = par
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o
bpy.ops.mesh.primitive_torus_add(location=(0, TOP + .34, 0), major_radius=.5, minor_radius=.15, major_segments=64, minor_segments=24); add(bpy.context.object, hi, piv)
bpy.ops.mesh.primitive_uv_sphere_add(location=(0, TOP + .98, 0), radius=.26, segments=48, ring_count=24); add(bpy.context.object, hi)
CL = TOP + 1.62; bpy.ops.mesh.primitive_cube_add(location=(0, CL, 0), size=1); o = add(bpy.context.object, hi, None); o.scale = (3.05, .9, .8); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.transform_apply(scale=True); b = o.modifiers.new('b', 'BEVEL'); b.width = .14; b.segments = 6
# the ribbon: two lengths that leave the clamp and open, with the print running along them
def cloth(f):
    img = bpy.data.images.load(f); m = bpy.data.materials.new('ribbon'); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED'); t = n.new('ShaderNodeTexImage'); t.image = img; dk = n.new('ShaderNodeMix'); dk.data_type = 'RGBA'; dk.blend_type = 'MULTIPLY'; dk.inputs[0].default_value = 1; dk.inputs[7].default_value = (.4, .4, .4, 1); l.new(t.outputs[0], dk.inputs[6]); l.new(dk.outputs[2], b.inputs['Base Color']); l.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .5; b.inputs['Roughness'].default_value = .7; b.inputs['Specular IOR Level'].default_value = .12
    wv = n.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'X'; wv.inputs['Scale'].default_value = 60; uvn = n.new('ShaderNodeUVMap'); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .05; l.new(uvn.outputs[0], wv.inputs[0]); l.new(wv.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal']); return m
PR = [cloth(RB[0]), cloth(RB[-1])]
WID, LEN = 2.35, 19.5
def strip(sg, z, off):
    N, M = 135, 14; v, f, uv = [], [], []; x = 0; y = CL - .1; a = 0; ds = LEN / N
    for i in range(N + 1):
        s = i / N; a = sg * math.radians(27) * min(1, s / .094) ** 1.4; q = z * (1 + 1.2 * s) + .28 * math.sin(s * 7.5 + (0 if sg > 0 else 1.6)) * min(1, s * 5); tw = sg * .32 * math.sin(s * 3.6) * min(1, s * 4)
        for j in range(M + 1): w = (j / M - .5) * WID; v.append((x + w * math.cos(a) * math.cos(tw), y - w * math.sin(a) * math.cos(tw), q + w * math.sin(tw) + .05 * math.cos(j / M * 6.28))); uv.append((off + (s if sg > 0 else -s) * LEN / WID / 10, 1 - j / M if sg > 0 else j / M))
        x += math.sin(a) * ds; y += math.cos(a) * ds
    for i in range(N):
        for j in range(M): p = i * (M + 1) + j; f.append((p, p + 1, p + M + 2, p + M + 1))
    me = bpy.data.meshes.new('r'); me.from_pydata(v, [], f); u = me.uv_layers.new(); [setattr(u.data[lp.index], 'uv', uv[lp.vertex_index]) for lp in me.loops]; o = bpy.data.objects.new('r', me); sc.collection.objects.link(o); add(o, PR[0 if sg > 0 else 1]); md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = .06; return o
# the print is read from the clamp up on the right and down to the clamp on the left
strip(-1, -.12, OF[1]); strip(1, .16, OF[0])
# light: a dark room with long soft lamps, so the metal shows clean bright bands; three of them carry the colours of the route
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; wn = w.node_tree.nodes; bg = next(x for x in wn if x.type == 'BACKGROUND'); tc = wn.new('ShaderNodeTexCoord'); sp = wn.new('ShaderNodeSeparateXYZ'); mp = wn.new('ShaderNodeMapRange'); mp.inputs[1].default_value = -1; mp.inputs[2].default_value = 1; rp = wn.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; stops = [(0, .02), (.2, .06), (.3, .5), (.38, .9), (.42, .12), (.47, .3), (.55, .72), (.62, 1), (.68, .16), (.76, .1), (.84, .9), (1, 1)]
while len(e) < len(stops): e.new(.5)
for q, (a, g) in zip(e, stops): q.position = a; q.color = (g, g, g * 1.03, 1)
L_ = w.node_tree.links; L_.new(tc.outputs['Generated'], sp.inputs[0]); L_.new(sp.outputs[1], mp.inputs[0]); L_.new(mp.outputs[0], rp.inputs[0]); L_.new(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .85
GR = COL == 'groups'
def lamp(loc, sx, sy, power, col=(1, 1, 1), g='N'):
    d = bpy.data.lights.new('a', 'AREA'); d.shape = 'RECTANGLE'; d.size = sx; d.size_y = sy; d.energy = power; d.color = col; o = bpy.data.objects.new('a', d); sc.collection.objects.link(o); o.location = loc; o.lightgroup = g if GR else ''; c = o.constraints.new('TRACK_TO'); c.target = piv; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'; o.visible_camera = False
c1, c2, c3 = [lin(x) for x in (['#ffffff'] * 3 if GR else COL.split(','))]
if GR:
    for g in 'NABC': bpy.context.view_layer.lightgroups.add(name=g)
    w.lightgroup = 'N'
lamp((-10, 14, 22), 7, 16, 3200); lamp((13, 10, 20), 3, 18, 1500); lamp((0, -20, 16), 24, 5, 1100, c1, 'A'); lamp((-24, 0, 6), 6, 22, 2400, c2, 'B'); lamp((24, -2, 4), 6, 22, 2400, c3, 'C'); lamp((0, 26, 2), 26, 6, 2200); lamp((-12, 8, -20), 8, 16, 2200, c1, 'A'); lamp((14, -4, -20), 8, 16, 2200, c2, 'B'); lamp((0, 3, 40), 3, 26, 500)
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam; cam.location = (0, 2.75, 46); cd.lens = 96; cd.sensor_width = 36; cd.sensor_fit = 'HORIZONTAL'; cd.shift_y = .264   # 9:16 with the ribbon going up; the post is the lower 4:5 of it
r = sc.render; r.engine = 'CYCLES'; r.film_transparent = True; r.resolution_x = SIZE; r.resolution_y = int(SIZE * 16 / 9); r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'
p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices(); [setattr(d, 'use', d.type != 'CPU') for d in p.devices]; cy = sc.cycles; cy.device = 'GPU'; cy.samples = int(SPP); cy.use_denoising = True; cy.max_bounces = 6; r.use_persistent_data = True; cy.denoising_use_gpu = True
if GR:
    cy.use_denoising = False; bpy.context.view_layer.cycles.denoising_store_passes = True; sc.use_nodes = True; nt = sc.node_tree; nt.nodes.clear(); rl = nt.nodes.new('CompositorNodeRLayers'); fo = nt.nodes.new('CompositorNodeOutputFile'); fo.base_path = OUT; fo.format.file_format = 'OPEN_EXR'; fo.format.color_mode = 'RGBA'; fo.format.color_depth = '16'; fo.file_slots.clear(); r.compositor_device = 'GPU'
    for g in 'NABC':
        d = nt.nodes.new('CompositorNodeDenoise'); nt.links.new(rl.outputs['Combined_' + g], d.inputs[0]); nt.links.new(rl.outputs['Denoising Normal'], d.inputs[1]); nt.links.new(rl.outputs['Denoising Albedo'], d.inputs[2]); fo.file_slots.new(g); nt.links.new(d.outputs[0], fo.inputs[-1])
    fo.file_slots.new('M'); nt.links.new(rl.outputs['Alpha'], fo.inputs[-1]); co = nt.nodes.new('CompositorNodeComposite'); nt.links.new(rl.outputs['Image'], co.inputs[0])
def turn(u):
    """faces you and sways, whips round once, settles, leans to show how thick it is, comes back"""
    e = lambda k: 8 * k ** 4 if k < .5 else 1 - (-2 * k + 2) ** 4 / 2
    return 9 * math.sin(u * 4 * math.pi) + (360 * e((u - .22) / .3) if .22 < u < .52 else 0) + (-46 * math.sin((u - .64) / .3 * math.pi) if .64 < u < .94 else 0)
def smooth(u):
    """the same dance, slower and with no corners: one long turn that leaves gently and lands long, then a lean"""
    g = lambda k: k ** 3 * (k * (6 * k - 15) + 10); c = lambda a, b: min(1, max(0, (u - a) / (b - a)))
    return 5 * math.sin(u * 4 * math.pi) + 360 * g(1 - (1 - c(.07, .69)) ** 1.15) - 34 * (1 - math.cos(c(.66, 1) * 2 * math.pi)) / 2
if ANG[:4] == 'soft': turn = smooth; ANG = 'loop' + ANG[4:]
A = [turn(i / int(ANG[4:])) for i in range(int(ANG[4:]))] if ANG[:4] == 'loop' else [float(x) for x in ANG.split(',')]
seen = {}
for i, a in enumerate(A):
    k = round(a, 3); twin = seen.get(k)
    if i: seen.setdefault(k, i)   # picture 0 also holds the ribbon, so it is never copied
    if os.path.exists(f'{OUT}M{i:04d}.exr' if GR else f'{OUT}{i:03d}.png'): continue
    if twin and GR: [shutil.copy(f'{OUT}{g}{twin:04d}.exr', f'{OUT}{g}{i:04d}.exr') for g in 'NABCM']; continue
    if twin: shutil.copy(f'{OUT}{twin:03d}.png', f'{OUT}{i:03d}.png'); continue
    if ANG[:4] == 'loop': r.use_border = i > 0; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = .06, .94, .05, .47   # only the metal moves: the ribbon comes from picture 0
    piv.rotation_euler = (0, math.radians(a), 0); sc.frame_set(i); r.filepath = f'{OUT}{i:03d}.png'; bpy.ops.render.render(write_still=not GR)
