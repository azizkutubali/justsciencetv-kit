# Blender still renders for the AF447 thumbnails: a generic twin-engine airliner (no airline livery), stormy sea, dusk sky.
# Usage: blender -b --factory-startup -P render_plane.py -- <out_dir>
import bpy, bmesh, math, os, random, sys
from mathutils import Vector, noise

OUT = sys.argv[sys.argv.index('--') + 1]
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def mat(name, color, rough=.4, metal=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = strength
    return m

white = mat('white', (.78, .8, .84), .28, .25)
grey = mat('grey', (.34, .37, .42), .35, .6)
dark = mat('dark', (.015, .02, .035), .2, .5)
tail = mat('tail', (.015, .07, .3), .3, .2)
window = mat('window', (.02, .02, .02), .15, 0, (1.0, .72, .35), 3.0)

def obj(name, verts, faces, material, parent=None, smooth=True, bevel=0.0):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); scene.collection.objects.link(o); me.materials.append(material)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    if bevel:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 3
    if parent: o.parent = parent
    return o

def loft(name, stations, material, parent, n=48, offset=(0, 0, 0)):
    """stations: (x, radius, z centre). A closed tube along x."""
    verts, faces = [], []
    for x, r, zc in stations:
        for j in range(n):
            a = j / n * math.tau
            verts.append((x + offset[0], r * math.cos(a) + offset[1], r * math.sin(a) + zc + offset[2]))
    for i in range(len(stations) - 1):
        for j in range(n):
            a, b = i * n + j, i * n + (j + 1) % n
            faces.append((a, b, b + n, a + n))
    faces.append(tuple(range(n))); faces.append(tuple(range((len(stations) - 1) * n, len(stations) * n)))
    return obj(name, verts, faces, material, parent)

def slab(name, outline, thick, material, parent, axis='z'):
    """A thin plate from a 2D outline. axis z: points are (x, y, z); axis y (fin): points are (x, z)."""
    if axis == 'z':
        top = [(x, y, z + thick / 2) for x, y, z in outline]; bot = [(x, y, z - thick / 2) for x, y, z in outline]
    else:
        top = [(x, thick / 2, z) for x, z in outline]; bot = [(x, -thick / 2, z) for x, z in outline]
    n = len(outline); verts = top + bot
    faces = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    return obj(name, verts, faces, material, parent, smooth=False, bevel=thick * .45)

# ---- the airliner, nose towards +x, about 30 units long
plane = bpy.data.objects.new('plane', None); scene.collection.objects.link(plane)
R = 1.55
loft('fuselage', [(-15, .12, .75), (-13, .55, .55), (-10, 1.15, .25), (-7, R, 0), (9, R, 0), (11.5, 1.42, 0), (13.4, 1.05, -.08), (14.6, .6, -.2), (15.2, .18, -.3)], white, plane)
for s in (1, -1):
    slab('wing', [(3.4, 1.2 * s, -.6), (-4.6, 15.8 * s, .55), (-6.4, 15.8 * s, .55), (-3.4, 5.4 * s, -.35), (-2.9, 1.2 * s, -.6)], .34, white, plane)
    slab('winglet', [(-4.9, 15.7 * s, .5), (-6.3, 16.2 * s, 2.3), (-7.0, 16.2 * s, 2.3), (-6.4, 15.7 * s, .5)], .14, tail, plane)
    slab('stab', [(-10.4, .7 * s, .45), (-14.6, 6.0 * s, .95), (-15.6, 6.0 * s, .95), (-13.8, .5 * s, .55)], .22, white, plane)
    # engine
    loft('nacelle', [(-1.6, .55, 0), (-.8, .95, 0), (1.6, 1.12, 0), (3.0, 1.08, 0), (3.25, .98, 0)], grey, plane, offset=(.3, 5.4 * s, -1.85))
    loft('intake', [(3.2, .86, 0), (3.34, .84, 0)], dark, plane, offset=(.3, 5.4 * s, -1.85))
    loft('spinner', [(3.3, .28, 0), (3.85, .03, 0)], white, plane, offset=(.3, 5.4 * s, -1.85))
    slab('pylon', [(1.6, 5.4 * s, -1.0), (-1.4, 5.4 * s, -.45), (-2.2, 5.4 * s, -.55), (-.2, 5.4 * s, -1.05)], .2, grey, plane)
slab('fin', [(-8.6, 1.3), (-13.2, 7.6), (-15.6, 7.6), (-14.2, 1.1)], .36, tail, plane, axis='y')
for s in (1, -1):
    x = -8.0
    while x < 9.6:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=.17, location=(x, s * (R - .03), .28))
        o = bpy.context.object; o.scale = (.85, .35, 1.15); o.data.materials.append(window); o.parent = plane; x += .72
    slab('cockpit', [(12.05, 1.27 * s, .52), (13.15, 1.0 * s, .42), (13.0, .86 * s, .78), (11.95, 1.1 * s, .92)], .08, dark, plane)

# ---- the sea
def sea(level=-16.0, size=900.0, n=520):
    verts, faces = [], []
    for i in range(n + 1):
        u = i / n * 2 - 1
        x = size * (u * abs(u) * .85 + u * .15)
        for j in range(n + 1):
            v = j / n * 2 - 1
            y = size * (v * abs(v) * .85 + v * .15)
            h = 2.3 * noise.noise(Vector((x * .045, y * .06, 0))) + 1.0 * noise.noise(Vector((x * .13, y * .15, 3))) + .35 * noise.noise(Vector((x * .42, y * .45, 7)))
            verts.append((x, y, level + h * 1.3))
    for i in range(n):
        for j in range(n):
            a = i * (n + 1) + j
            faces.append((a, a + n + 1, a + n + 2, a + 1))
    obj('sea', verts, faces, mat('sea', (.004, .03, .06), .16, .35))
sea()

# ---- sky with storm clouds
def world(horizon, mid, top, cloud, cloud_lit):
    w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True
    nt = w.node_tree; nt.nodes.clear()
    N = nt.nodes.new; L = nt.links.new
    tc = N('ShaderNodeTexCoord'); sep = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'], sep.inputs[0])
    ramp = N('ShaderNodeValToRGB'); L(sep.outputs['Z'], ramp.inputs['Fac'])
    e = ramp.color_ramp.elements; e[0].position = 0.0; e[0].color = (*horizon, 1); e[1].position = .16; e[1].color = (*mid, 1)
    e2 = ramp.color_ramp.elements.new(.55); e2.color = (*top, 1)
    mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.0, 1.0, 2.6); L(tc.outputs['Generated'], mp.inputs['Vector'])
    nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.6; nz.inputs['Detail'].default_value = 9; nz.inputs['Roughness'].default_value = .62; L(mp.outputs[0], nz.inputs['Vector'])
    mask = N('ShaderNodeValToRGB'); L(nz.outputs['Fac'], mask.inputs['Fac'])
    m = mask.color_ramp.elements; m[0].position = .47; m[1].position = .66
    shade = N('ShaderNodeValToRGB'); L(nz.outputs['Fac'], shade.inputs['Fac'])
    s = shade.color_ramp.elements; s[0].position = .5; s[0].color = (*cloud_lit, 1); s[1].position = .72; s[1].color = (*cloud, 1)
    mix = N('ShaderNodeMix'); mix.data_type = 'RGBA'; L(mask.outputs['Color'], mix.inputs['Factor']); L(ramp.outputs['Color'], mix.inputs['A']); L(shade.outputs['Color'], mix.inputs['B'])
    bg = N('ShaderNodeBackground'); L(mix.outputs['Result'], bg.inputs['Color']); bg.inputs['Strength'].default_value = 1.0
    out = N('ShaderNodeOutputWorld'); L(bg.outputs[0], out.inputs['Surface'])

def sun(rot, color, strength):
    l = bpy.data.lights.new('sun', 'SUN'); l.color = color; l.energy = strength; l.angle = .05
    o = bpy.data.objects.new('sun', l); scene.collection.objects.link(o); o.rotation_euler = [math.radians(a) for a in rot]; return o

def bolt(pts, width):
    cu = bpy.data.curves.new('bolt', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = width
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, c in zip(sp.points, pts): p.co = (*c, 1)
    o = bpy.data.objects.new('bolt', cu); scene.collection.objects.link(o); cu.materials.append(mat('bolt', (1, 1, 1), 1, 0, (.75, .85, 1.0), 40)); return o

camd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', camd); scene.collection.objects.link(cam); scene.camera = cam
def look(pos, target, lens):
    cam.location = pos; cam.rotation_euler = (Vector(target) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); camd.lens = lens

scene.render.engine = 'CYCLES'; scene.cycles.samples = 72; scene.cycles.use_denoising = True
scene.render.resolution_x = 1920; scene.render.resolution_y = 1080
scene.view_settings.view_transform = 'Standard'

# Shot E: dusk storm, the whole aircraft large, nose slightly up, coming towards the viewer
world((1.0, .28, .04), (.16, .09, .16), (.008, .018, .06), (.012, .016, .04), (.34, .14, .1))
s1 = sun((68, 0, 58), (1.0, .55, .25), 5.0); s2 = sun((40, 0, -120), (.3, .55, 1.0), 2.2)
plane.rotation_euler = (math.radians(-9), math.radians(-12), math.radians(-18))
look((36, -30, -1.5), (-1, 0, -1.6), 52)
b = bolt([(-260, 190, 120), (-240, 188, 80), (-252, 186, 62), (-222, 184, 30), (-232, 182, 14), (-205, 180, -16)], .9)
b.location = (-88, -108, 0)
scene.render.filepath = os.path.join(OUT, 'r_dusk.png'); bpy.ops.render.render(write_still=True)

# Shot F: night storm, nose high while the plane drops towards the sea (side view, low horizon)
world((.02, .2, .34), (.01, .055, .13), (.002, .006, .022), (.001, .004, .012), (.05, .16, .28))
s1.data.color = (.6, .8, 1.0); s1.data.energy = 4.2; s2.data.color = (1.0, .25, .12); s2.data.energy = 2.0; s2.rotation_euler = [math.radians(a) for a in (100, 0, 25)]
plane.rotation_euler = (math.radians(-7), math.radians(-19), math.radians(-6))
look((6, -55, -1.0), (1, 0, -4.2), 50)
b.location = (330, 60, 0)
scene.render.filepath = os.path.join(OUT, 'r_night.png'); bpy.ops.render.render(write_still=True)
print('RENDERED')
