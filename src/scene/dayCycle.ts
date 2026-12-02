import * as THREE from 'three'

// Kunci warna matahari sepanjang hari: [jam, warna, intensitas]
const SUN_KEYS: [number, string, number][] = [
  [0, '#4a66b0', 0.25],
  [5, '#6a7fc0', 0.35],
  [6.5, '#ffc27a', 1.4],
  [9, '#fff1d6', 2.6],
  [13, '#ffffff', 3.2],
  [16.5, '#fff1d6', 2.6],
  [18, '#ff9a4d', 1.5],
  [19.5, '#7a82c0', 0.5],
  [24, '#4a66b0', 0.25],
]

// Warna langit/kabut: [jam, warna]
const SKY_KEYS: [number, string][] = [
  [0, '#14204a'],
  [5, '#3a4f8a'],
  [6.5, '#f5b87a'],
  [9, '#8ec9f0'],
  [16, '#8ec9f0'],
  [18, '#f0955a'],
  [19.5, '#3a4f8a'],
  [24, '#14204a'],
]

const _a = new THREE.Color()
const _b = new THREE.Color()

function segment(keys: { 0: number }[], h: number) {
  let i = 0
  while (i < keys.length - 2 && h >= keys[i + 1][0]) i++
  const t = THREE.MathUtils.clamp(
    (h - keys[i][0]) / (keys[i + 1][0] - keys[i][0]),
    0,
    1,
  )
  return { i, t }
}

/** Isi `out` dengan warna matahari, kembalikan intensitas. */
export function sunColor(h: number, out: THREE.Color): number {
  const { i, t } = segment(SUN_KEYS, h)
  out.copy(_a.set(SUN_KEYS[i][1])).lerp(_b.set(SUN_KEYS[i + 1][1]), t)
  return THREE.MathUtils.lerp(SUN_KEYS[i][2], SUN_KEYS[i + 1][2], t)
}

export function skyColor(h: number, out: THREE.Color) {
  const { i, t } = segment(SKY_KEYS, h)
  out.copy(_a.set(SKY_KEYS[i][1])).lerp(_b.set(SKY_KEYS[i + 1][1]), t)
}

// Matahari terbit jam 6, terbenam jam 18
export function sunPosition(h: number, radius = 80, out = new THREE.Vector3()) {
  const angle = ((h - 6) / 24) * Math.PI * 2
  return out.set(Math.cos(angle) * radius, Math.sin(angle) * radius, radius * 0.3)
}
