# Blender test: the train's under-car brake parts with real bevels, soft shadows and occlusion.
# Run: blender --background --python underframe.py -- <out_dir>
import bpy, sys, math
from mathutils import Vector

import time, os
A = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
out = A[0] if A else "."
RX, RY = int(A[1]) if len(A) > 1 else 1080, int(A[2]) if len(A) > 2 else 1920
SAMPLES = int(A[3]) if len(A) > 3 else 64
RT = (A[4] == "1") if len(A) > 4 else True
ENGINE = A[5] if len(A) > 5 else "EEVEE"
TAG = A[6] if len(A) > 6 else "run"
ONLY = A[7] if len(A) > 7 else ""

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, rgb, rough=0.55, metal=0.0, emit=None, emit_k=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = emit_k
    return m

def hexrgb(h):
    h = h.lstrip("#"); return tuple(pow(int(h[i:i+2], 16) / 255, 2.2) for i in (0, 2, 4))

M = {
    "red": mat("red", hexrgb("D8392B")), "steel": mat("steel", hexrgb("7C8794"), 0.4, 0.6), "dark": mat("dark", hexrgb("1B1F24"), 0.6),
    "cream": mat("cream", hexrgb("F4EFE3")), "blue": mat("blue", hexrgb("2F8CFF"), 0.3, 0, hexrgb("2F8CFF"), 0.8),
    "orange": mat("orange", hexrgb("FF9A2E"), 0.45), "yellow": mat("yellow", hexrgb("FFD84A"), 0.5),
    "sand": mat("sand", hexrgb("D8BE8E"), 0.95), "tank": mat("tank", hexrgb("9FB3C8"), 0.35, 0.3), "wood": mat("wood", hexrgb("5B4636"), 0.9),
    "tire": mat("tire", hexrgb("4A525C"), 0.5, 0.4),
}

def finish(o, m, bevel=0.0, smooth=False):
    o.data.materials.append(M[m])
    if bevel:
        b = o.modifiers.new("bevel", "BEVEL"); b.width = bevel; b.segments = 3; b.limit_method = "ANGLE"
    if smooth:
        bpy.ops.object.shade_smooth()
    return o

# Same coordinates as the Three.js scene, with up = +Z and the long axis = +Y (three y -> Z, three z -> Y)
def box(loc, size, m, bevel=0.04):
    bpy.ops.mesh.primitive_cube_add(location=(loc[0], loc[2], loc[1])); o = bpy.context.object
    o.scale = (size[0] / 2, size[2] / 2, size[1] / 2); bpy.ops.object.transform_apply(scale=True)
    return finish(o, m, bevel)

def cyl(loc, r, length, axis, m, bevel=0.0, v=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=length, location=(loc[0], loc[2], loc[1])); o = bpy.context.object
    if axis == "x": o.rotation_euler = (0, math.pi / 2, 0)
    if axis == "z": o.rotation_euler = (math.pi / 2, 0, 0)  # three z (long) -> Blender Y
    bpy.ops.object.transform_apply(rotation=True)
    return finish(o, m, bevel, smooth=True)

# ground, rails, sleepers
box((0, -0.06, 0), (400, 0.12, 400), "sand", 0)
for x in (-1.4, 1.4): box((x, 0.2, 0), (0.18, 0.2, 60), "steel", 0.02)
for i in range(-14, 15): box((0, 0.12, i * 2.2), (3.4, 0.12, 0.5), "wood", 0.02)

# car body and underframe (open underneath, so the parts show)
box((0, 3.85, 0), (3.1, 3.2, 12), "red", 0.12); box((0, 3.85, 0), (3.16, 0.35, 12.04), "cream", 0.03)
box((0, 2.0, 0), (1.0, 0.3, 12.4), "dark", 0.05)
# bogies and wheels
for bz in (-3.8, 3.8):
    box((0, 0.98, bz), (2.6, 0.35, 3.4), "dark", 0.08)
    for dz in (-0.9, 0.9):
        cyl((0, 0.55, bz + dz), 0.1, 2.8, "x", "steel", 0.0, 24)
        for x in (-1.4, 1.4):
            cyl((x, 0.55, bz + dz), 0.55, 0.3, "x", "tire", 0.03, 64)
            cyl((x, 0.55, bz + dz), 0.3, 0.34, "x", "yellow", 0.02, 48)
# brake pipe, hose, reservoir, valve, cylinder, rod, beam, shoes
cyl((0.35, 1.72, 0), 0.09, 13, "z", "blue", 0.0, 32)
cyl((0.35, 1.72, 6.7), 0.1, 0.8, "z", "dark", 0.0, 24); box((0.35, 1.72, 7.1), (0.26, 0.26, 0.14), "yellow", 0.03)
cyl((0, 1.15, -1.2), 0.55, 2.6, "x", "tank", 0.06, 64); box((0.1, 1.5, -1.2), (0.12, 0.4, 0.12), "steel", 0.02)
box((-0.2, 1.35, 1.4), (0.9, 0.7, 0.9), "orange", 0.07); box((0.15, 1.6, 1.4), (0.12, 0.3, 0.12), "steel", 0.02)
cyl((0, 1.0, 5.0), 0.38, 1.6, "z", "steel", 0.05, 48); cyl((0, 1.0, 4.0), 0.1, 0.9, "z", "dark", 0.0, 16)
box((0, 0.8, 3.7), (0.15, 0.5, 0.15), "dark", 0.02); box((0, 0.62, 3.7), (2.8, 0.14, 0.14), "dark", 0.02)
for x in (-1.4, 1.4): box((x, 0.6, 3.7), (0.3, 0.5, 0.24), "orange", 0.04)

# lighting: soft sun + sky
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (0.62, 0.78, 0.9, 1); bg.inputs["Strength"].default_value = 1.0
sun = bpy.data.lights.new("sun", "SUN"); sun.energy = 4.0; sun.angle = math.radians(4)
so = bpy.data.objects.new("sun", sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(52), math.radians(8), math.radians(-35))
fill = bpy.data.lights.new("fill", "AREA"); fill.energy = 250; fill.size = 8
fo = bpy.data.objects.new("fill", fill); sc.collection.objects.link(fo); fo.location = (6, -6, 3); fo.rotation_euler = (math.radians(80), 0, math.radians(40))

# render settings
sc.render.resolution_x, sc.render.resolution_y = RX, RY
if ENGINE == "CYCLES":
    sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SAMPLES
    sc.cycles.use_denoising = True; sc.cycles.denoiser = "OPENIMAGEDENOISE"
else:
    sc.render.engine = "BLENDER_EEVEE"
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
for attr, val in (("taa_render_samples", SAMPLES), ("use_raytracing", RT), ("use_shadows", True)):
    try: setattr(sc.eevee, attr, val)
    except Exception as e: print("skip", attr, e)

# cameras (three y/z -> blender z/y)
def shot(name, pos, look, lens):
    cam = bpy.data.cameras.new(name); cam.lens = lens; cam.sensor_fit = "VERTICAL"; cam.sensor_width = 36
    co = bpy.data.objects.new(name, cam); sc.collection.objects.link(co)
    co.location = (pos[0], pos[2], pos[1])
    d = Vector((look[0], look[2], look[1])) - co.location
    co.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    sc.camera = co
    if ONLY and name != ONLY: return
    sc.render.filepath = f"{out}/{TAG}_{name}.png"
    for rep in range(int(os.environ.get("REPS", "1"))):
        t0 = time.time(); bpy.ops.render.render(write_still=True)
        print(f"RENDER_SECONDS {TAG} {name} rep{rep} {time.time() - t0:.1f}")

shot("valve", (4.8, 2.1, 5.8), (-0.2, 1.4, 1.4), 28)
shot("under", (9.5, 1.5, -6.5), (0, 1.6, 1.8), 24)
shot("tank", (6.8, 2.0, 2.4), (0, 1.3, -1.2), 28)
shot("hose", (5.5, 2.9, 11.8), (0.2, 1.8, 6.7), 30)
print("DONE")
