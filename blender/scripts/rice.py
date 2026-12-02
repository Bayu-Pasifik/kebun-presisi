"""Rumpun padi: 5 tahap x 3 variasi x 2 LOD (docs/BLENDER.md 6.2).

Objek: rice_v{1..3}_s{1..5}_lod{0,1}. Origin di dasar tengah rumpun.
Warna di-bake ke vertex color (gradasi pangkal -> ujung), jadi satu material untuk semua.
Jalankan: exec(open(r"D:/Coding/Web/kebun-presisi/blender/scripts/common.py").read()); exec(open(r".../rice.py").read())
"""

# Parameter per tahap (tinggi dalam meter, sesuai BLENDER.md)
STAGES = {
    1: dict(h=0.25, tillers=6, leaves=2, bend=(0.35, 0.7), tilt=(0.10, 0.28), panicles=0,
            base="#5E9E2E", tip="#7CC242", width=0.014),
    2: dict(h=0.50, tillers=10, leaves=3, bend=(0.45, 0.9), tilt=(0.10, 0.32), panicles=0,
            base="#3F8F2E", tip="#6DB83A", width=0.017),
    3: dict(h=0.80, tillers=12, leaves=3, bend=(0.5, 1.0), tilt=(0.10, 0.34), panicles=6,
            base="#2F7A24", tip="#4FA033", width=0.019, pan_col="#8FB34D", pan_len=0.13, pan_grains=9, pan_droop=0.35),
    4: dict(h=0.95, tillers=14, leaves=3, bend=(0.6, 1.15), tilt=(0.10, 0.36), panicles=9,
            base="#4A8A2A", tip="#A9B848", width=0.019, pan_col="#B8C04A", pan_len=0.20, pan_grains=14, pan_droop=0.9),
    5: dict(h=1.00, tillers=14, leaves=3, bend=(0.7, 1.3), tilt=(0.10, 0.38), panicles=10,
            base="#7E8A33", tip="#C9B24A", width=0.018, pan_col="#D9A93A", pan_len=0.24, pan_grains=16, pan_droop=1.35),
}

LOD1_TILLERS = 7
# Radius kanopi per tahap (m): rumpun sedikit saling tumpang agar lahan tampak rapat
RADIUS = {1: 0.18, 2: 0.28, 3: 0.34, 4: 0.38, 5: 0.40}


def build_leaf(bm, col_layer, rng, origin, yaw, length, width, tilt0, bend, segs,
               c_base, c_tip, fold=True):
    """Daun melengkung berlipit tulang daun; lebar menyempit ke ujung."""
    out = Vector((math.cos(yaw), math.sin(yaw), 0))
    side = Vector((-out.y, out.x, 0))
    pos = Vector(origin)
    step = length / segs
    rows = []
    jitter = (rng.random() - 0.5) * 0.12
    for i in range(segs + 1):
        t = i / segs
        th = tilt0 + bend * (t ** 1.5)
        d = Vector((out.x * math.sin(th), out.y * math.sin(th), math.cos(th)))
        n = side.cross(d).normalized()
        w = width * ((1 - t ** 1.9) ** 0.85) * (0.55 + 0.45 * min(1.0, t * 7))
        hw = w * 0.5
        left = pos - side * hw
        right = pos + side * hw
        verts = [left, pos + n * (hw * 0.45), right] if fold else [left, right]
        col = lerp_col(c_base, c_tip, min(1.0, t * 1.15))
        col = tuple(min(1.0, max(0.0, col[k] * (1 + jitter))) if k < 3 else 1.0 for k in range(4))
        rows.append(([bm.verts.new(v) for v in verts], col, t))
        pos = pos + d * step
    for i in range(segs):
        a, b = rows[i], rows[i + 1]
        for k in range(len(a[0]) - 1):
            f = bm.faces.new((a[0][k], a[0][k + 1], b[0][k + 1], b[0][k]))
            f.smooth = True
            for loop in f.loops:
                src = a if loop.vert in a[0] else b
                loop[col_layer] = src[1]
    return pos, d


def build_panicle(bm, col_layer, rng, origin, yaw, p, droop):
    """Malai: tangkai melengkung + bulir bipiramida (bipyramid, 8 segitiga)."""
    out = Vector((math.cos(yaw), math.sin(yaw), 0))
    L = p["pan_len"] * (0.85 + rng.random() * 0.3)
    segs = 5
    pts = []
    pos = Vector(origin)
    for i in range(segs + 1):
        t = i / segs
        th = 0.12 + droop * (t ** 1.3)
        d = Vector((out.x * math.sin(th), out.y * math.sin(th), math.cos(th)))
        pts.append((pos.copy(), d))
        pos = pos + d * (L / segs)
    col_stem = hex_linear("#8FAE45")
    r = 0.0035
    # tangkai: prisma segitiga
    ring_prev = None
    for i, (pp, d) in enumerate(pts):
        s = out.cross(d).normalized() if out.cross(d).length > 1e-6 else Vector((0, 1, 0))
        n = s.cross(d).normalized()
        taper = 1.0 - 0.5 * (i / segs)
        ring = [bm.verts.new(pp + (s * math.cos(a) + n * math.sin(a)) * r * taper)
                for a in (0, 2.094, 4.189)]
        if ring_prev:
            for k in range(3):
                f = bm.faces.new((ring_prev[k], ring_prev[(k + 1) % 3], ring[(k + 1) % 3], ring[k]))
                for loop in f.loops:
                    loop[col_layer] = col_stem
        ring_prev = ring
    # bulir di 60% bagian ujung tangkai
    col_g = hex_linear(p["pan_col"])
    gl, gw = 0.019, 0.0085
    ng = p["pan_grains"]
    for g in range(ng):
        t = 0.38 + 0.62 * (g / max(1, ng - 1))
        idx = min(segs - 1, int(t * segs))
        pp, d = pts[idx]
        pp = pp.lerp(pts[idx + 1][0], t * segs - idx)
        ang = g * 2.39996  # sudut emas
        s = out.cross(d).normalized() if out.cross(d).length > 1e-6 else Vector((0, 1, 0))
        n = s.cross(d).normalized()
        lat = (s * math.cos(ang) + n * math.sin(ang))
        center = pp + lat * 0.010
        axis = (d * 0.8 + lat * 0.45 - Vector((0, 0, 0.35 * (droop / 1.4)))).normalized()
        u = axis.cross(Vector((0, 0, 1)))
        u = u.normalized() if u.length > 1e-6 else Vector((1, 0, 0))
        v = axis.cross(u).normalized()
        tip_a = bm.verts.new(center + axis * gl * 0.5)
        tip_b = bm.verts.new(center - axis * gl * 0.5)
        mid = [bm.verts.new(center + (u * math.cos(a) + v * math.sin(a)) * gw * 0.5) for a in (0, 1.5708, 3.1416, 4.7124)]
        for k in range(4):
            for tip in (tip_a, tip_b):
                f = bm.faces.new((tip, mid[k], mid[(k + 1) % 4]) if tip is tip_a else (tip, mid[(k + 1) % 4], mid[k]))
                for loop in f.loops:
                    loop[col_layer] = col_g


def build_clump(name, stage, variant, lod, collection, material):
    p = STAGES[stage]
    rng = random.Random(stage * 100 + variant * 7 + lod * 1000)
    bm = bmesh.new()
    col_layer = bm.loops.layers.color.new("Col")
    c_base, c_tip = hex_linear(p["base"]), hex_linear(p["tip"])
    n_t = p["tillers"] if lod == 0 else LOD1_TILLERS
    leaves = p["leaves"] if lod == 0 else 1
    segs = 5 if lod == 0 else 3
    fold = lod == 0
    H = p["h"]
    tops = []
    for t in range(n_t):
        yaw = (t / n_t) * math.tau + rng.random() * 0.5
        r0 = 0.008 + rng.random() * 0.03
        origin = (math.cos(yaw) * r0, math.sin(yaw) * r0, 0.0)
        tilt0 = p["tilt"][0] + rng.random() * (p["tilt"][1] - p["tilt"][0])
        for l in range(leaves):
            frac = 1.0 - l * 0.22 - rng.random() * 0.08
            length = H * 1.05 * frac * (0.9 + rng.random() * 0.2)
            bend = p["bend"][0] + rng.random() * (p["bend"][1] - p["bend"][0]) + l * 0.12
            wob = (rng.random() - 0.5) * 0.5
            end, _ = build_leaf(bm, col_layer, rng, origin, yaw + wob + l * 0.35, length,
                                p["width"] * (1.0 if lod == 0 else 1.6), tilt0 + l * 0.05, bend, segs,
                                c_base, c_tip, fold)
        tops.append((origin, yaw, tilt0))
    # malai
    n_p = p.get("panicles", 0)
    if n_p:
        if lod == 0:
            for k in range(n_p):
                origin, yaw, tilt0 = tops[k % len(tops)]
                base = Vector(origin) + Vector((0, 0, H * 0.58 + rng.random() * H * 0.1))
                base += Vector((math.cos(yaw), math.sin(yaw), 0)) * 0.02
                build_panicle(bm, col_layer, rng, base, yaw + rng.random() * 0.4, p, p["pan_droop"])
        else:
            col = hex_linear(p["pan_col"])
            for k in range(min(n_p, 4)):
                origin, yaw, _ = tops[k % len(tops)]
                out = Vector((math.cos(yaw), math.sin(yaw), 0))
                a = Vector(origin) + Vector((0, 0, H * 0.7))
                b = a + out * (0.07 + p["pan_droop"] * 0.05) + Vector((0, 0, p["pan_len"] * (1 - 0.3 * p["pan_droop"])))
                c = a + out * (0.12 + p["pan_droop"] * 0.08) - Vector((0, 0, 0.04 * p["pan_droop"]))
                vs = [bm.verts.new(x) for x in (a + Vector((0.01, 0, 0)), a - Vector((0.01, 0, 0)), b + Vector((0, 0.012, 0)), b - Vector((0, 0.012, 0)), c)]
                for tri in ((0, 1, 2), (1, 3, 2), (2, 3, 4)):
                    f = bm.faces.new([vs[i] for i in tri])
                    for loop in f.loops:
                        loop[col_layer] = col
    # skala agar tinggi akhir = H persis dan radius sesuai target (kerapatan kanopi)
    zmax = max(v.co.z for v in bm.verts)
    rmax = max(math.hypot(v.co.x, v.co.y) for v in bm.verts)
    if zmax > 1e-6 and rmax > 1e-6:
        sxy = RADIUS[stage] / rmax
        bmesh.ops.scale(bm, vec=(sxy, sxy, H / zmax), verts=bm.verts[:])
    # UV sederhana (planar XZ) agar lolos QA UV
    uv = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        for loop in f.loops:
            loop[uv].uv = (loop.vert.co.x * 2 + 0.5, loop.vert.co.z)
    return object_from_bmesh(name, bm, collection, material, smooth=True)


col = clear_collection("rice")
mat = pbr_material("rice_leaf", color=(1, 1, 1, 1), roughness=0.55, vertex_color=True)
mat.use_backface_culling = False
objs = []
for variant in (1, 2, 3):
    for stage in (1, 2, 3, 4, 5):
        for lod in (0, 1):
            objs.append(build_clump(f"rice_v{variant}_s{stage}_lod{lod}", stage, variant, lod, col, mat))

report = {o.name: len(o.data.polygons) for o in objs}
print("TRIS", report)
res = export_glb(objs, PROJECT + "/exports/rice.glb")
print("EXPORT", res)
