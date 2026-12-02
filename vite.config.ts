import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' agar jalan di subfolder shared hosting
export default defineConfig({
  base: './',
  plugins: [react()],
})
