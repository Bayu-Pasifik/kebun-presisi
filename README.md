# Sawah Presisi

Simulasi pertanian presisi 3D di browser. Kelola satu lahan padi 5×5 petak dari olah tanah sampai panen memakai sensor tanah,
drone penyemprot, traktor, pompa air, dan combine harvester. Cuaca berubah, hama dan kerusakan alat muncul acak, dan skor
dihitung dari hasil panen, efisiensi air dan pupuk, serta sisa modal.

React + React Three Fiber + Zustand. Model 3D dibuat di Blender (skrip Python di `blender/scripts/`). Build statis, tanpa backend.

![Lahan saat hujan](docs/screenshots/02-lahan.png)

## Menjalankan

```bash
npm install
npm run dev          # http://localhost:5173  (tambah ?debug untuk FPS, draw call, segitiga)
npm run build        # hasil di dist/
npm run preview      # uji build lokal
```

## Cara bermain

1. Klik petak. Tombol **Olah** mengirim traktor, **Tanam** menabur benih, **Airi** memakai pompa, **Pupuk** dan **Semprot** memakai drone.
2. Pasang sensor agar kelembapan, nutrisi, kesehatan, dan hama petak terbaca.
3. Saat padi kuning keemasan, kirim combine dengan **Panen**; hasil dijual saat dibongkar di gubuk.
4. Musim berakhir setelah ±12 menit. Lihat skor, beli upgrade, lalu mulai musim berikutnya.

Pintasan: `Spasi` jeda, `1 2 3` kecepatan, `O N I P E H` aksi petak, `T` traktor manual (WASD), `B` dashboard, `M` suara, `?` bantuan.

## Struktur

```
src/sim        logika simulasi murni (petak, cuaca, event, alat, ekonomi), tanpa React
src/store      state Zustand (sim, alat, UI, musim, toast)
src/scene      scene R3F (padi instanced, alat, cuaca, air, satwa, post-processing)
src/ui         HUD, panel petak, dashboard, tutorial, layar akhir musim
src/config     semua angka game di game.ts (harga, durasi, kualitas, upgrade)
blender/       skrip generator aset dan file .blend
exports/       .glb mentah dari Blender
public/models  .glb terkompres (Draco), public/draco decoder lokal
docs/          PRD, STYLE, BLENDER, TASK
```

## Aset 3D

```bash
# di Blender (via MCP): jalankan blender/scripts/common.py lalu rice.py / vehicles.py / props.py
npm run assets:compress    # exports/*.glb -> public/models/*.glb (Draco)
```

Detail anggaran segitiga dan status tiap aset ada di `docs/BLENDER.md`.

## Deploy ke shared hosting

1. `npm run build`
2. Unggah **isi** `dist/` ke domain atau subfolder (path relatif, `base: './'`). Buka dengan garis miring penutup, mis. `https://situs.id/game/`.
3. `dist/.htaccess` sudah mengatur MIME `.glb`/`.wasm`, kompresi, dan cache (Apache). Di Nginx, tambahkan MIME yang sama.

Butuh browser dengan WebGL2 (Chrome, Edge, Firefox terbaru). Pada FPS rendah, kualitas grafis turun otomatis.
