"""Render the UI backdrops (title, character select, level thumbnails) from the game's own models.

Golden-hour sky, a sea of modelled cumulus clouds under the islands and a mist pass for depth.

Usage, from the repo root:
    blender -b --python assets-src/ui-art/render_backdrops.py -- <shot> [preview]

Shots: title, play, complete, select-robot, select-knight, select-wizard, level-1, level-2, level-3.
Final renders are 2x the layout size (3200x1800, thumbnails 1920x1200) so they stay sharp on
high-density screens; "preview" renders at half the layout size with fewer samples.
Lossless PNG masters land in assets-src/ui-art/renders/. Then write the site's JPEGs with:
    python assets-src/ui-art/export_art.py
"""
import bpy, os, sys, math, random
from mathutils import Vector

ARGS = sys.argv[sys.argv.index("--") + 1:]
SHOT = ARGS[0]
PREVIEW = "preview" in ARGS
PAINT = next((int(a[5:]) for a in ARGS if a.startswith("paint")), 0)
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..", "public", "models") + os.sep
OUT = os.path.join(HERE, "renders") + os.sep

# palette: golden hour over a cloud sea
SKY_ZENITH = (0.06, 0.20, 0.55)
SKY_MID = (0.45, 0.55, 0.85)
SKY_HORIZON = (1.0, 0.55, 0.28)
HAZE = (1.0, 0.70, 0.50)
CLOUD = (1.0, 0.80, 0.70)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def import_glb(name):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=ROOT + name + ".glb")
    return [o for o in bpy.data.objects if o not in before]


def load_level(name, drop=()):
    objs = import_glb(name)
    for o in list(objs):
        n = o.name.lower()
        if n.startswith(("col_", "colmesh", "trig_", "spawn")) or any(n.startswith(d) for d in drop):
            bpy.data.objects.remove(o)
    return [o for o in bpy.data.objects]


def load_character(name, action, frame, loc, yaw_deg):
    objs = import_glb(name)
    rig = next(o for o in objs if o.type == "ARMATURE")
    root = next(o for o in objs if o.parent is None and (o == rig or rig in o.children_recursive)) if rig.parent else rig
    for o in objs:
        if o.name.startswith("Icosphere"):
            o.hide_render = True
    ad = rig.animation_data or rig.animation_data_create()
    act = bpy.data.actions[action]
    ad.action = act
    if hasattr(ad, "action_slot") and len(getattr(act, "slots", [])):
        ad.action_slot = act.slots[0]
    top = rig
    while top.parent:
        top = top.parent
    top.location = loc
    top.rotation_mode = "XYZ"
    top.rotation_euler = (top.rotation_euler.x, top.rotation_euler.y, math.radians(yaw_deg))
    bpy.context.scene.frame_set(frame)
    return top


def world(sun_dir=(18, 0, 200), sun_strength=4.2, haze_density=0.0):
    sc = bpy.context.scene
    w = bpy.data.worlds.new("sky")
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    # Generated on world = view direction; use normal for clean z
    nt.links.new(tc.outputs["Normal"], sep.inputs[0])
    mr = nt.nodes.new("ShaderNodeMapRange")
    # world Normal points back at the viewer, so z is flipped: 1 = straight up
    mr.inputs["From Min"].default_value = 1.0
    mr.inputs["From Max"].default_value = -1.0
    nt.links.new(sep.outputs["Z"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], ramp.inputs[0])
    cr = ramp.color_ramp
    stops = [(0.0, (0.55, 0.45, 0.62)), (0.47, (0.95, 0.62, 0.52)), (0.5, (1.0, 0.62, 0.30)),
             (0.545, (1.0, 0.76, 0.52)), (0.62, (0.60, 0.70, 0.95)), (0.74, (0.16, 0.36, 0.80)),
             (1.0, (0.04, 0.10, 0.32))]
    cr.elements[0].position = 0.0
    cr.elements[1].position = 1.0
    while len(cr.elements) < len(stops):
        cr.elements.new(0.3)
    for el, (pos, col) in zip(sorted(cr.elements, key=lambda e: e.position), stops):
        pass
    for i, (pos, col) in enumerate(stops):
        cr.elements[i].position = pos
    for i, (pos, col) in enumerate(stops):
        cr.elements[i].color = (*col, 1)
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = 1.0
    nt.links.new(bg.outputs[0], out.inputs["Surface"])
    # atmospheric haze
    if haze_density > 0:
        vol = nt.nodes.new("ShaderNodeVolumePrincipled")
        vol.inputs["Color"].default_value = (*HAZE, 1)
        vol.inputs["Density"].default_value = haze_density
        vol.inputs["Anisotropy"].default_value = 0.55
        nt.links.new(vol.outputs[0], out.inputs["Volume"])

    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    sc.collection.objects.link(sun)
    sun.rotation_euler = tuple(math.radians(a) for a in (90 - sun_dir[0], 0, sun_dir[2]))
    sun.data.energy = sun_strength
    sun.data.color = (1.0, 0.82, 0.62)
    sun.data.angle = math.radians(3)
    fill = bpy.data.objects.new("fill", bpy.data.lights.new("fill", "SUN"))
    sc.collection.objects.link(fill)
    fill.rotation_euler = (math.radians(60), 0, math.radians(sun_dir[2] + 160))
    fill.data.energy = 0.6
    fill.data.color = (0.55, 0.65, 1.0)
    fill.data.use_shadow = False
    return sun


def cloud_sea(z=-6.0, center=(0, 60), size=900, thick=7.0, seed=1):
    """Volumetric cloud deck under the islands."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(center[0], center[1], z - thick / 2))
    c = bpy.context.object
    c.name = "cloudsea"
    c.scale = (size, size, thick)
    m = bpy.data.materials.new("cloud")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    vol = nt.nodes.new("ShaderNodeVolumePrincipled")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (0.035, 0.035, 0.12)
    mp.inputs["Location"].default_value = (seed * 13.0, seed * 7.0, 0)
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 1.0
    noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.55
    # vertical falloff: dense at bottom, wispy top
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    hramp = nt.nodes.new("ShaderNodeMapRange")
    hramp.inputs["From Min"].default_value = z - thick
    hramp.inputs["From Max"].default_value = z
    hramp.inputs["To Min"].default_value = 0.0
    hramp.inputs["To Max"].default_value = 0.75
    nt.links.new(tc.outputs["Object"], mp.inputs[0])
    tcw = nt.nodes.new("ShaderNodeNewGeometry")
    nt.links.new(tcw.outputs["Position"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], hramp.inputs["Value"])
    nt.links.new(tcw.outputs["Position"], mp.inputs[0])
    nt.links.new(mp.outputs[0], noise.inputs["Vector"])
    add = nt.nodes.new("ShaderNodeMath"); add.operation = "ADD"
    nt.links.new(noise.outputs["Fac"], add.inputs[0])
    nt.links.new(hramp.outputs["Result"], add.inputs[1])
    # threshold: noise + height < 1.0 -> cloud
    dens = nt.nodes.new("ShaderNodeMapRange")
    dens.inputs["From Min"].default_value = 1.05
    dens.inputs["From Max"].default_value = 0.85
    dens.inputs["To Min"].default_value = 0.0
    dens.inputs["To Max"].default_value = 0.9
    nt.links.new(add.outputs[0], dens.inputs["Value"])
    nt.links.new(dens.outputs["Result"], vol.inputs["Density"])
    vol.inputs["Color"].default_value = (*CLOUD, 1)
    vol.inputs["Anisotropy"].default_value = 0.3
    nt.links.new(vol.outputs[0], out.inputs["Volume"])
    c.data.materials.append(m)
    return c


def scatter_islands(level_objs, count=9, seed=3, area=((-220, 220), (170, 420)), zr=(-6, 14), scale=(2.0, 3.5), avoid=None):
    """Clone level platforms into distant floating islands for depth."""
    random.seed(seed)
    pool = [o for o in level_objs if o.type == "MESH" and o.name.startswith(("platform_6x6", "platform_4x2", "pillar_2x2"))]
    tops = [o for o in pool if o.name.startswith("platform_6x6")]
    made = []
    for i in range(count):
        src = random.choice(tops)
        x = random.uniform(*area[0])
        y = random.uniform(*area[1])
        if avoid and avoid(x, y):
            continue
        s = random.uniform(*scale)
        z = random.uniform(*zr)
        dup = src.copy()
        dup.data = src.data
        bpy.context.scene.collection.objects.link(dup)
        dup.location = (x, y, z)
        dup.rotation_euler = (0, 0, random.uniform(0, math.pi))
        dup.scale = (s, s, s * random.uniform(0.8, 1.6))
        made.append(dup)
        # a hanging pillar under some
        if random.random() < 0.5:
            pil = next(o for o in pool if o.name.startswith("pillar_2x2"))
            p = pil.copy(); p.data = pil.data
            bpy.context.scene.collection.objects.link(p)
            p.location = (x + random.uniform(-2, 2) * s, y + random.uniform(-2, 2) * s, z - 8 * s * 0.6)
            p.scale = (s * 0.8, s * 0.8, s * 0.6)
            made.append(p)
    return made


def camera(loc, target, lens=28, shift_x=0.0, shift_y=0.0):
    sc = bpy.context.scene
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.collection.objects.link(cam)
    sc.camera = cam
    cam.location = loc
    d = Vector(target) - Vector(loc)
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = lens
    cam.data.clip_start = 0.1
    cam.data.clip_end = 3000
    cam.data.shift_x = shift_x
    cam.data.shift_y = shift_y
    return cam


def setup_render(w, h, transparent=False):
    sc = bpy.context.scene
    try:
        sc.render.engine = "BLENDER_EEVEE"
    except TypeError:
        sc.render.engine = "BLENDER_EEVEE_NEXT"
    f = 0.5 if PREVIEW else 2.0
    sc.render.resolution_x = int(w * f)
    sc.render.resolution_y = int(h * f)
    sc.render.resolution_percentage = 100
    ee = sc.eevee
    for k, v in dict(taa_render_samples=16 if PREVIEW else 128, volumetric_end=900.0, volumetric_start=0.5,
                     volumetric_tile_size="4" if PREVIEW else "2", volumetric_samples=64 if PREVIEW else 128,
                     use_volumetric_shadows=True, volumetric_shadow_samples=32,
                     use_shadows=True, use_raytracing=True, fast_gi_method="GLOBAL_ILLUMINATION",
                     use_fast_gi=True).items():
        try:
            setattr(ee, k, v)
        except Exception as e:
            print("skip eevee", k, e)
    sc.render.film_transparent = transparent
    vs = sc.view_settings
    try:
        vs.view_transform = "AgX"
        vs.look = "AgX - Medium High Contrast"
    except TypeError as e:
        print("look", e)
    vs.exposure = 0.15
    if transparent:
        sc.render.image_settings.file_format = "PNG"
        sc.render.image_settings.color_mode = "RGBA"
    else:
        sc.render.image_settings.file_format = "PNG"
        sc.render.image_settings.color_mode = "RGB"
        sc.render.image_settings.color_depth = "8"
        sc.render.image_settings.compression = 15


def render_sky(name):
    """Render the bare sky (everything hidden) as an EXR backdrop for compositing."""
    sc = bpy.context.scene
    hidden = [o for o in sc.objects if o.type != "LIGHT" and o.type != "CAMERA" and not o.hide_render]
    for o in hidden:
        o.hide_render = True
    fmt = sc.render.image_settings.file_format
    sc.render.image_settings.file_format = "OPEN_EXR"
    sc.render.film_transparent = False
    path = OUT + name + "_sky.exr"
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    for o in hidden:
        o.hide_render = False
    sc.render.image_settings.file_format = fmt
    sc.render.film_transparent = True
    return path


def render(name):
    sc = bpy.context.scene
    sc.render.filepath = OUT + name + ("_prev" if PREVIEW else "")
    bpy.ops.render.render(write_still=True)


def cloud_material():
    m = bpy.data.materials.get("puff")
    if m:
        return m
    m = bpy.data.materials.new("puff")
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (1.0, 0.93, 0.88, 1)
    b.inputs["Roughness"].default_value = 0.9
    for k, v in (("Subsurface Weight", 0.35), ("Sheen Weight", 0.6), ("Coat Weight", 0.0)):
        if k in b.inputs:
            b.inputs[k].default_value = v
    if "Subsurface Radius" in b.inputs:
        b.inputs["Subsurface Radius"].default_value = (1.0, 0.6, 0.4)
    if "Sheen Tint" in b.inputs:
        b.inputs["Sheen Tint"].default_value = (1.0, 0.8, 0.7, 1)
    return m


def puff(x, y, z, s, rnd):
    """One cumulus cluster made of overlapping squashed spheres."""
    mat = cloud_material()
    n = rnd.randint(5, 9)
    for i in range(n):
        r = s * rnd.uniform(0.45, 1.0)
        ox = rnd.uniform(-1.6, 1.6) * s
        oy = rnd.uniform(-1.0, 1.0) * s
        oz = rnd.uniform(-0.2, 0.5) * s - (abs(ox) / (1.6 * s)) * 0.5 * s
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=r, location=(x + ox, y + oy, z + oz))
        o = bpy.context.object
        o.scale = (1.0, 1.0, 0.72)
        bpy.ops.object.shade_smooth()
        o.data.materials.append(mat)


def cloud_field(z=-9.0, seed=5, area=((-260, 260), (-60, 520)), count=170, keep_clear=None):
    rnd = random.Random(seed)
    for i in range(count):
        x = rnd.uniform(*area[0])
        y = rnd.uniform(*area[1])
        if keep_clear and keep_clear(x, y):
            continue
        dist = max(1.0, y + 40)
        s = rnd.uniform(2.5, 5.0) * (0.6 + dist / 160)
        puff(x, y, z + rnd.uniform(-1.5, 1.5) - dist * 0.02, s, rnd)
    # a few big towers far out
    for i in range(10):
        x = rnd.uniform(-300, 300)
        y = rnd.uniform(260, 600)
        puff(x, y, z + rnd.uniform(4, 18), rnd.uniform(14, 26), rnd)


def compositor(mist_start=12, mist_depth=260, haze=HAZE, haze_max=0.82, paint=0, bloom=0.35, sky=None):
    sc = bpy.context.scene
    vl = sc.view_layers[0]
    vl.use_pass_mist = True
    ms = sc.world.mist_settings
    ms.start = mist_start
    ms.depth = mist_depth
    ms.falloff = "QUADRATIC"
    t = bpy.data.node_groups.new("comp", "CompositorNodeTree")
    sc.compositing_node_group = t
    t.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    rl = t.nodes.new("CompositorNodeRLayers")
    out = t.nodes.new("NodeGroupOutput")
    mix = t.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mr = t.nodes.new("ShaderNodeMapRange")
    mr.inputs["To Max"].default_value = haze_max
    t.links.new(rl.outputs["Mist"], mr.inputs["Value"])
    mul = t.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"
    t.links.new(mr.outputs["Result"], mul.inputs[0])
    t.links.new(rl.outputs["Alpha"], mul.inputs[1])
    t.links.new(mul.outputs[0], mix.inputs[0])
    t.links.new(rl.outputs["Image"], mix.inputs[6])
    mix.inputs[7].default_value = (*haze, 1)
    cur = mix.outputs[2]
    if sky:
        img = t.nodes.new("CompositorNodeImage")
        img.image = bpy.data.images.load(sky)
        ao = t.nodes.new("CompositorNodeAlphaOver")
        print("AO inputs", [i.name for i in ao.inputs])
        t.links.new(img.outputs["Image"], ao.inputs[0])
        t.links.new(cur, ao.inputs[1])
        cur = ao.outputs["Image"]
    if paint:
        k = t.nodes.new("CompositorNodeKuwahara")
        k.inputs["Size"].default_value = paint
        try:
            k.inputs["Type"].default_value = "Anisotropic"
        except Exception as e:
            print("kuw type", e)
        t.links.new(cur, k.inputs["Image"])
        cur = k.outputs["Image"]
    if bloom:
        g = t.nodes.new("CompositorNodeGlare")
        try:
            g.inputs["Type"].default_value = "Bloom"
        except Exception as e:
            print("glare type", e)
        g.inputs["Threshold"].default_value = 0.85
        g.inputs["Strength"].default_value = bloom
        g.inputs["Size"].default_value = 0.6
        t.links.new(cur, g.inputs["Image"])
        cur = g.outputs["Image"]
    t.links.new(cur, out.inputs[0])


def golden_level1(cloud_z=-9.0, islands=False, drop_names=(), keep_y=None):
    objs = load_level("level-1", drop=("cone_green",))
    world()
    cloud_field(z=cloud_z)
    if islands:
        scatter_islands(objs, avoid=lambda x, y: abs(x) < 14 and y < 110)
    for o in list(bpy.data.objects):
        if o.name in drop_names or (keep_y and o.type == "MESH" and o.name != "puff" and not o.name.startswith("Sphere")
                                    and o.data.materials and o.data.materials[0].name != "puff"
                                    and not (keep_y[0] <= o.matrix_world.translation.y <= keep_y[1])):
            bpy.data.objects.remove(o)
    return objs


def finish(name, w=1600, h=900, **comp):
    setup_render(w, h)
    sky = render_sky(name)
    compositor(paint=PAINT, sky=sky, **comp)
    render(name)


# ---------------------------------------------------------------- shots
FRONT_RAIL = [f"railing_straight_single_green.0{i}" for i in (1, 2, 3, 4, 5)]

if SHOT == "title":
    reset()
    golden_level1(drop_names=FRONT_RAIL)
    load_character("knight", "Idle_A", 12, (0.4, -0.6, 2.0), 8)
    camera((-11.0, -12.0, 7.0), (-1.5, 12.0, 4.4), lens=30)
    finish("title", haze_max=0.62, mist_depth=340)

elif SHOT == "play":
    # third-person gameplay view: knight running onto the blue deck
    reset()
    golden_level1(drop_names=["star_yellow.01", "star_yellow.02", "star_yellow.03", "platform_2x2x4_blue.01"])
    load_character("knight", "Running_A", 6, (0.4, 17.4, 3.0), 182)
    camera((1.8, 5.0, 10.2), (0.0, 24.0, 5.0), lens=28)
    finish("play", haze_max=0.62, mist_depth=340)

elif SHOT == "complete":
    # the knight leaps for joy under the finish arch
    reset()
    golden_level1()
    load_character("knight", "Jump_Full_Long", 16, (0.0, 66.0, 11.0), 20)
    camera((-6.5, 56.0, 12.0), (-1.85, 68.5, 13.4), lens=32)
    finish("complete", haze_max=0.62, mist_depth=340)

elif SHOT.startswith("select-"):
    who = SHOT.split("-", 1)[1]
    reset()
    golden_level1(keep_y=(55.5, 61.5))
    rnd = random.Random(11)
    for i in range(46):
        puff(rnd.uniform(-90, -8), rnd.uniform(20, 100), rnd.uniform(-2, 3.5), rnd.uniform(2.2, 4.5), rnd)
    load_character(who, "Idle_A", 20, (0.6, 58.6, 7.0), 60)
    camera((11.5, 59.2, 9.6), (0.0, 55.6, 7.9), lens=34)
    finish("select-" + who, haze_max=0.62, mist_depth=340)

elif SHOT.startswith("level-"):
    n = SHOT
    reset()
    load_level(n)
    world()
    views = {
        "level-1": ((-18, -14, 18), (0, 28, 3), 26, -9),
        "level-2": ((-24, 6, 20), (2, 52, 0), 30, -5),
        "level-3": ((-28, -16, 28), (0, 24, 7), 28, -6),
    }
    loc, tgt, lens, cz = views[n]
    if n != "level-2":
        cloud_field(z=cz, count=120)
    camera(loc, tgt, lens=lens)
    finish("thumb-" + n, 960, 600, haze_max=0.5, mist_depth=420)
