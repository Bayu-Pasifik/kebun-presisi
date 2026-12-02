// Kompres semua exports/*.glb (Draco) ke public/models/ memakai gltf-transform.
// Pakai: npm run assets:compress
// Hanya `draco`: optimize penuh akan menggabungkan mesh dan menghilangkan nama node yang dicari kode.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const src = 'exports'
const dst = 'public/models'
mkdirSync(dst, { recursive: true })

for (const f of readdirSync(src).filter((n) => n.endsWith('.glb'))) {
  execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['gltf-transform', 'draco', join(src, f), join(dst, f)], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
}
