import { useGLTF } from '@react-three/drei'

// Harus diimpor PERTAMA di main.tsx: useGLTF.preload() di modul lain membuat loader Draco
// saat modul dievaluasi, jadi path decoder lokal harus sudah terpasang sebelum itu.
// Path relatif ke halaman (base './') agar jalan di subfolder shared hosting dan tanpa CDN.
useGLTF.setDecoderPath('./draco/')
