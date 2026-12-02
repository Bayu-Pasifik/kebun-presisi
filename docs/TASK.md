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

- [ ] Terrain sawah berteras + saluran irigasi
- [ ] Rumpun padi (3 variasi × 5 tahap pertumbuhan)
- [ ] Traktor
- [ ] Drone penyemprot
- [ ] Pompa air
- [ ] Sensor tanah + stasiun cuaca
- [ ] Combine harvester
- [ ] Gubuk tani, pohon kelapa, gunung latar
- [ ] Ekspor `.glb`, kompres (Draco/meshopt), dan taruh di `public/models/`
- [ ] Buat komponen R3F per model (gunakan `gltfjsx`)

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

- [ ] Mesin cuaca: cerah, mendung, hujan, kemarau
- [ ] Efek visual hujan (partikel), awan, dan perubahan cahaya
- [ ] Prakiraan cuaca 1 hari di dashboard
- [ ] Hama: kemunculan, penyebaran ke petak tetangga, efek ke kesehatan
- [ ] Event acak: hujan deras, kekeringan, wereng, pompa rusak
- [ ] Notifikasi event di HUD (toast)

**Selesai jika:** cuaca dan hama berubah tanpa input pemain dan memengaruhi simulasi.

## Fase 6 — Ekonomi dan skor (M5)

- [ ] Biaya: benih, pupuk, pestisida, BBM, listrik
- [ ] Pendapatan dari hasil panen + harga yang berfluktuasi
- [ ] HUD kas dan ringkasan biaya
- [ ] Layar akhir musim (hasil, efisiensi, skor)
- [ ] Toko upgrade (drone, tangki, sensor, traktor)
- [ ] Skor tertinggi di `localStorage`
- [ ] Musim berikutnya dengan kas dan upgrade terbawa

**Selesai jika:** pemain bisa bermain beberapa musim dengan progres yang terasa.

## Fase 7 — UI dan tutorial

- [ ] Dashboard dengan grafik (recharts): kelembapan, nutrisi, cuaca
- [ ] Panel petak lengkap dengan tombol aksi
- [ ] Tutorial 5 langkah (bisa dilewati)
- [ ] Tooltip hover petak
- [ ] Tombol pintasan keyboard untuk aksi utama
- [ ] Terapkan gaya UI dari `STYLE.md` (panel kaca, warna, font)

**Selesai jika:** pemain baru bisa memahami cara main tanpa penjelasan luar.

## Fase 8 — Polesan visual (M6)

- [ ] Post-processing sesuai `STYLE.md` (3 level kualitas)
- [ ] Air dengan refleksi dan riak
- [ ] Burung, capung, dan detail kecil agar scene padat
- [ ] Siklus hari dengan lampu alat menyala saat malam
- [ ] Suara latar dan efek (opsional, ada tombol mute)

## Fase 9 — Optimasi

- [ ] Ukur: jumlah segitiga, draw call, dan FPS pada 3 level kualitas
- [ ] Kompres model (Draco/meshopt) dan tekstur (resize atau KTX2)
- [ ] LOD untuk gunung, pohon, dan bangunan jauh
- [ ] Frustum culling dan lazy-load aset non-kritis
- [ ] Adaptive quality: turunkan kualitas otomatis jika FPS < 40 selama 3 detik
- [ ] Uji di laptop iGPU dan di HP (opsional)

**Selesai jika:** target FPS dan ukuran di `PRD.md` bagian 8 tercapai.

## Fase 10 — Rilis

- [x] `npm run build` bebas error
- [x] Uji build lokal (`npm run preview`) memakai path relatif
- [x] Unggah isi `dist/` ke shared hosting (subfolder atau domain)
- [x] Cek MIME type `.glb` dan `.wasm` di hosting (tambahkan di `.htaccess` jika perlu)
- [x] Uji di Chrome, Edge, Firefox
- [x] Siapkan tangkapan layar dan video singkat untuk portofolio

**Selesai jika:** game bisa dimainkan lewat URL publik.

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
