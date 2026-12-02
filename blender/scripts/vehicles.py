"""Traktor, combine harvester, dan drone penyemprot (docs/BLENDER.md 6.3, 6.4, 6.7).

Depan kendaraan = -Y di Blender (menjadi +Z di glTF/three). Sumbu roda = X.
Tiap bagian bergerak adalah objek terpisah dengan origin di titik porosnya.
"""

M = {}


def mats():
    M["green"] = pbr_material("paint_green", hex_linear("#2E7D32"), 0.42, 0.15)
    M["orange"] = pbr_material("paint_orange", hex_linear("#F28C28"), 0.45, 0.12)
    M["yellow"] = pbr_material("paint_yellow", hex_linear("#D9A93A"), 0.5, 0.12)
    M["steel"] = pbr_material("steel", hex_linear("#aab0b6"), 0.42, 0.65)
    M["dark"] = pbr_material("steel_dark", hex_linear("#3d4146"), 0.5, 0.45)
    M["rubber"] = pbr_material("rubber", hex_linear("#161616"), 0.95, 0.0)
    M["glass"] = pbr_material("glass", hex_linear("#BFE3F2"), 0.05, 0.0, alpha=0.32)
    M["white"] = pbr_material("plastic_white", hex_linear("#F3F3EE"), 0.45, 0.0)
    M["carbon"] = pbr_material("carbon", hex_linear("#141414"), 0.35, 0.15)
    M["light"] = pbr_material("light_emissive", hex_linear("#FFF3C4"), 0.3, 0.0,
                              emissive=hex_linear("#FFF3C4"), emissive_strength=3.0)
    M["led"] = pbr_material("led_emissive", hex_linear("#6CFF9A"), 0.3, 0.0,
                            emissive=hex_linear("#6CFF9A"), emissive_strength=4.0)
    M["rust"] = pbr_material("rusty_steel", hex_linear("#7a4a2a"), 0.8, 0.6)
    for k in ("glass",):
        m = M[k]
        for attr, val in (("surface_render_method", "BLENDED"), ("blend_method", "BLEND")):
            if hasattr(m, attr):
                try:
                    setattr(m, attr, val)
                except Exception:
                    pass


def wheel_part(name, col, radius, width, lugs, lug_h, loc, parent, mats_list, hub_mi=1):
    """Roda: ban dengan lug, pelek, dan baut. Origin di pusat as."""
    bm = bmesh.new()
    cyl(bm, radius, radius, width, axis="X", seg=40, mi=0)
    for i in range(lugs):
        a = (i / lugs) * math.tau
        vs = rbox(bm, (width * 0.92, 0.16, lug_h), (0, 0, radius + lug_h * 0.45), r=0.02, seg=1, mi=0)
        rotate_verts(bm, vs, a, "X")
    cyl(bm, radius * 0.58, radius * 0.58, width + 0.03, axis="X", seg=28, mi=hub_mi)
    cyl(bm, radius * 0.2, radius * 0.2, width + 0.08, axis="X", seg=16, mi=2)
    for i in range(6):
        a = (i / 6) * math.tau
        vs = cyl(bm, 0.035, 0.035, width + 0.1, center=(0, math.cos(a) * radius * 0.4, math.sin(a) * radius * 0.4),
                 axis="X", seg=8, mi=2)
    return make_part(name, bm, col, mats_list, loc, parent)


def build_tractor(col):
    root = make_empty("tractor", col, kind="ARROWS", size=0.5)
    ml = [M["green"], M["orange"], M["dark"], M["rubber"], M["steel"]]
    bm = bmesh.new()
    # sasis + kap mesin + transmisi
    rbox(bm, (0.9, 3.5, 0.35), (0, 0.0, 0.85), 0.06, 2, 2)
    rbox(bm, (1.25, 1.95, 0.95), (0, -1.25, 1.4), 0.12, 3, 0)
    rbox(bm, (1.0, 1.1, 0.85), (0, 0.55, 1.2), 0.1, 3, 0)
    # grille depan: sirip horizontal
    for i in range(7):
        rbox(bm, (0.95, 0.05, 0.05), (0, -2.25, 1.0 + i * 0.12), 0.01, 1, 2)
    # lubang udara kap
    for i in range(5):
        rbox(bm, (0.04, 0.5, 0.03), (0.63, -1.2 + i * 0.0, 1.55 - i * 0.1 + 0.2), 0.005, 1, 2)
        rbox(bm, (0.04, 0.5, 0.03), (-0.63, -1.2, 1.55 - i * 0.1 + 0.2), 0.005, 1, 2)
    # fender roda belakang
    for sx in (-1, 1):
        rbox(bm, (0.78, 1.9, 0.1), (sx * 1.02, 0.9, 1.98), 0.04, 2, 0)
        rbox(bm, (0.06, 1.9, 0.5), (sx * 1.38, 0.9, 1.75), 0.02, 1, 0)
        # tangga/step
        rbox(bm, (0.5, 0.35, 0.06), (sx * 0.8, 0.2, 0.78), 0.015, 1, 4)
    # beban depan, tangki, tarikan belakang
    rbox(bm, (0.9, 0.4, 0.55), (0, -2.35, 0.95), 0.05, 2, 2)
    cyl(bm, 0.22, 0.22, 0.9, (0, 1.05, 2.05), axis="Y", seg=16, mi=1)
    for sx in (-1, 1):
        rbox(bm, (0.1, 1.0, 0.1), (sx * 0.42, 1.75, 0.58), 0.015, 1, 2)
    rbox(bm, (1.0, 0.12, 0.12), (0, 2.2, 0.58), 0.02, 1, 2)
    rbox(bm, (0.25, 0.25, 0.1), (0, 2.1, 0.7), 0.02, 1, 4)  # braket tarikan
    # cermin spion
    for sx in (-1, 1):
        rbox(bm, (0.05, 0.05, 0.5), (sx * 0.95, 0.2, 2.25), 0.01, 1, 2)
        rbox(bm, (0.04, 0.3, 0.22), (sx * 1.05, 0.2, 2.55), 0.01, 1, 3)
    body = make_part("tractor_body", bm, col, ml, parent=root)

    # kabin
    bm = bmesh.new()
    cm = [M["orange"], M["dark"], M["steel"]]
    rbox(bm, (1.6, 1.6, 0.1), (0, 0.65, 1.62), 0.03, 2, 1)  # lantai
    for sx in (-1, 1):
        for sy in (-1, 1):
            rbox(bm, (0.08, 0.08, 1.2), (sx * 0.76, 0.65 + sy * 0.76, 2.22), 0.015, 1, 0)
    rbox(bm, (1.75, 1.85, 0.12), (0, 0.65, 2.84), 0.04, 3, 0)  # atap
    rbox(bm, (0.5, 0.5, 0.14), (0, 0.9, 1.82), 0.04, 2, 1)  # jok
    rbox(bm, (0.5, 0.1, 0.55), (0, 1.15, 2.1), 0.04, 2, 1)  # sandaran
    cyl(bm, 0.03, 0.03, 0.5, (0, 0.05, 2.0), "Y", 8, 2)  # kolom kemudi
    vs = cyl(bm, 0.2, 0.2, 0.03, (0, -0.12, 2.15), "Y", 20, 1)
    # lampu kerja atap
    for sx in (-1, 1):
        rbox(bm, (0.2, 0.08, 0.1), (sx * 0.6, -0.2, 2.95), 0.02, 1, 2)
    cabin = make_part("tractor_cabin", bm, col, cm, parent=root)

    # kaca
    bm = bmesh.new()
    rbox(bm, (1.5, 0.03, 1.1), (0, -0.14, 2.22), 0.005, 1, 0)
    rbox(bm, (1.5, 0.03, 1.1), (0, 1.44, 2.22), 0.005, 1, 0)
    for sx in (-1, 1):
        rbox(bm, (0.03, 1.5, 1.1), (sx * 0.78, 0.65, 2.22), 0.005, 1, 0)
    glass = make_part("tractor_glass", bm, col, [M["glass"]], parent=root)

    # knalpot
    bm = bmesh.new()
    cyl(bm, 0.05, 0.05, 1.1, (0, 0, 0.55), "Z", 12, 0)
    cyl(bm, 0.075, 0.05, 0.12, (0, 0, 1.12), "Z", 12, 0)
    cyl(bm, 0.1, 0.1, 0.08, (0, 0, 0.1), "Z", 12, 1)
    exhaust = make_part("tractor_exhaust", bm, col, [M["steel"], M["dark"]], (0.45, -1.15, 1.85), root)

    # lampu depan (emisif)
    bm = bmesh.new()
    for sx in (-1, 1):
        sphere(bm, 0.12, (sx * 0.45, -2.27, 1.45), 12, 8, 0, (1, 0.6, 1))
    lights = make_part("tractor_headlights", bm, col, [M["light"]], parent=root)

    # roda
    wl = [M["rubber"], M["orange"], M["steel"]]
    wheel_part("wheel_rl", col, 0.95, 0.6, 22, 0.16, (-1.05, 0.9, 0.95), root, wl)
    wheel_part("wheel_rr", col, 0.95, 0.6, 22, 0.16, (1.05, 0.9, 0.95), root, wl)
    wheel_part("wheel_fl", col, 0.62, 0.38, 18, 0.12, (-0.9, -1.55, 0.62), root, wl)
    wheel_part("wheel_fr", col, 0.62, 0.38, 18, 0.12, (0.9, -1.55, 0.62), root, wl)
    make_empty("attach_driver", col, (0, 0.9, 2.0), root)
    make_empty("attach_rear_hitch", col, (0, 2.2, 0.58), root)
    return root


def build_combine(col):
    root = make_empty("combine", col, kind="ARROWS", size=0.6)
    bm = bmesh.new()
    ml = [M["yellow"], M["green"], M["dark"], M["steel"]]
    rbox(bm, (2.4, 3.8, 1.5), (0, 0.5, 1.75), 0.14, 3, 0)  # badan utama
    rbox(bm, (2.1, 1.7, 1.05), (0, 2.45, 2.7), 0.12, 3, 0)  # ruang mesin
    rbox(bm, (2.5, 0.5, 0.5), (0, -1.1, 1.2), 0.08, 2, 2)  # rangka depan
    for sx in (-1, 1):  # panel samping + ventilasi
        for i in range(6):
            rbox(bm, (0.04, 0.9, 0.04), (sx * 1.22, 0.9, 2.1 + i * 0.1), 0.005, 1, 2)
    cyl(bm, 0.08, 0.08, 1.0, (0.7, 2.9, 3.7), "Z", 12, 3)  # knalpot
    cyl(bm, 0.11, 0.08, 0.1, (0.7, 2.9, 4.2), "Z", 12, 2)
    body = make_part("combine_body", bm, col, ml, parent=root)

    bm = bmesh.new()
    cm = [M["green"], M["dark"], M["steel"]]
    rbox(bm, (1.8, 1.7, 0.1), (0, -1.15, 2.55), 0.03, 2, 1)
    for sx in (-1, 1):
        for sy in (-1, 1):
            rbox(bm, (0.08, 0.08, 1.25), (sx * 0.85, -1.15 + sy * 0.8, 3.2), 0.015, 1, 0)
    rbox(bm, (1.95, 1.95, 0.12), (0, -1.15, 3.88), 0.04, 3, 0)
    rbox(bm, (0.55, 0.55, 0.15), (0, -0.95, 2.78), 0.04, 2, 1)
    rbox(bm, (0.55, 0.1, 0.6), (0, -0.62, 3.1), 0.04, 2, 1)
    rbox(bm, (0.9, 0.35, 0.3), (0, -1.75, 2.95), 0.04, 2, 1)  # panel kontrol
    combine_cabin = make_part("combine_cabin", bm, col, cm, parent=root)

    bm = bmesh.new()
    rbox(bm, (1.7, 0.03, 1.2), (0, -2.05, 3.2), 0.005, 1, 0)
    rbox(bm, (1.7, 0.03, 1.2), (0, -0.25, 3.2), 0.005, 1, 0)
    for sx in (-1, 1):
        rbox(bm, (0.03, 1.7, 1.2), (sx * 0.9, -1.15, 3.2), 0.005, 1, 0)
    make_part("combine_glass", bm, col, [M["glass"]], parent=root)

    # tangki gabah
    bm = bmesh.new()
    rbox(bm, (2.0, 2.2, 0.9), (0, 0.55, 3.0), 0.12, 3, 0)
    vs = rbox(bm, (2.0, 2.2, 0.5), (0, 0.55, 3.65), 0.1, 3, 0)
    rbox(bm, (2.1, 2.3, 0.08), (0, 0.55, 3.95), 0.03, 2, 1)
    make_part("combine_grain_tank", bm, col, [M["yellow"], M["dark"]], parent=root)

    # header: meja potong + pisau
    bm = bmesh.new()
    hm = [M["green"], M["steel"], M["dark"]]
    rbox(bm, (3.4, 1.1, 0.4), (0, 0, 0), 0.05, 2, 0)
    rbox(bm, (3.4, 0.05, 0.7), (0, 0.5, 0.35), 0.02, 1, 0)  # dinding belakang
    for sx in (-1, 1):
        rbox(bm, (0.06, 1.1, 0.75), (sx * 1.7, 0, 0.3), 0.015, 1, 0)
    for i in range(34):  # gigi pisau pemotong
        x = -1.62 + i * 0.1
        vs = rbox(bm, (0.08, 0.35, 0.03), (x, -0.7, -0.12), 0.003, 1, 1)
    cut = make_part("combine_cutter", bm, col, hm, (0, -3.3, 0.9), root)

    # reel (origin di poros)
    bm = bmesh.new()
    rl = [M["orange"], M["steel"]]
    cyl(bm, 0.12, 0.12, 3.3, axis="X", seg=16, mi=1)
    for k in range(6):
        a = (k / 6) * math.tau
        vs = rbox(bm, (3.15, 0.05, 0.06), (0, 0, 0.62), 0.01, 1, 0)
        rotate_verts(bm, vs, a, "X")
        for j in range(15):  # jari-jari tine
            vt = rbox(bm, (0.025, 0.02, 0.2), (-1.5 + j * 0.215, 0, 0.72), 0.002, 1, 1)
            rotate_verts(bm, vt, a, "X")
    for sx in (-1, 1):
        for k in range(3):
            vs = rbox(bm, (0.05, 0.05, 0.6), (sx * 1.62, 0, 0.3), 0.005, 1, 1)
            rotate_verts(bm, vs, k * math.tau / 3, "X")
    make_part("combine_header_reel", bm, col, rl, (0, -3.55, 2.0), root)

    # auger bongkar (origin di pivot)
    bm = bmesh.new()
    am = [M["yellow"], M["steel"]]
    vs = cyl(bm, 0.2, 0.2, 3.2, (0, 0, 1.6), "Z", 20, 0)
    cyl(bm, 0.24, 0.16, 0.5, (0, 0, 3.35), "Z", 20, 1)
    rotate_verts(bm, [v for v in bm.verts], -0.9, "Y")
    make_part("combine_auger", bm, col, am, (0.95, 1.3, 3.9), root)

    # track kiri/kanan
    tm = [M["rubber"], M["dark"], M["steel"]]
    for name, sx in (("combine_track_l", -1), ("combine_track_r", 1)):
        bm = bmesh.new()
        L, R, W = 3.4, 0.5, 0.75
        # telapak: stadion (dua setengah lingkaran + lurus)
        n = 56
        pts = []
        for i in range(n):
            t = i / n
            per = 2 * L + 2 * math.pi * R
            d = t * per
            if d < L:
                y, z, ang = -L / 2 + d, R, 0
            elif d < L + math.pi * R:
                a = (d - L) / R
                y, z, ang = L / 2 + math.sin(a) * R, R * math.cos(a), -a
            elif d < 2 * L + math.pi * R:
                dd = d - L - math.pi * R
                y, z, ang = L / 2 - dd, -R, math.pi
            else:
                a = (d - 2 * L - math.pi * R) / R
                y, z, ang = -L / 2 - math.sin(a) * R, -R * math.cos(a), math.pi - a
            pts.append((y, z, ang))
        for (y, z, ang) in pts:
            vs = rbox(bm, (W, 0.2, 0.09), (0, y, z), 0.012, 1, 0)
            rotate_verts(bm, vs, ang, "X", (0, y, z))
        for yy in (-L / 2, 0.0, L / 2):  # roda penggerak
            cyl(bm, R * 0.85, R * 0.85, W * 0.8, (0, yy, 0), "X", 20, 1)
            cyl(bm, R * 0.35, R * 0.35, W * 0.9, (0, yy, 0), "X", 12, 2)
        rbox(bm, (W * 0.9, L, 0.12), (0, 0, R * 0.2), 0.02, 1, 1)
        make_part(name, bm, col, tm, (sx * 1.1, 0.3, 0.62), root)
    make_empty("attach_unload", col, (2.3, 0.6, 3.1), root)
    make_empty("attach_driver", col, (0, -0.95, 2.9), root)
    return root


def build_drone(col):
    root = make_empty("drone_sprayer", col, kind="ARROWS", size=0.3)
    pm = [M["white"], M["orange"], M["carbon"], M["dark"]]
    bm = bmesh.new()
    rbox(bm, (0.42, 0.62, 0.2), (0, 0, 0.0), 0.06, 3, 0)  # badan
    rbox(bm, (0.3, 0.36, 0.1), (0, 0.02, 0.12), 0.04, 2, 1)  # penutup baterai
    sphere(bm, 0.07, (0, -0.32, 0.02), 14, 8, 3, (1.2, 0.8, 0.9))  # kamera
    make_part("drone_body", bm, col, pm, (0, 0, 0.55), root)
    bm = bmesh.new()
    cyl(bm, 0.2, 0.2, 0.4, (0, 0, 0), "Z", 28, 1)
    cyl(bm, 0.12, 0.2, 0.08, (0, 0, -0.22), "Z", 28, 1)
    cyl(bm, 0.06, 0.06, 0.08, (0, 0, 0.24), "Z", 12, 3)  # tutup tangki
    make_part("drone_tank", bm, col, pm, (0, 0, 0.18), root)
    arms = [(1, -1), (-1, -1), (1, 1), (-1, 1)]
    for i, (sx, sy) in enumerate(arms, start=1):
        d = Vector((sx, sy, 0)).normalized()
        bm = bmesh.new()
        L = 0.62
        vs = rbox(bm, (0.06, L, 0.05), (0, L / 2, 0), 0.01, 1, 2)
        rotate_verts(bm, vs, math.atan2(-d.x, d.y), "Z")
        make_part(f"drone_arm_{i}", bm, col, pm, (0, 0, 0.58), root)
        tip = d * L
        bm = bmesh.new()
        cyl(bm, 0.055, 0.055, 0.09, (0, 0, 0), "Z", 16, 3)
        cyl(bm, 0.03, 0.03, 0.04, (0, 0, 0.06), "Z", 10, 2)
        make_part(f"drone_motor_{i}", bm, col, pm, (tip.x, tip.y, 0.62), root)
        bm = bmesh.new()
        for k in (0, math.pi):
            vs = rbox(bm, (0.34, 0.035, 0.008), (0.17, 0, 0), 0.002, 1, 2)
            rotate_verts(bm, vs, k, "Z")
        cyl(bm, 0.02, 0.02, 0.03, (0, 0, 0), "Z", 8, 3)
        make_part(f"drone_propeller_{i}", bm, col, pm, (tip.x, tip.y, 0.7), root)
    for nm, sx in (("drone_nozzle_l", -1), ("drone_nozzle_r", 1)):
        bm = bmesh.new()
        cyl(bm, 0.02, 0.02, 0.22, (0, 0, -0.11), "Z", 10, 3)
        cyl(bm, 0.035, 0.035, 0.03, (0, 0, -0.23), "Z", 10, 1)
        make_part(nm, bm, col, pm, (sx * 0.42, 0.05, 0.5), root)
    bm = bmesh.new()
    for sx in (-1, 1):
        rbox(bm, (0.035, 0.7, 0.03), (sx * 0.3, 0, 0), 0.006, 1, 2)
        for sy in (-1, 1):
            vs = rbox(bm, (0.03, 0.03, 0.34), (sx * 0.3, sy * 0.27, 0.17), 0.005, 1, 2)
    make_part("drone_landing_gear", bm, col, pm, (0, 0, 0.12), root)
    bm = bmesh.new()
    sphere(bm, 0.025, (0, 0, 0), 8, 6, 0)
    make_part("drone_led", bm, col, [M["led"]], (0, -0.3, 0.64), root)
    make_empty("attach_spray_left", col, (-0.42, 0.05, 0.25), root)
    make_empty("attach_spray_right", col, (0.42, 0.05, 0.25), root)
    return root


mats()
roots = []
for nm, fn in (("tractor", build_tractor), ("combine", build_combine), ("drone", build_drone)):
    col = clear_collection(nm)
    for o in list(bpy.data.objects):  # root empties yatim dari run sebelumnya
        pass
    root = fn(col)
    kids = world_children(root)
    print(nm, "TRIS", tri_count(kids), "objects", len(kids))
    export_glb(kids, PROJECT + f"/exports/{nm}.glb")
    roots.append(root)
