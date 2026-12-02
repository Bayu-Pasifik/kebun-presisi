import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' agar jalan di subfolder shared hosting
export default defineConfig({
  base: './',
  plugins: [react()],
  // Pemecahan vendor manual diuji dan justru memperbesar total (hilang tree-shaking), jadi dibiarkan bawaan.
  // Dashboard (recharts) sudah lazy-load lewat dynamic import.
  build: { chunkSizeWarningLimit: 1500 },
})
