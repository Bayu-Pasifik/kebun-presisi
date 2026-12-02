# BLENDER — Panduan Aset 3D via Blender MCP

Panduan membuat semua model **high-poly realistis** untuk Sawah Presisi. Prompt ditulis dalam bahasa Inggris agar istilah Blender akurat. Jalankan **satu aset per sesi**, cek hasilnya, baru lanjut.

---

## 1. Konvensi wajib

| Aspek | Aturan |
|---|---|
| Satuan | Meter, skala 1.0, Unit System Metric |
| Sumbu | Blender Z-up; ekspor glTF dengan "+Y Up" |
| Origin | Di dasar objek (tengah bawah), kecuali disebut lain |
| Transform | Apply Scale dan Rotation (`Ctrl+A`) sebelum ekspor |
| Penamaan | `snake_case` dengan prefiks: `tractor_body`, `drone_propeller_fl` |
| Parts bergerak | Objek terpisah dengan origin di titik poros (roda, baling-baling) |
| Material | PBR Principled BSDF saja, tanpa node rumit yang tidak bisa diekspor |
| UV | Semua objek di-unwrap, tanpa overlap (kecuali tekstur tiling) |
| Normal | Recalculate Outside, Shade Smooth + Auto Smooth/weighted normal |
| Modifier | Apply semua kecuali yang tidak perlu (hapus Subdivision setelah di-apply) |
| Empty | Titik penting diberi Empty bernama `attach_*` (misal `attach_spray_nozzle`) |

## 2. Anggaran segitiga (triangle budget)

| Aset | Maks. segitiga | Catatan |
|---|---|---|
| Terrain sawah | 300k | Plus normal map |
| Rumpun padi (per variasi) | 3–5k | Dipakai InstancedMesh |
| Traktor | 250k | Detail mesin dan kabin |
| Combine harvester | 400k | |
| Drone penyemprot | 80k | |
| Pompa air | 50k | |
| Sensor tanah | 20k | |
| Stasiun cuaca | 40k | |
| Gubuk tani | 150k | |
| Pohon kelapa (per variasi) | 60k | 3 variasi |
| Gunung/bukit latar | 400k | Dengan LOD |
| **Total scene** | **≤ 5 juta** | Setelah LOD dan culling |

Jika sebuah aset melewati anggaran, kurangi lewat Decimate (Planar/Collapse) pada bagian yang tidak terlihat dekat, bukan dengan menghapus detail utama.

## 3. Tekstur

- Ukuran: 2K objek utama, 1K objek kecil, 4K terrain.
- Gabungkan beberapa material menjadi 1–3 *texture atlas* per aset jika bisa (kurangi draw call).
- Bake detail (grafir, baut, goresan) dari mesh sangat detail ke **normal map** jika perlu menghemat segitiga.
- Format ekspor tekstur: PNG/JPEG di dalam `.glb`; lalu konversi ke WebP atau KTX2 saat optimasi.
- Packing ORM: AO (R), Roughness (G), Metalness (B) dalam satu gambar.

## 4. Pengaturan ekspor glTF/GLB

- Format: **glTF Binary (.glb)**
- Include: Selected Objects (atau Collection), Custom Properties off
- Transform: +Y Up
- Mesh: Apply Modifiers on, UVs on, Normals on, Tangents on (jika pakai normal map)
- Material: Export, Images: Automatic
- Animation: hanya untuk aset yang memiliki clip; Sampling Animations off bila tidak perlu
- Compression: **off** di Blender (kompres terpisah dengan gltf-transform)

Setelah ekspor, kompres:

```bash
npx gltf-transform optimize input.glb output.glb \
  --compress draco --texture-compress webp --texture-size 2048
```

Hasilnya taruh di `public/models/`.

## 5. Struktur file Blender

```
blender/
  terrain.blend
  padi.blend
  traktor.blend
  drone.blend
  pompa.blend
  sensor.blend
  combine.blend
  lingkungan.blend
exports/
  terrain.glb  padi_v1_s1.glb ... dst
```

## 6. Prompt Blender MCP per aset

Awali setiap sesi dengan prompt pembuka ini:

```
We are building high-poly, realistic 3D assets for a web-based precision farming
simulator (React Three Fiber). Rules: metric units, scale 1.0, Z-up in Blender,
origin at the bottom center of each object, snake_case names, PBR materials only
(Principled BSDF), proper UV unwrap, smooth shading, apply all transforms and
modifiers. Keep the object within the triangle budget I give. Work in steps and
tell me the triangle count after each major step. Do not delete or modify other
objects in the scene.
```

### 6.1 Terrain sawah berteras

```
Create a realistic terraced rice paddy field terrain, about 60m x 60m, as one mesh
named terrain_paddy. Include a central 5x5 grid of rectangular paddy plots
(each ~8m x 8m) separated by raised earthen bunds (pematang) about 0.4m high and
0.5m wide. Add shallow irrigation canals (0.6m wide, 0.4m deep) running along one
side and between rows of plots. Surround the field with gently sloping ground that
rises toward the edges. Use a sculpted displacement detail so the soil looks natural
(small clods, irregular edges on bunds). Budget: 300k triangles max. Make the soil
material PBR with wet and dry variants via a vertex color or a separate mask channel.
UV unwrap for a 4K texture. Separate objects: terrain_paddy, canal_water_plane (flat
plane, 1 material named water_canal).
```

### 6.2 Rumpun padi (variasi dan tahap)

```
Create a realistic rice plant clump (rumpun padi) with about 12-16 tillers, each
with long arching leaves. Name it rice_clump_v1_s1. Height 0.25m, width 0.20m.
Use leaf cards with alpha-cutout texture where possible, mesh only where the curve
matters. Triangle budget: 3000-5000. Origin at the base center. Then create these
growth stages as separate objects by modifying the same clump:
s1 seedling (0.25m, light green), s2 vegetative (0.5m, green),
s3 generative (0.8m, dark green with panicle starting),
s4 ripening (0.95m, yellow-green, drooping panicles),
s5 harvest-ready (1.0m, golden yellow, heavy drooping panicles with visible grains).
Keep the same origin and vertex count where possible so they can be swapped.
Then create 2 more variations (v2, v3) with slightly different leaf arrangement.
Share one material atlas for leaf and grain.
```

### 6.3 Traktor

```
Create a realistic modern 4-wheel farm tractor, green and orange industrial paint
with wear and dust, named tractor. About 4.2m long, 2.2m wide, 2.8m high.
Separate objects for: tractor_body, tractor_cabin, tractor_glass (transparent),
wheel_fl, wheel_fr, wheel_rl, wheel_rr (origin at each axle center, rear wheels
larger with deep tread), tractor_exhaust, tractor_headlights (emissive).
Add engine details under a hood, mirrors, steps, a front weight, and a rear
hitch. Add Empty objects: attach_driver, attach_rear_hitch. Budget: 250k triangles.
PBR materials with metal paint, rubber, glass, and rusty steel variants.
UV unwrap for 2K textures.
```

### 6.4 Drone penyemprot

```
Create a realistic agricultural spraying drone (quadcopter or hexacopter) named
drone_sprayer. About 1.2m across with folding arms, a central body, a large liquid
tank underneath, and 2 spray nozzles. Separate objects: drone_body, drone_tank,
drone_arm_1..4, drone_motor_1..4, drone_propeller_1..4 (origin at motor axis),
drone_nozzle_l, drone_nozzle_r, drone_landing_gear, drone_led (emissive).
Add Empties: attach_spray_left, attach_spray_right. Budget: 80k triangles.
White and orange plastic with dark carbon fiber, matte finish.
```

### 6.5 Pompa air

```
Create a realistic portable irrigation water pump with a small gasoline engine,
red frame, steel pump housing, suction hose and discharge hose coiled on the
ground. Named water_pump. About 0.8m x 0.5m x 0.6m, hoses about 2m each.
Separate objects: pump_body, pump_engine, pump_hose_in, pump_hose_out,
pump_pullstart. Empties: attach_inlet, attach_outlet. Budget: 50k triangles.
```

### 6.6 Sensor tanah dan stasiun cuaca

```
Create 2 assets. 1) soil_sensor: a slim weatherproof soil moisture probe on a short
post (0.8m high) with a small solar panel, antenna, and a status LED (emissive).
Budget 20k triangles. 2) weather_station: a 3m mast with an anemometer (cups,
rotating part as a separate object with origin at its axis), wind vane, rain gauge,
solar panel, and an equipment box. Budget 40k triangles. Add Empties for LED position.
PBR with galvanized steel and white plastic.
```

### 6.7 Combine harvester

```
Create a realistic rice combine harvester, yellow/green, with tracked undercarriage,
a front header with reel and cutter bar, a cabin, a grain tank with an unloading
auger, and exhaust. Named combine. About 6m long, 2.8m wide, 3.2m high.
Separate objects: combine_body, combine_cabin, combine_glass, combine_header_reel
(origin at reel axis), combine_cutter, combine_auger (origin at pivot),
combine_track_l, combine_track_r, combine_grain_tank. Empties: attach_unload,
attach_driver. Budget: 400k triangles. Worn paint, dust, and rust accents.
```

### 6.8 Lingkungan

```
Create these environment assets in separate objects, realistic and detailed:
1) farm_hut: a traditional bamboo and wooden field hut with a thatch/zinc roof,
about 4m x 3m, budget 150k triangles, with a small porch and sacks.
2) coconut_tree_v1..v3: three variations, 12-15m tall with curved trunk and
fronds, budget 60k each, leaf cards with alpha.
3) mountain_backdrop: a large distant mountain/hill range for the background,
budget 400k, with a baked color and normal map, plus a lower-detail variant
named mountain_backdrop_lod1 at 80k.
4) props: sacks_pile, wooden_crates, jerry_can, tools_rack, water_barrel,
each under 15k triangles.
```

## 7. Animasi (opsional tapi disarankan)

Animasi sederhana lebih ringan jika dibuat lewat kode. Buat clip di Blender hanya untuk:

| Aset | Clip |
|---|---|
| Drone | `idle_hover` (naik-turun halus), `fold_arms` |
| Combine | `auger_unload` |
| Stasiun cuaca | `anemometer_spin` (loop) |

Nama clip harus tepat seperti di atas agar mudah dipanggil lewat `useAnimations`.

## 8. Checklist QA tiap aset

- [ ] Ukuran dan skala sesuai (cek dengan kubus 1 m sebagai pembanding)
- [ ] Origin benar, transform sudah di-apply
- [ ] Normal menghadap keluar, tidak ada shading aneh
- [ ] Tidak ada face hilang atau non-manifold yang terlihat
- [ ] UV tidak overlap dan texel density konsisten
- [ ] Jumlah segitiga di bawah anggaran
- [ ] Nama objek dan Empty sesuai konvensi
- [ ] `.glb` bisa dibuka di viewer (misal gltf.report) tanpa error
- [ ] Ukuran file setelah kompresi masuk akal (lihat `PRD.md` bagian 8)

## 9. Alur kerja dengan Claude Code

1. Buat aset di Blender lewat MCP memakai prompt di bagian 6.
2. Ekspor `.glb` ke `exports/` dan jalankan perintah kompresi.
3. Taruh hasilnya di `public/models/`.
4. Jalankan `npx gltfjsx public/models/<nama>.glb --transform` untuk membuat komponen R3F.
5. Cek hasil di scene, lalu centang task terkait di `TASK.md`.

## 10. Status aset dan skrip generator

Semua aset dibuat dengan skrip Python di `blender/scripts/` (dijalankan lewat Blender MCP), jadi bisa dibuat ulang:

```python
exec(open(r"D:/Coding/Web/kebun-presisi/blender/scripts/common.py").read())
exec(open(r"D:/Coding/Web/kebun-presisi/blender/scripts/rice.py").read())      # rice.glb
exec(open(r"D:/Coding/Web/kebun-presisi/blender/scripts/vehicles.py").read())  # tractor, combine, drone
exec(open(r"D:/Coding/Web/kebun-presisi/blender/scripts/props.py").read())     # pump, sensor, weather, hut, coconut
```

Ekspor masuk ke `exports/`; `npm run assets:compress` mengompres (hanya Draco) ke `public/models/`.
File sumber: `blender/aset_sawah_presisi.blend`.

| Aset | Segitiga nyata | Anggaran | Catatan |
|---|---|---|---|
| Rumpun padi s5 LOD0 / LOD1 | 2.420 / 54 | 3–5k | 3 variasi × 5 tahap × 2 LOD; warna di-bake ke vertex color |
| Traktor | 8,5k | 250k | roda, knalpot, kaca, lampu sebagai objek terpisah |
| Combine | 13,9k | 400k | reel (poros), auger (pivot), track kiri/kanan |
| Drone | 2,1k | 80k | 4 baling-baling berputar di sumbu motor |
| Pompa air | 5,5k | 50k | selang masuk/keluar melingkar |
| Sensor tanah / stasiun cuaca | 0,7k / 1,1k | 20k / 40k | cangkir anemometer = objek terpisah |
| Gubuk tani | 7k | 150k | atap seng bergelombang, karung terpisah |
| Pohon kelapa (per variasi) | ±2,4k | 60k | batang, pelepah (daun kartu), buah terpisah |

Catatan jujur: bentuk dibuat prosedural lewat skrip, jadi detailnya sederhana dibanding model hasil pahat manual dan jauh di bawah
anggaran segitiga. Menaikkan detail cukup dengan menambah segmen/part di skrip, lalu ekspor ulang.
Belum dibuat di Blender: terrain berteras (masih kode), gunung latar (kode), tekstur 2K/4K (material memakai warna dan vertex color).

Konvensi arah: depan kendaraan = **-Y** di Blender (menjadi +Z di three.js).
