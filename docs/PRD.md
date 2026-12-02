# PRD — Simulasi Pertanian Presisi 3D

> Nama kerja: **Sawah Presisi** (bisa diganti)
> Stack: React + React Three Fiber + Blender MCP · Output: build statis untuk shared hosting

---

## 1. Ringkasan

Simulasi interaktif 3D di browser. Pemain mengelola satu lahan padi dari olah tanah sampai panen menggunakan sensor tanah, drone penyemprot, traktor, dan combine harvester. Cuaca berubah dan hama muncul acak. Tujuan pemain: panen maksimal dengan air, pupuk, dan BBM seefisien mungkin.

Model 3D dibuat di Blender (via Blender MCP) dengan kualitas **high-poly realistis**, lalu dioptimasi agar tetap lancar di browser.

## 2. Tujuan

| # | Tujuan | Ukuran sukses |
|---|---|---|
| G1 | Simulasi terasa hidup dan realtime | Tanaman tumbuh, cuaca dan siang-malam berubah tanpa reload |
| G2 | Visual high-poly, realistis, terang, dan padat | Scene tidak terlihat kosong, detail dekat tetap bagus |
| G3 | Jalan lancar di laptop biasa | ≥ 45 FPS di laptop iGPU, ≥ 60 FPS di GPU dedicated |
| G4 | Bisa dipasang di shared hosting | Build statis, tanpa server Node |
| G5 | Layak jadi portofolio | Ada loader, tutorial singkat, dan layar hasil akhir |

## 3. Non-goals (v1)

- Multiplayer atau akun pengguna
- Backend dan database (skor disimpan lokal)
- Model low-poly atau gaya kartun
- Dukungan HP kelas bawah (target utama: desktop/laptop; HP sebagai bonus)

## 4. Pengguna

Pengguna umum yang suka simulasi (tycoon/farm sim), serta calon klien atau perekrut yang melihat portofolio. Tidak perlu pengetahuan pertanian.

## 5. Gameplay loop

1. Lihat kondisi lahan (sensor + dashboard).
2. Putuskan tindakan: olah, tanam, airi, pupuk, semprot, panen.
3. Kerahkan alat (traktor, drone, pompa).
4. Waktu berjalan, cuaca dan hama memengaruhi petak.
5. Panen, hitung hasil, upgrade alat, mulai musim berikutnya.

Satu musim = ±12 menit waktu nyata (bisa dipercepat 1×/2×/4×).

## 6. Fitur dan kebutuhan fungsional

### 6.1 Lahan dan petak
- Lahan berupa grid **5×5 petak** (25 petak), tiap petak bisa dipilih dengan klik.
- Variabel per petak: `kelembapan` (0–100), `nutrisi` (0–100), `pH` (4.0–8.0), `kesehatan` (0–100), `hama` (0–100), `tahap` (kosong, diolah, ditanam, vegetatif, generatif, matang, siap panen).
- Variabel dihitung ulang tiap tick simulasi (1 tick = 1 detik nyata).

### 6.2 Tanaman
- Pertumbuhan bergantung pada kelembapan, nutrisi, dan kesehatan.
- Visual berubah per tahap (tinggi, warna hijau → kuning keemasan).
- Tanaman kekurangan air atau kena hama menunjukkan tanda visual (layu, bercak).

### 6.3 Cuaca dan waktu
- Siklus siang-malam.
- Cuaca: cerah, mendung, hujan, kemarau panjang.
- Hujan menambah kelembapan; kemarau mempercepat penguapan.
- Ada prakiraan cuaca 1 hari ke depan di dashboard.

### 6.4 Alat
| Alat | Fungsi | Batasan |
|---|---|---|
| Traktor | Olah tanah, bisa dikendalikan manual atau diberi rute | Pakai BBM |
| Drone | Semprot pupuk/pestisida pada petak yang ditandai | Baterai terbatas, harus kembali mengisi daya |
| Pompa air | Mengairi petak lewat saluran | Pakai listrik/BBM, debit terbatas |
| Combine harvester | Panen petak yang matang | Pakai BBM, kapasitas bak terbatas |
| Sensor tanah | Menampilkan data petak | Cakupan 1 sensor = 1 petak, bisa dibeli |

### 6.5 Hama dan event acak
- Hama menyebar ke petak tetangga jika tidak dikendalikan.
- Event: hujan deras, kekeringan, serangan wereng, pompa rusak.

### 6.6 Ekonomi
- Modal awal, biaya (benih, pupuk, pestisida, BBM, listrik), pendapatan dari hasil panen.
- Harga jual berfluktuasi ringan tiap musim (angka fiktif dan bisa diatur di `config`).
- Di akhir musim: upgrade alat (drone lebih cepat, tangki lebih besar, sensor tambahan).

### 6.7 Skor
Skor akhir = hasil panen + efisiensi air + efisiensi pupuk + sisa modal. Skor tertinggi disimpan di `localStorage`.

## 7. UI/UX

- **Loader kustom** dengan progress bar nyata (berdasarkan ukuran `.glb`).
- **Layar intro** singkat: tombol *Mulai*, pilihan kualitas grafis (Rendah/Sedang/Tinggi).
- **HUD** (HTML overlay): kas, tanggal musim, cuaca, kecepatan waktu, BBM/baterai alat.
- **Panel petak**: muncul saat petak diklik, menampilkan sensor dan tombol aksi.
- **Dashboard** (tombol tab): grafik kelembapan, nutrisi, dan prakiraan cuaca.
- **Kamera**: orbit bebas, tombol fokus ke alat, mode ikuti drone/traktor.
- **Tutorial**: 5 langkah, bisa dilewati.
- **Layar akhir musim**: ringkasan, skor, upgrade, tombol musim berikutnya.

## 8. Kebutuhan non-fungsional

| Aspek | Target |
|---|---|
| Performa | 45–60 FPS desktop; adaptive quality otomatis turun jika FPS rendah |
| Ukuran awal | Aset kritis < 15 MB, total model < 60 MB setelah kompresi |
| Waktu muat | < 10 dtk di koneksi 20 Mbps (dengan loader) |
| Browser | Chrome, Edge, Firefox terbaru (WebGL2) |
| Hosting | Statis; `base: './'` agar jalan di subfolder shared hosting |
| Aksesibilitas | Teks HUD kontras tinggi, tombol bisa diakses keyboard untuk aksi utama |

## 9. Arsitektur teknis (ringkas)

- **Vite + React + TypeScript**
- `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`
- **Zustand** untuk state simulasi; loop simulasi terpisah dari render (fixed timestep)
- **recharts** untuk grafik dashboard
- Model: `.glb` dengan Draco/meshopt, decoder disimpan lokal di `public/draco/`
- Padi dirender dengan `InstancedMesh`
- Detail lengkap aset ada di `BLENDER.md`, gaya visual di `STYLE.md`, rencana kerja di `TASK.md`

## 10. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| High-poly terlalu berat | FPS jatuh | Instancing, LOD, baked texture, adaptive quality |
| File `.glb` besar, muat lambat | Pengguna keluar | Kompresi, lazy-load, loader progres |
| Simulasi terlalu rumit | Sulit diselesaikan | Bangun bertahap, 1 petak dulu |
| Blender MCP menghasilkan model tidak konsisten | Waktu revisi besar | Konvensi di `BLENDER.md`, kerjakan per aset dan cek tiap aset |

## 11. Milestone

| Milestone | Isi |
|---|---|
| M1 | Scene dasar: 1 petak, kamera, cahaya, siklus siang-malam |
| M2 | Simulasi petak dan pertumbuhan tanaman |
| M3 | Traktor, drone, pompa, dan kontrolnya |
| M4 | Cuaca, hama, event acak |
| M5 | Ekonomi, skor, upgrade |
| M6 | Polesan visual, optimasi, deploy |

## 12. Kriteria selesai (v1)

- Satu musim penuh bisa dimainkan dari awal sampai skor akhir.
- Semua alat di bagian 6.4 berfungsi.
- FPS memenuhi target G3 pada kualitas "Sedang".
- Build statis berhasil jalan di shared hosting.
