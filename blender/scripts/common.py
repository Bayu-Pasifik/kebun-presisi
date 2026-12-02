"""Helper bersama untuk skrip aset Blender (Sawah Presisi).

Dipakai lewat exec() di Blender:
    exec(open(r"D:/Coding/Web/kebun-presisi/blender/scripts/common.py").read())
Konvensi mengikuti docs/BLENDER.md: meter, Z-up, origin di dasar, snake_case, PBR saja.
"""
import bpy
import bmesh
import math
import random
from mathutils import Vector, Matrix

PROJECT = "D:/Coding/Web/kebun-presisi"


def srgb_to_linear(c):
    """Komponen sRGB 0..1 -> linear (vertex color Blender/glTF bersifat linear)."""
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_linear(h, a=1.0):
    h = h.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))
    return (srgb_to_linear(r), srgb_to_linear(g), srgb_to_linear(b), a)


def lerp_col(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(4))


def get_collection(name):
    col = bpy.data.collections.get(name)
    if col is None:
        col = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(col)
    return col


def clear_collection(name):
    """Hapus isi collection dan mesh yatim miliknya (tanpa menyentuh objek lain)."""
    col = get_collection(name)
    for o in list(col.objects):
        data = o.data
        bpy.data.objects.remove(o, do_unlink=True)
        if data is not None and getattr(data, "users", 1) == 0 and isinstance(data, bpy.types.Mesh):
            bpy.data.meshes.remove(data)
    return col


def pbr_material(name, color=(0.8, 0.8, 0.8, 1), roughness=0.6, metallic=0.0,
                 vertex_color=False, emissive=None, emissive_strength=0.0, alpha=1.0):
    """Material Principled BSDF sederhana (bisa diekspor ke glTF)."""
    mat = bpy.data.materials.get(name)
    if mat is None:
        mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
    if vertex_color:
        vc = nt.nodes.new("ShaderNodeVertexColor")
        vc.layer_name = "Col"
        nt.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
    if emissive is not None:
        bsdf.inputs["Emission Color"].default_value = emissive
        bsdf.inputs["Emission Strength"].default_value = emissive_strength
    return mat


def object_from_bmesh(name, bm, collection, material=None, smooth=True):
    """Ubah bmesh jadi objek mesh di collection; origin tetap (0,0,0) = dasar."""
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    # Jadikan vertex color aktif agar diekspor sebagai COLOR_0
    if mesh.color_attributes:
        mesh.color_attributes.active_color = mesh.color_attributes[0]
        mesh.color_attributes.render_color_index = 0
    if smooth:
        for p in mesh.polygons:
            p.use_smooth = True
    if material is not None:
        mesh.materials.append(material)
    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)
    return obj


def tri_count(objs):
    return sum(len(o.data.polygons) for o in objs if o.type == "MESH")


def export_glb(objects, path, extra=None):
    """Ekspor objek terpilih ke .glb tanpa kompresi (kompres terpisah dengan gltf-transform)."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    props = bpy.ops.export_scene.gltf.get_rna_type().properties
    kw = dict(
        filepath=path,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_cameras=False,
        export_lights=False,
    )
    if "export_vertex_color" in props:
        items = [i.identifier for i in props["export_vertex_color"].enum_items]
        kw["export_vertex_color"] = "ACTIVE" if "ACTIVE" in items else items[0]
    if "export_tangents" in props:
        kw["export_tangents"] = False
    if extra:
        kw.update({k: v for k, v in extra.items() if k in props})
    return bpy.ops.export_scene.gltf(**kw)


# ---------------------------------------------------------------------------
# Helper bentuk untuk model keras (kendaraan, properti)
# ---------------------------------------------------------------------------

def _link_edges(verts):
    es = set()
    for v in verts:
        for e in v.link_edges:
            es.add(e)
    return list(es)


def set_mat(verts, idx):
    """Beri material_index pada semua face yang menyentuh verts."""
    for v in verts:
        for f in v.link_faces:
            f.material_index = idx


def rbox(bm, size, center=(0, 0, 0), r=0.03, seg=2, mi=0):
    """Kotak dengan tepi di-bevel. size = (sx, sy, sz)."""
    before = set(bm.verts)
    res = bmesh.ops.create_cube(bm, size=1.0)
    vs = res["verts"]
    bmesh.ops.scale(bm, vec=Vector(size), verts=vs)
    bmesh.ops.translate(bm, vec=Vector(center), verts=vs)
    if r > 0:
        bmesh.ops.bevel(bm, geom=_link_edges(vs), offset=r, segments=seg, affect="EDGES")
    # hanya vertex milik kotak ini (bevel menambah vertex baru)
    vs = [v for v in bm.verts if v.is_valid and v not in before]
    set_mat(vs, mi)
    return vs


def cyl(bm, r1, r2=None, depth=1.0, center=(0, 0, 0), axis="Z", seg=24, mi=0, cap=True):
    """Silinder/kerucut terpancung sepanjang sumbu 'X','Y' atau 'Z'."""
    r2 = r1 if r2 is None else r2
    res = bmesh.ops.create_cone(bm, cap_ends=cap, cap_tris=False, segments=seg,
                                radius1=r1, radius2=r2, depth=depth)
    vs = res["verts"]
    if axis == "X":
        bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "Y"), verts=vs)
    elif axis == "Y":
        bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "X"), verts=vs)
    bmesh.ops.translate(bm, vec=Vector(center), verts=vs)
    set_mat(vs, mi)
    return vs


def sphere(bm, r, center=(0, 0, 0), seg=12, rings=8, mi=0, scale=(1, 1, 1)):
    res = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    vs = res["verts"]
    bmesh.ops.scale(bm, vec=Vector(scale), verts=vs)
    bmesh.ops.translate(bm, vec=Vector(center), verts=vs)
    set_mat(vs, mi)
    return vs


def rotate_verts(bm, verts, angle, axis="X", around=(0, 0, 0)):
    bmesh.ops.rotate(bm, cent=around, matrix=Matrix.Rotation(angle, 3, axis), verts=verts)


def make_part(name, bm, collection, materials, loc=(0, 0, 0), parent=None, smooth=True):
    """Objek part dengan banyak material; origin = loc (titik poros) relatif ke parent."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    uv = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        for loop in f.loops:
            c = loop.vert.co
            loop[uv].uv = (c.x * 0.25 + 0.5, c.z * 0.25 + c.y * 0.1)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for m in materials:
        mesh.materials.append(m)
    if mesh.color_attributes:
        mesh.color_attributes.active_color = mesh.color_attributes[0]
        mesh.color_attributes.render_color_index = 0
    if smooth:
        for p in mesh.polygons:
            p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)
    obj.location = loc
    if parent is not None:
        obj.parent = parent
    if smooth:
        # Weighted Normal: panel datar tetap rata, tepi bevel halus (teknik hard-surface)
        wn = obj.modifiers.new("weighted_normal", "WEIGHTED_NORMAL")
        wn.mode = "FACE_AREA"
        wn.weight = 50
        wn.keep_sharp = True
    return obj


def make_empty(name, collection, loc=(0, 0, 0), parent=None, kind="PLAIN_AXES", size=0.2):
    e = bpy.data.objects.new(name, None)
    e.empty_display_type = kind
    e.empty_display_size = size
    e.location = loc
    collection.objects.link(e)
    if parent is not None:
        e.parent = parent
    return e


def world_children(root):
    out = [root]
    for c in root.children_recursive:
        out.append(c)
    return out


def tube(bm, points, radii, sides=8, mi=0, cap=True, wobble=None):
    """Tabung mengikuti polyline `points` dengan radius per titik (daftar atau angka)."""
    pts = [Vector(p) for p in points]
    n = len(pts)
    if not isinstance(radii, (list, tuple)):
        radii = [radii] * n
    rings = []
    prev_n = None
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        ref = Vector((0, 0, 1)) if abs(t.z) < 0.95 else Vector((1, 0, 0))
        a = t.cross(ref).normalized()
        b = t.cross(a).normalized()
        r = radii[i]
        ring = []
        for k in range(sides):
            ang = k / sides * math.tau
            rr = r * (1 + (wobble(i, k) if wobble else 0))
            ring.append(bm.verts.new(p + (a * math.cos(ang) + b * math.sin(ang)) * rr))
        rings.append(ring)
    for i in range(n - 1):
        for k in range(sides):
            f = bm.faces.new((rings[i][k], rings[i][(k + 1) % sides], rings[i + 1][(k + 1) % sides], rings[i + 1][k]))
            f.material_index = mi
    if cap:
        for ring, rev in ((rings[0], True), (rings[-1], False)):
            vs = ring[::-1] if rev else ring
            f = bm.faces.new(vs)
            f.material_index = mi
    return [v for ring in rings for v in ring]


def strip(bm, a0, a1, b0, b1, mi=0):
    """Satu quad dari 4 titik."""
    vs = [bm.verts.new(p) for p in (a0, a1, b1, b0)]
    f = bm.faces.new(vs)
    f.material_index = mi
    return vs
