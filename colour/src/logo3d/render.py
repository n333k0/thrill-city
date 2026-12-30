"""Step 3: the solid logo, lit and photographed. Its faces carry the logo's own picture, so nothing is redrawn.
Blender -b -P render.py -- dir_from_outline outprefix size samples angle[,angle...]   (angles in degrees; "24" as "n24" = that many frames of a full turn)"""
import bpy, sys, json, math, os, glob
D, OUT, SIZE, SPP, ANG = sys.argv[sys.argv.index('--') + 1:][:5]; SIZE = int(SIZE); SPP = int(SPP); K = .01
J = json.load(open(D + '/shapes.json')); W, H = J['w'], J['h']; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
piv = bpy.data.objects.new('pivot', None); sc.collection.objects.link(piv); img = bpy.data.images.load(D + '/face.png')
def mat(name, side, metal, rough, glow, coat):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; n.clear()
    o = n.new('ShaderNodeOutputMaterial'); mix = n.new('ShaderNodeMixShader'); f = n.new('ShaderNodeBsdfPrincipled'); s = n.new('ShaderNodeBsdfPrincipled'); t = n.new('ShaderNodeTexImage'); t.image = img
    uv = n.new('ShaderNodeUVMap'); a = n.new('ShaderNodeAttribute'); a.attribute_name = 'face'; r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .55; r.color_ramp.elements[1].position = .9
    l.new(uv.outputs[0], t.inputs[0]); l.new(t.outputs[0], f.inputs['Base Color']); l.new(t.outputs[0], f.inputs['Emission Color']); f.inputs['Emission Strength'].default_value = glow; f.inputs['Roughness'].default_value = .22; f.inputs['Metallic'].default_value = .15; f.inputs['Coat Weight'].default_value = .5; f.inputs['Coat Roughness'].default_value = .06
    s.inputs['Base Color'].default_value = (*side, 1); s.inputs['Metallic'].default_value = metal; s.inputs['Roughness'].default_value = rough; s.inputs['Coat Weight'].default_value = coat; s.inputs['Coat Roughness'].default_value = .04
    l.new(a.outputs['Fac'], r.inputs[0]); l.new(r.outputs[0], mix.inputs[0]); l.new(s.outputs[0], mix.inputs[1]); l.new(f.outputs[0], mix.inputs[2]); l.new(mix.outputs[0], o.inputs[0]); return m
def solid(key, half, bev, m, z=0):
    c = bpy.data.curves.new(key, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = (half - bev) * K; c.bevel_depth = bev * K; c.offset = -bev * K * .92; c.bevel_resolution = 5
    for ring in J[key]:
        s = c.splines.new('POLY'); s.points.add(len(ring) - 1); s.use_cyclic_u = True
        for p, (x, y) in zip(s.points, ring): p.co = ((x - W / 2) * K, (H / 2 - y) * K, 0, 1)
    o = bpy.data.objects.new(key, c); sc.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o = bpy.context.object; o.select_set(False); me = o.data
    u = me.uv_layers[0] if me.uv_layers else me.uv_layers.new(); me.uv_layers.active = u
    for q in me.loops: v = me.vertices[q.vertex_index].co; u.data[q.index].uv = (v.x / K / W + .5, v.y / K / H + .5)
    at = me.attributes.new('face', 'FLOAT', 'CORNER'); nn = me.corner_normals
    for p in me.polygons:
        p.use_smooth = abs(p.normal.z) < .995
        for i in p.loop_indices: at.data[i].value = abs(p.normal.z)
    me.set_sharp_from_angle(angle=math.radians(38)); me.materials.clear(); me.materials.append(m); o.location.z = z * K; o.parent = piv; return o
solid('track', 24, 8, mat('gold', (.86, .47, .13), 1, .2, .25, .3)); solid('letters', 48, 11, mat('pink', (.95, .03, .25), .4, .16, .5, 1), 14); solid('city', 40, 5, mat('white', (.86, .84, .8), .35, .18, .35, .8), 14)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = w.node_tree.nodes; e = n.new('ShaderNodeTexEnvironment'); hd = glob.glob(os.path.join(bpy.utils.resource_path('LOCAL'), 'datafiles/studiolights/world/studio.exr'))[0]; e.image = bpy.data.images.load(hd); bg = next(x for x in n if x.type == 'BACKGROUND'); w.node_tree.links.new(e.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .8
def area(loc, size, power, col):
    d = bpy.data.lights.new('a', 'AREA'); d.size = size; d.energy = power; d.color = col; o = bpy.data.objects.new('a', d); sc.collection.objects.link(o); o.location = loc; c = o.constraints.new('TRACK_TO'); c.target = piv; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
area((-14, 12, 16), 9, 1500, (1, .96, .9)); area((17, 3, 6), 7, 1300, (1, .55, .8)); area((-17, -4, 5), 7, 1100, (1, .8, .5)); area((0, -14, 10), 8, 350, (1, .7, .85)); area((6, 12, -16), 9, 900, (1, .9, .8))
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam; cam.location = (0, 0, 42); cd.lens = 100; cd.sensor_width = 36
r = sc.render; r.engine = 'CYCLES'; r.film_transparent = True; r.resolution_x = SIZE; r.resolution_y = int(SIZE * .84); r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'
p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices(); [setattr(d, 'use', True) for d in p.devices]; cy = sc.cycles; cy.device = 'GPU'; cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 4; r.use_persistent_data = True; cy.denoising_use_gpu = True
# 'turn' = the 48 angles of the sheet: every 3 degrees near the front, where it rests, and every 10 for the rest of the turn
TURN = [i * 3 for i in range(10)] + [27 + (i + 1) * 306 / 30 for i in range(29)] + [333 + i * 3 for i in range(9)]
A = TURN if ANG == 'turn' else [float(x) for x in ANG.split(',')]
for i, a in enumerate(A):
    if os.path.exists(f'{OUT}{i:03d}.png'): continue
    piv.rotation_euler = (math.radians(4 * math.sin(math.radians(a))), math.radians(a), 0); r.filepath = f'{OUT}{i:03d}.png'; bpy.ops.render.render(write_still=True)
