# Blender pilot for 004-train-brakes: draws the same timeline as the Three.js scene (exported per frame in pilot_frames.json).
# Run: blender --background --python train_pilot.py -- frames.json out_dir first_frame last_frame_exclusive res_x res_y samples raytracing(0/1)
import bpy, sys, json, math, os, time, random
from mathutils import Vector

A = sys.argv[sys.argv.index("--") + 1:]
DATA = json.load(open(A[0]))["frames"]
OUT, I0, I1 = A[1], int(A[2]), int(A[3])
RX, RY, SAMPLES, RT = int(A[4]), int(A[5]), int(A[6]), A[7] == "1"
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
SPACING, KS = 13.4, [-4, -3, -2, -1, 0, 1, 2, 3, 4]

def rgb(h):
    h = h.lstrip("#"); return tuple(pow(int(h[i:i + 2], 16) / 255, 2.2) for i in (0, 2, 4))
def mixc(a, b, k):
    k = max(0, min(1, k)); return tuple(a[i] + (b[i] - a[i]) * k for i in range(3))
C = {n: rgb(h) for n, h in dict(red="D8392B", steel="7C8794", dark="1B1F24", cream="F4EFE3", blue="2F8CFF", orange="FF9A2E", yellow="FFD84A",
     sand="D8BE8E", tank="9FB3C8", wood="5B4636", tire="4A525C", steeldark="4A525C", sky="CFE0EA", white="FFFFFF").items()}
def B(v): return (v[0], -v[2], v[1])  # three (x, y, z) -> blender (x, -z, y): a rotation, not a mirror

def mat(name, col, rough=0.55, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    b.inputs["Emission Color"].default_value = (*col, 1); b.inputs["Emission Strength"].default_value = 0.0
    return m
def setmat(m, col, emit_col=None, ei=0.0):
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1)
    b.inputs["Emission Color"].default_value = (*(emit_col or col), 1); b.inputs["Emission Strength"].default_value = ei * 0.45

SH = {n: mat(n, C[n], r, mt) for n, r, mt in (("red", .55, 0), ("steel", .4, .6), ("dark", .6, 0), ("cream", .55, 0), ("yellow", .5, 0), ("sand", .95, 0), ("wood", .9, 0), ("tire", .5, .4), ("orange", .45, 0), ("white", .5, 0))}
SH["glow"] = mat("glow", C["white"]); setmat(SH["glow"], C["white"], C["white"], 3.0)

def finish(o, m, bevel, smooth, parent):
    o.data.materials.append(m if not isinstance(m, str) else SH[m])
    if bevel:
        b = o.modifiers.new("bevel", "BEVEL"); b.width = bevel; b.segments = 3; b.limit_method = "ANGLE"
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    if parent: o.parent = parent
    return o
def box(loc, size, m, bevel=0.04, parent=None):
    bpy.ops.mesh.primitive_cube_add(location=(0, 0, 0)); o = bpy.context.object
    o.scale = (size[0] / 2, size[2] / 2, size[1] / 2); bpy.ops.object.transform_apply(scale=True)
    finish(o, m, bevel, False, parent); o.location = B(loc); return o
def cyl(loc, r, length, axis, m, bevel=0.0, v=40, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=length, location=(0, 0, 0)); o = bpy.context.object
    o.rotation_euler = (0, math.pi / 2, 0) if axis == "x" else (math.pi / 2, 0, 0)
    bpy.ops.object.transform_apply(rotation=True)
    finish(o, m, bevel, True, parent); o.location = B(loc); return o
def sphere(r, m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=16, ring_count=8); o = bpy.context.object; o.data.materials.append(m); return o
def empty(name, loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None); sc.collection.objects.link(e); e.location = B(loc)
    if parent: e.parent = parent
    return e

WHEELS = []  # empties that spin with the train
def wheel(parent, x, z, hubmat):
    w = empty("wheel", (x, 0.55, z), parent); WHEELS.append(w)
    cyl((0, 0, 0), 0.55, 0.3, "x", "tire", 0.03, 48, w); cyl((0, 0, 0), 0.3, 0.34, "x", hubmat, 0.02, 32, w)
    box((0, 0.4, 0), (0.34, 0.16, 0.22), "cream", 0.02, w)
def bogie(parent, z, hubmat):
    box((0, 0.98, z), (2.6, 0.35, 3.4), "dark", 0.08, parent)
    for dz in (-0.9, 0.9):
        cyl((0, 0.55, z + dz), 0.1, 2.8, "x", "steel", 0, 16, parent)
        wheel(parent, -1.4, z + dz, hubmat); wheel(parent, 1.4, z + dz, hubmat)

CARS = {}
def build_car(k):
    g = empty(f"car{k}"); d = {"g": g}
    d["pipe_m"], d["lamp_m"], d["shoe_m"], d["tank_m"], d["valve_m"], d["cyl_m"], d["hub_m"] = [mat(f"{n}{k}", C["steel"]) for n in ("pipe", "lamp", "shoe", "tank", "valve", "cyl", "hub")]
    setmat(d["hub_m"], C["yellow"])
    box((0, 3.85, 0), (3.1, 3.2, 12), "red" if k % 2 == 0 else "steel", 0.12, g); box((0, 3.85, 0), (3.16, 0.35, 12.04), "cream", 0.03, g)
    box((0, 5.52, 0), (1.0, 0.14, 11.6), "dark", 0.03, g); d["lamp"] = box((0, 5.72, 0), (0.5, 0.3, 1.2), d["lamp_m"], 0.04, g)
    box((0, 2.0, 0), (1.0, 0.3, 12.4), "dark", 0.05, g)
    bogie(g, -3.8, d["hub_m"]); bogie(g, 3.8, d["hub_m"])
    d["pipe"] = cyl((0.35, 1.72, 0), 0.09, 13, "z", d["pipe_m"], 0, 24, g)
    for name, z, dr in (("hf", 6.4, 1), ("hr", -6.4, -1)):
        piv = empty(name, (0.35, 1.72, z), g); d[name] = piv; d[name + "_dir"] = dr
        cyl((0, 0, dr * 0.34), 0.1, 0.68, "z", "dark", 0, 16, piv); box((0, 0, dr * 0.7), (0.26, 0.26, 0.14), "yellow", 0.03, piv)
    d["tank"] = cyl((0, 1.15, -1.2), 0.55, 2.6, "x", d["tank_m"], 0.06, 48, g); box((0.1, 1.5, -1.2), (0.12, 0.4, 0.12), "steel", 0.02, g)
    d["valve"] = box((-0.2, 1.35, 1.4), (0.9, 0.7, 0.9), d["valve_m"], 0.07, g); box((0.15, 1.6, 1.4), (0.12, 0.3, 0.12), "steel", 0.02, g)
    d["cyl"] = cyl((0, 1.0, 5.0), 0.38, 1.6, "z", d["cyl_m"], 0.05, 40, g)
    d["rod"] = cyl((0, 1.0, 0), 0.1, 1.0, "z", "dark", 0, 12, g)
    d["lever"] = box((0, 0.8, 3.87), (0.15, 0.5, 0.15), "dark", 0.02, g); d["beam"] = box((0, 0.62, 3.87), (2.8, 0.14, 0.14), "dark", 0.02, g)
    d["shoes"] = [box((x, 0.6, 3.87), (0.3, 0.5, 0.24), d["shoe_m"], 0.04, g) for x in (-1.4, 1.4)]
    if k == 0:
        d["spray"] = [sphere(0.3, SH["glow"]) for _ in range(10)]
        d["spray_rnd"] = [(random.random() * 6.283, 1.5 + random.random() * 3, random.random() - 0.5) for _ in range(10)]
    CARS[k] = d
for k in KS: build_car(k)

# locomotive
LOCO = empty("loco"); LOCO_HUB = mat("locohub", C["yellow"])
box((0, 3.2, 0), (3.2, 2.6, 12.4), "steel", 0.1, LOCO); box((0, 3.2, 0), (3.26, 0.5, 12.44), "red", 0.03, LOCO)
box((0, 4.9, 2.6), (3.0, 1.6, 3.6), "dark", 0.1, LOCO); box((0, 3.3, 6.25), (0.8, 0.5, 0.1), "yellow", 0.02, LOCO)
box((0, 2.0, 0), (1.0, 0.3, 12.4), "dark", 0.05, LOCO)
glass = mat("glass", rgb("BFE3F2")); setmat(glass, rgb("BFE3F2"), rgb("BFE3F2"), 0.5); box((0, 5.0, 4.45), (2.3, 0.8, 0.12), glass, 0.02, LOCO)
bogie(LOCO, -3.8, LOCO_HUB); bogie(LOCO, 3.8, LOCO_HUB)

# scenery that scrolls with distance
def mesh_of(o): return o.data
box((0, -0.06, 20), (600, 0.12, 600), "sand", 0); SH["ballast"] = mat("ballast", rgb("9C8C78"), 0.95); box((0, 0.04, 20), (5, 0.08, 600), "ballast", 0)
for x in (-1.4, 1.4): box((x, 0.2, 20), (0.18, 0.2, 600), "steel", 0.02)
sl = box((0, 0.12, 0), (3.4, 0.12, 0.5), "wood", 0.02); SLEEPERS = [sl] + [bpy.data.objects.new("sl", sl.data) for _ in range(149)]
for o in SLEEPERS[1:]: sc.collection.objects.link(o)
POLES = []
for i in range(14):
    for x in (-9, 9):
        p = box((x, 3.5, 0), (0.3, 7, 0.3), "wood", 0.02); t = box((x, 6.6, 0), (2.4, 0.14, 0.14), "wood", 0.01); t.parent = p; t.location = (0, 0, 3.1)
        POLES.append((p, i, x))
for i in range(12):
    r, h = 22 + random.random() * 20, 20 + random.random() * 25
    bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=r, depth=h, location=((1 if i % 2 else -1) * (60 + random.random() * 40), -(-120 + i * 28), h / 2 - 1))
    finish(bpy.context.object, "sand" if i % 3 else "steel", 0, False, None)

# lights, world, render
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (*C["sky"], 1); bg.inputs["Strength"].default_value = 1.05
sun = bpy.data.lights.new("sun", "SUN"); sun.energy = 2.6; sun.angle = math.radians(4)
so = bpy.data.objects.new("sun", sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(52), math.radians(8), math.radians(-35))
cam = bpy.data.cameras.new("cam"); cam.sensor_fit = "VERTICAL"; co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
sc.render.engine = "BLENDER_EEVEE"; sc.render.resolution_x, sc.render.resolution_y = RX, RY
sc.view_settings.view_transform = "Standard"; sc.view_settings.exposure = -0.15
for attr, val in (("taa_render_samples", SAMPLES), ("use_raytracing", RT), ("use_shadows", True)):
    try: setattr(sc.eevee, attr, val)
    except Exception as e: print("skip", attr, e)
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.compression = 15

def wrap(v, span): return ((v % span) + span) % span
FOCUS_PART = {"pipe": "pipe", "tank": "tank", "valve": "valve", "cyl": "cyl"}

def update(fr):
    t, s, gap, tb, focus = fr["t"], fr["s"], fr["gap"], fr["tb"], fr["focus"]
    spin = s / 0.55; pulse = 0.5 + 0.5 * math.sin(t * 9)
    for i, o in enumerate(SLEEPERS): o.location = B((0, 0.12, -160 + wrap(i * 2.2 - s, 330)))
    for p, i, x in POLES: p.location = B((x, 3.5, -160 + wrap(i * 24 - s, 336)))
    for wh in WHEELS: wh.rotation_euler = (spin, 0, 0)
    LOCO.location = B((0, 0, SPACING * 5 + gap)); setmat(LOCO_HUB, mixc(C["yellow"], C["red"], fr["loco"]), C["orange"], fr["loco"] * 0.8)
    for ki, k in enumerate(KS):
        d, st = CARS[k], fr["cars"][ki]; A, P, R = st["A"], st["P"], st["R"]
        d["g"].location = B((0, 0, k * SPACING + (gap if k >= 1 else 0)))
        foc = (lambda part: k == 0 and focus == part)
        pc = mixc(C["blue"], C["red"], 1 - P)
        setmat(d["pipe_m"], pc, C["yellow"] if foc("pipe") else pc, 0.5 + (0.7 + 0.9 * pulse if foc("pipe") else 0))
        setmat(d["lamp_m"], mixc(C["blue"], C["red"], 1 - P), mixc(C["blue"], C["red"], 1 - P), 0.9)
        setmat(d["tank_m"], mixc(C["tank"], rgb("3A5F8A"), 1 - R), C["yellow"] if foc("tank") else C["blue"], 0.15 + 0.5 * R + (0.7 + 0.9 * pulse if foc("tank") else 0))
        setmat(d["valve_m"], C["orange"], C["yellow"] if foc("valve") else C["orange"], 0.15 + 0.5 * A + (0.7 + 0.9 * pulse if foc("valve") else 0))
        setmat(d["cyl_m"], C["steel"], C["yellow"], 0.7 + 0.9 * pulse if foc("cyl") else 0.0)
        setmat(d["shoe_m"], mixc(C["steeldark"], C["orange"], A), C["orange"], A * 0.7)
        setmat(d["hub_m"], mixc(C["yellow"], C["red"], A), C["orange"], A * 0.8)
        for part, ob, ax in (("pipe", d["pipe"], "y"), ("tank", d["tank"], "x"), ("valve", d["valve"], "all"), ("cyl", d["cyl"], "y")):
            sc_ = 1 + 0.1 * pulse if foc(part) else 1.0
            ob.scale = (sc_, sc_, sc_) if ax == "all" else ((1, sc_, sc_) if ax == "x" else (sc_, 1, sc_))
        ln = 0.9 * A + 0.2; d["rod"].scale = (1, ln, 1); d["rod"].location = B((0, 1.0, 4.2 - 0.5 * ln))
        bz = 3.87 - 0.3 * A
        for ob in (d["lever"], d["beam"]): ob.location = B((0, 0.8 if ob is d["lever"] else 0.62, bz))
        for ob, x in zip(d["shoes"], (-1.4, 1.4)): ob.location = B((x, 0.6, bz))
        droop = 0.0
        if k == 0 and tb >= 0: droop = min(1.35, tb * 3.2) + math.sin(tb * 14) * 0.12 * max(0, 1 - tb / 1.5)
        d["hf"].rotation_euler = (droop, 0, 0); d["hr"].rotation_euler = (0, 0, 0)
        if k == 0:
            for ob, (a, sp, rz) in zip(d["spray"], d["spray_rnd"]):
                if 0 <= tb <= 1.6:
                    r = tb * sp; ob.location = B((0.3 + math.cos(a) * r * 0.6, 1.75 + math.sin(a) * r * 0.6 - tb * tb * 0.8, 6.7 + rz * r))
                    ob.scale = [(0.3 + tb * 0.5) * max(0, 1 - tb / 1.6)] * 3
                else: ob.scale = (0, 0, 0)
    c = fr["cam"]; cam.angle = math.radians(c["fov"]); co.location = B(c["pos"])
    d = Vector(B(c["look"])) - co.location; co.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

done = 0
for i in range(I0, I1):
    path = f"{OUT}/f_{i:05d}.png"
    if os.path.exists(path): continue
    update(DATA[i]); sc.render.filepath = path
    t0 = time.time(); bpy.ops.render.render(write_still=True)
    done += 1; print(f"FRAME {i} {time.time() - t0:.1f}s", flush=True)
print("DONE", done)
