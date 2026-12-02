"""Pompa air, sensor tanah, stasiun cuaca, gubuk tani, pohon kelapa (BLENDER.md 6.5, 6.6, 6.8).

Depan = -Y di Blender. Pohon kelapa dibagi per material (batang, pelepah, buah)
karena di three.js tiap bagian dipakai sebagai InstancedMesh terpisah.
"""

P = {}


def pmats():
    P["red"] = pbr_material("paint_red", hex_linear("#C62828"), 0.45, 0.15)
    P["steel"] = pbr_material("steel", hex_linear("#aab0b6"), 0.42, 0.65)
    P["dark"] = pbr_material("steel_dark", hex_linear("#3d4146"), 0.5, 0.45)
    P["rubber"] = pbr_material("rubber", hex_linear("#161616"), 0.95, 0.0)
    P["white"] = pbr_material("plastic_white", hex_linear("#F3F3EE"), 0.45, 0.0)
    P["galv"] = pbr_material("galvanized_steel", hex_linear("#c4c8cc"), 0.5, 0.6)
    P["solar"] = pbr_material("solar_cell", hex_linear("#1f3a6b"), 0.25, 0.4)
    P["led"] = pbr_material("led_emissive", hex_linear("#6CFF9A"), 0.3, 0.0,
                            emissive=hex_linear("#6CFF9A"), emissive_strength=4.0)
    P["wood"] = pbr_material("wood_plank", hex_linear("#a67c52"), 0.85, 0.0)
    P["bamboo"] = pbr_material("bamboo", hex_linear("#c9b06a"), 0.7, 0.0)
    P["zinc"] = pbr_material("zinc_roof", hex_linear("#b9bfc4"), 0.4, 0.7)
    P["thatch"] = pbr_material("thatch", hex_linear("#8d6e3f"), 0.95, 0.0)
    P["sack"] = pbr_material("sack_cloth", hex_linear("#d8c9a0"), 0.95, 0.0)
    P["bark"] = pbr_material("coconut_bark", hex_linear("#6b5036"), 0.95, 0.0)
    P["leaf"] = pbr_material("coconut_leaf", (1, 1, 1, 1), 0.65, 0.0, vertex_color=True)
    P["leaf"].use_backface_culling = False
    P["nut"] = pbr_material("coconut_nut", hex_linear("#7b8f3a"), 0.7, 0.0)


def build_pump(col):
    root = make_empty("water_pump", col, kind="ARROWS", size=0.4)
    ml = [P["red"], P["steel"], P["dark"], P["rubber"]]
    bm = bmesh.new()
    for sx in (-1, 1):  # rangka tabung
        for sy in (-1, 1):
            rbox(bm, (0.04, 0.04, 0.5), (sx * 0.36, sy * 0.2, 0.28), 0.008, 1, 0)
        rbox(bm, (0.04, 0.5, 0.04), (sx * 0.36, 0, 0.52), 0.008, 1, 0)
        rbox(bm, (0.04, 0.5, 0.04), (sx * 0.36, 0, 0.04), 0.008, 1, 0)
    for sy in (-1, 1):
        rbox(bm, (0.76, 0.04, 0.04), (0, sy * 0.2, 0.52), 0.008, 1, 0)
        rbox(bm, (0.76, 0.04, 0.04), (0, sy * 0.2, 0.04), 0.008, 1, 0)
    rbox(bm, (0.74, 0.44, 0.04), (0, 0, 0.08), 0.008, 1, 2)  # alas
    make_part("pump_body", bm, col, ml, parent=root)

    bm = bmesh.new()
    rbox(bm, (0.34, 0.3, 0.32), (-0.18, 0, 0.3), 0.05, 3, 2)  # blok mesin
    cyl(bm, 0.08, 0.08, 0.18, (-0.18, 0, 0.52), "Z", 14, 1)  # kepala silinder
    for i in range(5):
        cyl(bm, 0.11, 0.11, 0.012, (-0.18, 0, 0.44 + i * 0.03), "Z", 18, 1)  # sirip
    cyl(bm, 0.07, 0.07, 0.1, (-0.18, -0.16, 0.34), "Y", 14, 1)  # tutup tangki
    rbox(bm, (0.2, 0.12, 0.14), (-0.18, 0.1, 0.5), 0.03, 2, 0)  # tangki
    make_part("pump_engine", bm, col, ml, parent=root)

    bm = bmesh.new()
    cyl(bm, 0.2, 0.2, 0.16, (0.22, 0, 0.3), "Y", 28, 1)  # rumah pompa (volute)
    cyl(bm, 0.07, 0.07, 0.25, (0.22, -0.2, 0.3), "Y", 14, 1)  # inlet
    cyl(bm, 0.06, 0.06, 0.25, (0.22, 0, 0.55), "Z", 14, 1)  # outlet atas
    for k in range(8):  # baut
        a = k / 8 * math.tau
        cyl(bm, 0.015, 0.015, 0.2, (0.22 + math.cos(a) * 0.16, 0, 0.3 + math.sin(a) * 0.16), "Y", 6, 2)
    make_part("pump_housing", bm, col, ml, parent=root)

    bm = bmesh.new()
    cyl(bm, 0.07, 0.07, 0.05, (0, 0, 0), "Y", 14, 2)
    tube(bm, [(0, -0.03, 0), (0, -0.15, 0.04), (0.05, -0.22, 0.1)], 0.01, 6, 3)
    rbox(bm, (0.08, 0.02, 0.05), (0.05, -0.23, 0.11), 0.005, 1, 3)
    make_part("pump_pullstart", bm, col, ml, (-0.18, -0.2, 0.3), root)

    def hose(name, start, ang0, loops=3, radius=0.34, length_pts=120):
        bm = bmesh.new()
        pts = []
        for i in range(length_pts):
            t = i / (length_pts - 1)
            a = ang0 + t * loops * math.tau
            rr = radius * (0.75 + 0.25 * t)
            pts.append((math.cos(a) * rr, math.sin(a) * rr, 0.05 + 0.04 * math.sin(a * 2)))
        tube(bm, pts, 0.035, 8, 3)
        return make_part(name, bm, col, ml, start, root)

    hose("pump_hose_in", (0.22 + 0.0, -1.0, 0.0), 0.0)
    hose("pump_hose_out", (1.1, 0.5, 0.0), 1.5)
    make_empty("attach_inlet", col, (0.22, -0.34, 0.3), root)
    make_empty("attach_outlet", col, (0.22, 0, 0.68), root)
    return root


def build_sensor(col):
    root = make_empty("soil_sensor", col, kind="ARROWS", size=0.3)
    ml = [P["galv"], P["white"], P["solar"], P["dark"]]
    bm = bmesh.new()
    cyl(bm, 0.025, 0.03, 0.8, (0, 0, 0.4), "Z", 14, 0)  # tiang
    cyl(bm, 0.012, 0.004, 0.35, (0.0, 0, -0.17), "Z", 8, 0)  # probe tanah
    rbox(bm, (0.14, 0.08, 0.12), (0, -0.03, 0.62), 0.015, 2, 1)  # kotak elektronik
    cyl(bm, 0.006, 0.006, 0.35, (0.05, 0.02, 0.95), "Z", 6, 3)  # antena
    sphere(bm, 0.012, (0.05, 0.02, 1.13), 8, 6, 3)
    # panel surya miring dengan sel
    pan = rbox(bm, (0.3, 0.2, 0.015), (0, 0.04, 0.82), 0.004, 1, 3)
    rotate_verts(bm, pan, -0.5, "X", (0, 0.04, 0.82))
    for i in range(3):
        for j in range(2):
            v = rbox(bm, (0.085, 0.085, 0.004), (-0.1 + i * 0.1, 0.04 + (j - 0.5) * 0.09 * math.cos(0.5), 0.826 + (j - 0.5) * -0.09 * math.sin(0.5)), 0.001, 1, 2)
            rotate_verts(bm, v, -0.5, "X", (-0.1 + i * 0.1, 0.04 + (j - 0.5) * 0.09 * math.cos(0.5), 0.826 + (j - 0.5) * -0.09 * math.sin(0.5)))
    make_part("sensor_body", bm, col, ml, parent=root)
    bm = bmesh.new()
    sphere(bm, 0.02, (0, 0, 0), 10, 8, 0)
    make_part("sensor_led", bm, col, [P["led"]], (0, -0.08, 0.66), root)
    make_empty("attach_led", col, (0, -0.08, 0.66), root)
    return root


def build_weather(col):
    root = make_empty("weather_station", col, kind="ARROWS", size=0.5)
    ml = [P["galv"], P["white"], P["solar"], P["dark"], P["steel"]]
    bm = bmesh.new()
    cyl(bm, 0.05, 0.035, 3.0, (0, 0, 1.5), "Z", 16, 0)  # tiang
    for k in range(3):  # tali penahan
        a = k / 3 * math.tau
        tube(bm, [(0, 0, 2.6), (math.cos(a) * 1.4, math.sin(a) * 1.4, 0.02)], 0.006, 5, 4, cap=False)
        cyl(bm, 0.03, 0.03, 0.1, (math.cos(a) * 1.4, math.sin(a) * 1.4, 0.05), "Z", 8, 4)
    rbox(bm, (0.4, 0.22, 0.5), (0, -0.2, 1.3), 0.03, 2, 1)  # kotak peralatan
    pan = rbox(bm, (0.7, 0.45, 0.03), (0.0, 0.3, 2.35), 0.008, 1, 2)
    rotate_verts(bm, pan, 0.55, "X", (0, 0.3, 2.35))
    # rain gauge: corong + badan
    cyl(bm, 0.11, 0.11, 0.3, (0.45, -0.35, 1.0), "Z", 20, 1)
    cyl(bm, 0.14, 0.05, 0.1, (0.45, -0.35, 1.2), "Z", 20, 1)
    rbox(bm, (0.04, 0.3, 0.04), (0.2, -0.2, 1.0), 0.005, 1, 3)
    # wind vane
    tube(bm, [(0, 0, 3.0), (0, 0, 3.12)], 0.012, 8, 3)
    rbox(bm, (0.01, 0.5, 0.01), (0, 0, 3.1), 0.002, 1, 3)
    rbox(bm, (0.01, 0.16, 0.14), (0, 0.28, 3.1), 0.002, 1, 3)
    cone = cyl(bm, 0.0, 0.035, 0.12, (0, -0.28, 3.1), "Y", 8, 3)
    make_part("weather_body", bm, col, ml, parent=root)
    # anemometer cups (berputar; origin di sumbunya)
    bm = bmesh.new()
    cyl(bm, 0.02, 0.02, 0.1, (0, 0, 0), "Z", 8, 3)
    for k in range(3):
        a = k / 3 * math.tau
        x, y = math.cos(a) * 0.16, math.sin(a) * 0.16
        rbox(bm, (0.16, 0.01, 0.01), (x / 2, y / 2, 0), 0.001, 1, 3)
        # tangan ke luar
        vs = rbox(bm, (0.16, 0.01, 0.01), (0.08, 0, 0), 0.001, 1, 3)
        rotate_verts(bm, vs, a, "Z")
        s = sphere(bm, 0.05, (x, y, 0.0), 12, 8, 1, (1, 1, 1))
        # belahan: buang separuh bola agar jadi cangkir
        hv = [v for v in s if (v.co.x - x) * -math.sin(a) + (v.co.y - y) * math.cos(a) > 0.001]
        bmesh.ops.delete(bm, geom=list({f for v in hv if v.is_valid for f in v.link_faces}), context="FACES")
    make_part("anemometer_cups", bm, col, ml, (0, 0, 2.95), root)
    make_empty("attach_led", col, (0, -0.2, 1.62), root)
    return root


def build_hut(col):
    root = make_empty("farm_hut", col, kind="ARROWS", size=0.6)
    ml = [P["wood"], P["bamboo"], P["zinc"], P["thatch"], P["sack"]]
    bm = bmesh.new()
    W, D, H = 4.0, 3.0, 2.3
    # tiang bambu
    for sx in (-1, 1):
        for sy in (-1, 1):
            tube(bm, [(sx * W / 2, sy * D / 2, 0), (sx * W / 2, sy * D / 2, H + 0.2)], 0.07, 10, 1)
    # lantai panggung
    rbox(bm, (W + 0.2, D + 0.2, 0.1), (0, 0, 0.55), 0.01, 1, 0)
    for i in range(14):
        rbox(bm, (W + 0.2, 0.2, 0.035), (0, -D / 2 + 0.1 + i * 0.2, 0.62), 0.004, 1, 0)
    # dinding anyaman (belakang + samping)
    for i in range(20):
        rbox(bm, (0.035, D, 1.5), (-W / 2 + 0.1 + i * 0.2, 0, 1.4 + 0.0), 0.004, 1, 1) if False else None
    for i in range(20):
        rbox(bm, (0.17, 0.03, 1.4), (-W / 2 + 0.1 + i * 0.2, D / 2 - 0.02, 1.35), 0.004, 1, 1)
    for sx in (-1, 1):
        for i in range(14):
            rbox(bm, (0.03, 0.17, 1.4), (sx * (W / 2 - 0.02), -D / 2 + 0.1 + i * 0.2, 1.35), 0.004, 1, 1)
    for k in range(5):  # palang anyaman horizontal
        rbox(bm, (W, 0.02, 0.03), (0, D / 2 - 0.045, 0.8 + k * 0.28), 0.003, 1, 0)
    # atap seng bergelombang (dua sisi)
    for side in (-1, 1):
        pitch = 0.5 * side
        for i in range(34):
            x = -W / 2 - 0.3 + i * (W + 0.6) / 33
            v = rbox(bm, (0.12, D / 2 + 0.7, 0.03), (x, side * (D / 4 + 0.15), H + 0.55), 0.006, 1, 2)
            rotate_verts(bm, v, -pitch, "X", (x, 0, H + 0.95))
    rbox(bm, (W + 0.7, 0.1, 0.1), (0, 0, H + 0.95), 0.015, 1, 3)  # bubungan
    # tangga kecil + teras
    for i in range(3):
        rbox(bm, (1.0, 0.25, 0.05), (1.0, -D / 2 - 0.3 - i * 0.25, 0.45 - i * 0.18), 0.005, 1, 0)
    hut = make_part("farm_hut", bm, col, ml, parent=root)
    # karung & peti kecil
    bm = bmesh.new()
    for i, (x, y, z) in enumerate([(2.5, -0.9, 0.2), (2.8, -0.5, 0.2), (2.6, -0.2, 0.2), (2.65, -0.65, 0.55)]):
        s = sphere(bm, 0.28, (x, y, z), 12, 8, 0, (0.9, 0.7, 1.0))
    make_part("sacks_pile", bm, col, [P["sack"]], parent=root)
    return root


def build_coconut(col, variant):
    rng = random.Random(variant * 17)
    root = make_empty(f"coconut_tree_v{variant}", col, kind="ARROWS", size=0.5)
    H = 12 + variant * 1.2
    lean = 0.9 + variant * 0.5
    pts, radii = [], []
    N = 22
    for i in range(N + 1):
        t = i / N
        x = lean * t * t * 1.6 * (1 if variant != 2 else -1)
        y = 0.4 * math.sin(t * 2.0 + variant) * t
        pts.append((x, y, t * H))
        radii.append(0.34 - 0.17 * t + (0.05 * (1 - t) if i < 3 else 0))
    bm = bmesh.new()
    tube(bm, pts, radii, 10, 0, wobble=lambda i, k: 0.07 if i % 2 == 0 else -0.02)
    trunk = make_part(f"coconut_v{variant}_trunk", bm, col, [P["bark"]], parent=root)
    top = Vector(pts[-1])

    # pelepah: rachis melengkung + anak daun
    bm = bmesh.new()
    cl = bm.loops.layers.color.new("Col")
    c_base, c_tip = hex_linear("#2F6F24"), hex_linear("#6FB43A")
    FR = 13
    for f in range(FR):
        yaw = f / FR * math.tau + rng.random() * 0.3
        up = 0.15 + rng.random() * 0.55
        L = 4.6 + rng.random() * 1.2
        out = Vector((math.cos(yaw), math.sin(yaw), 0))
        rach = []
        for s in range(9):
            t = s / 8
            p = top + out * (t * L * (1 - 0.25 * up)) + Vector((0, 0, t * 1.2 * up * 2 - t * t * L * 0.52))
            rach.append(p)
        # tulang pelepah (prisma segitiga kecil)
        tube(bm, rach, [0.045 * (1 - 0.7 * i / 8) for i in range(9)], 4, 0, cap=False)
        # anak daun
        for s in range(1, 9):
            p, nxt = rach[s], rach[min(8, s + 1)]
            d = (nxt - rach[s - 1]).normalized()
            side = d.cross(Vector((0, 0, 1))).normalized()
            LL = 1.15 * (1 - 0.55 * s / 8) * (0.9 + rng.random() * 0.2)
            for sgn in (-1, 1):
                for j in range(2):
                    base = p + d * (j * 0.12)
                    tipv = base + side * sgn * LL + d * 0.28 - Vector((0, 0, 0.45 * LL))
                    w = 0.07
                    v0 = bm.verts.new(base - d * w)
                    v1 = bm.verts.new(base + d * w)
                    v2 = bm.verts.new(tipv)
                    face = bm.faces.new((v0, v1, v2))
                    for loop in face.loops:
                        loop[cl] = c_base if loop.vert in (v0, v1) else c_tip
    leaves = make_part(f"coconut_v{variant}_fronds", bm, col, [P["leaf"]], parent=root)
    # buah kelapa
    bm = bmesh.new()
    for k in range(6):
        a = k / 6 * math.tau
        sphere(bm, 0.17, top + Vector((math.cos(a) * 0.3, math.sin(a) * 0.3, -0.3 - (k % 2) * 0.1)), 10, 7, 0, (1, 1, 1.15))
    nuts = make_part(f"coconut_v{variant}_nuts", bm, col, [P["nut"]], parent=root)
    return root


pmats()
jobs = [
    ("water_pump", build_pump, "pump"),
    ("soil_sensor", build_sensor, "sensor"),
    ("weather_station", build_weather, "weather"),
    ("farm_hut", build_hut, "hut"),
]
for nm, fn, fname in jobs:
    col = clear_collection(nm)
    root = fn(col)
    kids = world_children(root)
    print(nm, "TRIS", tri_count(kids), "objects", len(kids))
    export_glb(kids, PROJECT + f"/exports/{fname}.glb")

col = clear_collection("coconut")
roots = [build_coconut(col, v) for v in (1, 2, 3)]
kids = [k for r in roots for k in world_children(r)]
print("coconut TRIS", tri_count(kids), "objects", len(kids))
export_glb(kids, PROJECT + "/exports/coconut.glb")
