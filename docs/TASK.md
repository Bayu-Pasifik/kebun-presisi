# TASK — Rencana Pengerjaan Sawah Presisi

Centang `[x]` setelah selesai. Kerjakan berurutan per fase, dan jangan lompat ke fase berikutnya sebelum kriteria selesai fase tersebut terpenuhi.

Dokumen terkait: `PRD.md` (kebutuhan), `STYLE.md` (visual), `BLENDER.md` (aset).

---

## Fase 0 — Setup proyek

- [x] Buat proyek Vite + React + TypeScript
- [x] Pasang dependensi: `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `zustand`, `recharts`, `gsap`
- [x] Atur `vite.config.ts` dengan `base: './'`
- [x] Susun folder: `src/scene`, `src/sim`, `src/ui`, `src/store`, `src/config`, `public/models`, `public/draco`
- [x] Salin decoder Draco ke `public/draco/` dan atur `useGLTF.setDecoderPath('./draco/')`
- [x] Buat `src/config/game.ts` (durasi musim, harga, biaya, batas variabel)
- [x] Pasang font lokal (Poppins, Inter, JetBrains Mono)

**Selesai jika:** `npm run dev` menampilkan canvas kosong tanpa error.

## Fase 1 — Scene dasar (M1)

- [x] Canvas R3F dengan kamera orbit dan batas zoom
- [x] Terrain sederhana (placeholder) + langit HDRI
- [x] Matahari (directional light) dengan bayangan lembut
- [x] Siklus siang-malam (posisi/warna cahaya berubah)
- [x] Layar loader dengan progress nyata (`useProgress`)
- [x] Layar intro + tombol Mulai + pilihan kualitas grafis
- [x] Penghitung FPS (mode debug)

**Selesai jika:** siklus hari berjalan, loader muncul, FPS terbaca.

## Fase 2 — Aset inti dari Blender (paralel dengan Fase 1–2)

Ikuti `BLENDER.md` untuk tiap aset. Cek tiap aset sebelum lanjut.

- [ ] Terrain sawah berteras + saluran irigasi _(belum: terrain, pematang, dan kanal masih dibuat lewat kode di `PlotGrid.tsx`/`Canal.tsx`)_
- [x] Rumpun padi (3 variasi × 5 tahap pertumbuhan, 2 LOD) — `blender/scripts/rice.py`
- [x] Traktor — `blender/scripts/vehicles.py`
- [x] Drone penyemprot — `vehicles.py`
- [x] Pompa air — `blender/scripts/props.py`
- [x] Sensor tanah + stasiun cuaca — `props.py`
- [x] Combine harvester — `vehicles.py`
- [x] Gubuk tani, pohon kelapa (3 variasi) — `props.py`; gunung latar masih prosedural di `Surroundings.tsx`
- [x] Ekspor `.glb`, kompres (Draco), dan taruh di `public/models/` — `npm run assets:compress`
- [x] Buat komponen R3F per model (ditulis tangan di `src/scene/models/`, bagian bergerak dicari lewat nama node)

**Selesai jika:** semua model tampil di scene dengan skala benar dan tanpa material hilang.

## Fase 3 — Simulasi petak (M2)

- [x] Store Zustand: `petak[25]`, `waktu`, `cuaca`, `kas`
- [x] Loop simulasi fixed timestep (1 tick/detik) terpisah dari render
- [x] Rumus kelembapan (penguapan, hujan, irigasi)
- [x] Rumus nutrisi dan pH
- [x] Rumus pertumbuhan dan kesehatan tanaman
- [x] Tahap tanaman: kosong → diolah → ditanam → vegetatif → generatif → matang → siap panen
- [x] Render padi dengan `InstancedMesh`, model berganti sesuai tahap
- [x] Shader angin pada padi
- [x] Klik petak untuk memilih dan menampilkan highlight
- [x] Panel petak (HTML overlay) menampilkan variabel
- [x] Kontrol kecepatan waktu (1×/2×/4×) dan jeda

**Selesai jika:** satu petak bisa ditanam dan tumbuh sampai siap panen, dan nilainya berubah sesuai kondisi.

## Fase 4 — Alat dan kontrol (M3)

- [x] Traktor: kendali manual (WASD) dan rute otomatis antar petak
- [x] Aksi olah tanah mengubah tahap petak
- [x] Drone: tandai petak → terbang → semprot → kembali mengisi daya
- [x] Sistem baterai dan BBM alat
- [x] Efek partikel semprotan drone
- [x] Pompa air + aliran air di saluran (shader air)
- [x] Combine harvester: panen petak matang, kapasitas bak, bongkar ke gubuk
- [x] Sensor tanah: beli, pasang, tampilkan data
- [x] Antrean tugas alat (bisa beri beberapa perintah berurutan)
- [x] Mode kamera ikuti alat

**Selesai jika:** satu siklus penuh (olah → tanam → airi → semprot → panen) bisa dijalankan memakai alat.

## Fase 5 — Cuaca dan event (M4)

- [x] Mesin cuaca: cerah, mendung, hujan, kemarau
- [x] Efek visual hujan (partikel), awan, dan perubahan cahaya
- [x] Prakiraan cuaca 1 hari di dashboard
- [x] Hama: kemunculan, penyebaran ke petak tetangga, efek ke kesehatan
- [x] Event acak: hujan deras, kekeringan, wereng, pompa rusak
- [x] Notifikasi event di HUD (toast)

**Selesai jika:** cuaca dan hama berubah tanpa input pemain dan memengaruhi simulasi.

## Fase 6 — Ekonomi dan skor (M5)

- [x] Biaya: benih, pupuk, pestisida, BBM, listrik
- [x] Pendapatan dari hasil panen + harga yang berfluktuasi
- [x] HUD kas dan ringkasan biaya
- [x] Layar akhir musim (hasil, efisiensi, skor)
- [x] Toko upgrade (drone, tangki, sensor, traktor)
- [x] Skor tertinggi di `localStorage`
- [x] Musim berikutnya dengan kas dan upgrade terbawa

**Selesai jika:** pemain bisa bermain beberapa musim dengan progres yang terasa.

## Fase 7 — UI dan tutorial

- [x] Dashboard dengan grafik (recharts): kelembapan, nutrisi, cuaca
- [x] Panel petak lengkap dengan tombol aksi
- [x] Tutorial 5 langkah (bisa dilewati)
- [x] Tooltip hover petak
- [x] Tombol pintasan keyboard untuk aksi utama
- [x] Terapkan gaya UI dari `STYLE.md` (panel kaca, warna, font)

**Selesai jika:** pemain baru bisa memahami cara main tanpa penjelasan luar.

## Fase 8 — Polesan visual (M6)

- [x] Post-processing sesuai `STYLE.md` (3 level kualitas)
- [x] Air dengan refleksi dan riak
- [x] Burung, capung, dan detail kecil agar scene padat
- [x] Siklus hari dengan lampu alat menyala saat malam
- [x] Suara latar dan efek (opsional, ada tombol mute)

## Fase 9 — Optimasi

- [x] Ukur: jumlah segitiga, draw call, dan FPS pada 3 level kualitas _(mode debug `?debug` atau F3; hasil di bawah)_
- [x] Kompres model (Draco) dan tekstur _(model total 0,6 MB; tidak ada tekstur gambar, warna lewat material dan vertex color)_
- [x] LOD: padi 2 tingkat per petak berdasarkan jarak kamera; pohon, gunung, dan desa cukup ringan sehingga tanpa LOD
- [x] Frustum culling (padi) dan lazy-load aset non-kritis (kelapa, desa, burung, dashboard)
- [x] Adaptive quality: turunkan kualitas otomatis jika FPS < 40 selama 3 detik _(diuji dengan beban CPU buatan: Tinggi → Sedang → Rendah)_
- [ ] Uji di laptop iGPU dan di HP (opsional) _(belum: hanya diuji di GPU headless yang tertahan 180 FPS, jadi angka iGPU nyata perlu diukur pemilik)_

**Hasil ukur** (kamera default, 9 petak tertanam, siang cerah, GPU headless Chrome):

| Kualitas | Draw call | Segitiga | Catatan |
|---|---|---|---|
| Rendah | ±155 | ±730k | tanpa composer, bayangan 1024, hujan 50% |
| Sedang | ±190 | ±770k | MSAA 4, N8AO setengah resolusi, bloom, vignette |
| Tinggi | ±190 | ±800k | + SMAA, N8AO penuh, bayangan 4096 |

Ukuran: JS awal ±563 KB gzip, dashboard (recharts) 123 KB gzip dimuat saat dibuka, semua model 0,6 MB, total `dist` 4,1 MB.
FPS: mencapai batas 180 di GPU headless, jadi target 45 FPS iGPU belum terbukti; adaptive quality menjadi pengaman.

**Selesai jika:** target FPS dan ukuran di `PRD.md` bagian 8 tercapai. _(ukuran tercapai; FPS iGPU menunggu uji perangkat nyata)_

## Fase 10 — Rilis

- [x] `npm run build` bebas error
- [x] Uji build lokal memakai path relatif _(dilayani dari subfolder `/game/`: 0 request gagal, 0 request eksternal, decoder Draco lokal)_
- [ ] Unggah isi `dist/` ke shared hosting (subfolder atau domain) _(menunggu akses hosting pemilik)_
- [ ] Cek MIME type `.glb` dan `.wasm` di hosting _(`public/.htaccess` sudah disiapkan dan ikut ke `dist/`; verifikasi di hosting nyata menunggu)_
- [ ] Uji di Chrome, Edge, Firefox _(baru Chromium; Edge sama mesinnya, Firefox belum diuji)_
- [x] Siapkan tangkapan layar untuk portofolio — `docs/screenshots/` _(video singkat belum)_

**Selesai jika:** game bisa dimainkan lewat URL publik. _(belum: build siap unggah, tetapi belum dipasang di hosting)_

---

## Catatan `.htaccess` (shared hosting Apache)

```apache
AddType model/gltf-binary .glb
AddType application/wasm .wasm
AddType application/javascript .js

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType model/gltf-binary "access plus 1 month"
  ExpiresByType image/webp "access plus 1 month"
</IfModule>
```

## Aturan kerja untuk Claude Code

1. Kerjakan satu fase per sesi, dan ringkas hasilnya di akhir.
2. Jangan ubah konvensi di `BLENDER.md` tanpa konfirmasi.
3. Semua angka (harga, durasi, batas) ada di `src/config/game.ts`, jangan hardcode.
4. Logika simulasi tidak boleh bergantung pada komponen React (agar mudah diuji).
5. Setelah tiap fase, jalankan build dan pastikan tidak ada error TypeScript.
