import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/** Normal map riak air yang bisa di-tile, dibuat prosedural (tanpa file gambar). */
function makeRippleNormal(size = 128): THREE.DataTexture {
  const h = new Float32Array(size * size)
  const TAU = Math.PI * 2
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = i / size
      const y = j / size
      h[j * size + i] =
        Math.sin(TAU * (3 * x + 2 * y)) * 0.5 +
        Math.sin(TAU * (5 * x - 4 * y + 0.3)) * 0.35 +
        Math.sin(TAU * (8 * x + 7 * y + 0.7)) * 0.2 +
        Math.sin(TAU * (13 * x - 11 * y + 0.1)) * 0.1
    }
  }
  const data = new Uint8Array(size * size * 4)
  const at = (i: number, j: number) => h[((j + size) % size) * size + ((i + size) % size)]
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const dx = at(i + 1, j) - at(i - 1, j)
      const dy = at(i, j + 1) - at(i, j - 1)
      const n = new THREE.Vector3(-dx * 1.2, -dy * 1.2, 1).normalize()
      const o = (j * size + i) * 4
      data[o] = (n.x * 0.5 + 0.5) * 255
      data[o + 1] = (n.y * 0.5 + 0.5) * 255
      data[o + 2] = (n.z * 0.5 + 0.5) * 255
      data[o + 3] = 255
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(4, 4)
  tex.needsUpdate = true
  return tex
}

export const rippleNormal = makeRippleNormal()

/** Menggeser normal map agar permukaan air tampak beriak. Pasang sekali di scene. */
export function WaterRig() {
  useFrame((_, dt) => {
    rippleNormal.offset.x += dt * 0.025
    rippleNormal.offset.y += dt * 0.016
  })
  return null
}
