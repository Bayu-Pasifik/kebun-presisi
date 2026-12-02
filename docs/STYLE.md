# STYLE — Panduan Visual Sawah Presisi

Acuan gaya untuk 3D, UI, dan animasi. Ikuti dokumen ini saat membuat atau mengubah tampilan apa pun.

---

## 1. Arah visual

- **Realistis, high-poly.** Bukan low-poly, bukan kartun.
- **Terang dan jelas.** Siang hari cerah sebagai suasana utama. Hindari tampilan gelap atau suram.
- **Padat dan ramai.** Scene tidak boleh terlihat kosong: ada padi rapat, pohon, saluran air, alat, burung, dan debu/serangga kecil.
- **Hidup.** Ada gerakan terus-menerus (padi bergoyang, awan bergerak, air mengalir).

## 2. Palet warna

### Dunia 3D
| Peran | Warna | Hex |
|---|---|---|
| Padi muda | Hijau segar | `#7CC242` |
| Padi tumbuh | Hijau tua | `#3F8F2E` |
| Padi matang | Kuning emas | `#D9A93A` |
| Tanah basah | Cokelat gelap | `#4A3426` |
| Tanah kering | Cokelat terang | `#8B6B4A` |
| Air | Biru kehijauan | `#4FA3B8` |
| Langit siang | Biru muda | `#8EC9F0` |
| Traktor | Hijau/oranye industri | `#2E7D32` / `#F28C28` |

### UI (HUD)
| Peran | Warna | Hex |
|---|---|---|
| Panel latar | Putih kaca (transparan) | `rgba(255,255,255,0.82)` |
| Teks utama | Hijau gelap | `#16301C` |
| Aksen utama | Hijau | `#2E9E4F` |
| Aksen peringatan | Oranye | `#F28C28` |
| Bahaya | Merah | `#D64545` |
| Info/air | Biru | `#2F8FBF` |

Rasio kontras teks terhadap latar minimal **4.5:1**.

## 3. Pencahayaan

- **Cahaya utama:** DirectionalLight matahari hangat (`#FFF1D6`), intensitas tinggi, bayangan lembut.
- **Cahaya sekitar:** HDRI langit siang untuk pantulan dan pencahayaan ambient.
- **Siklus hari:** pagi (kuning keemasan), siang (putih terang), sore (oranye), malam (biru gelap tapi tetap terbaca, lampu alat menyala).
- **Bayangan:** PCSS atau soft shadow dengan resolusi 2048 pada kualitas Sedang, 4096 pada Tinggi.
- **Kabut:** halus dan berwarna langit untuk memberi kedalaman, jangan tebal.

## 3. Material dan tekstur

- Semua material **PBR** (baseColor, normal, roughness/metalness, AO digabung jika bisa).
- Tekstur **2K** untuk objek utama, **1K** untuk objek kecil, **4K** hanya untuk terrain.
- Padi memakai tekstur alpha (daun) dengan *alpha-to-coverage* agar tepinya halus.
- Logam traktor punya goresan dan debu ringan. Hindari tampilan "baru dari pabrik" yang terlalu bersih.
- Air memakai shader kustom: refleksi langit, riak normal map, tepi transparan.

## 4. Post-processing

Gunakan seperlunya agar tidak berat:

| Efek | Kualitas Rendah | Sedang | Tinggi |
|---|---|---|---|
| SMAA/MSAA | MSAA ×2 | MSAA ×4 | SMAA + MSAA ×4 |
| Bloom | off | ringan | ringan |
| SSAO/N8AO | off | N8AO setengah resolusi | N8AO |
| Depth of Field | off | off | opsional saat mode foto |
| Tone mapping | ACES Filmic | ACES Filmic | ACES Filmic |
| Vignette | off | sangat halus | sangat halus |

## 5. Animasi

- Easing standar: `power2.out` untuk muncul, `power2.inOut` untuk transisi.
- Padi bergoyang memakai shader vertex (angin), bukan animasi per objek.
- Baling-baling drone, roda, dan kipas diputar lewat kode, bukan keyframe panjang.
- Transisi kamera memakai interpolasi halus 0.8–1.2 detik.
- UI muncul dengan fade + geser 8–12 px, durasi 200–300 ms.

## 6. Tipografi (UI)

| Peran | Font | Catatan |
|---|---|---|
| Judul | **Poppins** SemiBold | Ukuran 24–32 px |
| Teks | **Inter** Regular/Medium | Ukuran 14–16 px |
| Angka data | **JetBrains Mono** | Agar angka sejajar di dashboard |

Pasang font secara lokal (self-host) supaya tidak bergantung CDN.

## 7. Komponen UI

- **Panel:** latar putih kaca, `backdrop-filter: blur(10px)`, sudut `border-radius: 14px`, bayangan lembut.
- **Tombol utama:** hijau `#2E9E4F`, teks putih, hover naik 1–2 px.
- **Bar status** (kelembapan, nutrisi, kesehatan): bar horizontal dengan warna berubah sesuai level (merah <25, oranye <50, hijau ≥50).
- **Ikon:** gaya garis konsisten (misal Lucide), ukuran 20–24 px.
- **Tooltip:** muncul saat hover petak, berisi ringkasan 3 angka utama.

## 8. Loader dan layar intro

- Loader kustom: siluet padi yang "tumbuh" sesuai persentase muat.
- Teks status: "Menyiapkan lahan…", "Memuat alat…", "Menyalakan matahari…".
- Setelah selesai: tombol **Mulai** dengan efek kamera masuk dari udara ke lahan.

## 9. Kepadatan dan komposisi scene

- Latar belakang: gunung/bukit, hutan kelapa, desa kecil di kejauhan.
- Tengah: lahan 5×5 dengan pematang dan saluran irigasi.
- Depan: gubuk tani, tumpukan karung, pompa air, jalan tanah.
- Detail kecil: burung (boid sederhana), capung, bunga liar di pematang, asap tipis dari desa.

## 10. Hal yang dihindari

- Tampilan gelap sepanjang waktu
- Objek kecil yang terlihat melayang atau tanpa bayangan
- Warna jenuh berlebihan (neon)
- Teks kecil di atas latar ramai tanpa panel
- Efek berat yang tidak dipakai di kualitas Rendah
