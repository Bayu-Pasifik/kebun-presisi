import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GAME, SIM } from '../config/game'
import { plotCenter, useSim } from '../store/useSim'
import type { Plot } from '../sim/types'

const PER_SIDE = Math.floor(GAME.grid.plotSize / SIM.riceSpacing) - 1
const PER_PLOT = PER_SIDE * PER_SIDE
const TOTAL = PER_PLOT * GAME.grid.size * GAME.grid.size

const C_YOUNG = new THREE.Color('#7cc242')
const C_GROWN = new THREE.Color('#3f8f2e')
const C_RIPE = new THREE.Color('#d9a93a')
const C_WILT = new THREE.Color('#b9a35a')
const C_PEST = new THREE.Color('#8a4b1f')

/** Rumpun padi prosedural (placeholder sampai aset Blender): bilah melengkung. */
function createClumpGeometry(blades = 8, segs = 5): THREE.BufferGeometry {
  const pos: number[] = []
  const idx: number[] = []
  for (let b = 0; b < blades; b++) {
    const yaw = (b / blades) * Math.PI * 2 + (b % 2) * 0.3
    const lean = 0.25 + (b % 3) * 0.12
    const len = 0.85 + (b % 4) * 0.05
    const base = pos.length / 3
    for (let s = 0; s <= segs; s++) {
      const t = s / segs
      const r = (t * t * lean * 0.9) + 0.01 // jarak mendatar, makin melengkung
      const y = t * len
      const w = 0.018 * (1 - t * 0.9)
      const cx = Math.cos(yaw)
      const cz = Math.sin(yaw)
      // lebar bilah tegak lurus arah condong
      pos.push(cx * r - cz * w, y, cz * r + cx * w)
      pos.push(cx * r + cz * w, y, cz * r - cx * w)
    }
    for (let s = 0; s < segs; s++) {
      const a = base + s * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// Acak deterministik agar tata letak tetap sama antar render
function rand(seed: number) {
  const x = Math.sin(seed * 127.1) * 43758.5453
  return x - Math.floor(x)
}

function plotHeight(p: Plot): number {
  const H = SIM.riceHeight
  if (p.stage === 'kosong' || p.stage === 'diolah') return 0
  if (p.stage === 'siap_panen') return H.siap_panen
  const t = SIM.stageThresholds
  const [lo, hi, hLo, hHi] =
    p.progress < t.ditanam
      ? [0, t.ditanam, 0.15, H.ditanam]
      : p.progress < t.vegetatif
        ? [t.ditanam, t.vegetatif, H.ditanam, H.vegetatif]
        : p.progress < t.generatif
          ? [t.vegetatif, t.generatif, H.vegetatif, H.generatif]
          : [t.generatif, 100, H.generatif, H.matang]
  return THREE.MathUtils.lerp(hLo, hHi, (p.progress - lo) / (hi - lo))
}

const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _e = new THREE.Euler()
const _p = new THREE.Vector3()
const _s = new THREE.Vector3()
const _c = new THREE.Color()

export default function Rice() {
  const mesh = useRef<THREE.InstancedMesh>(null!)
  const last = useRef<unknown>(null)
  const uTime = useRef({ value: 0 })
  const geometry = useMemo(() => createClumpGeometry(), [])

  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.65, side: THREE.DoubleSide })
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uTime.current
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float h = clamp(position.y, 0.0, 1.0);
          float ph = instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.25;
          transformed.x += sin(uTime * 1.8 + ph) * 0.09 * h * h;
          transformed.z += cos(uTime * 1.4 + ph * 1.3) * 0.06 * h * h;`,
        )
    }
    return m
  }, [])

  // Posisi dasar tiap rumpun (tetap), dihitung sekali
  const base = useMemo(() => {
    const arr: { x: number; z: number; yaw: number; k: number }[] = []
    for (let id = 0; id < GAME.grid.size * GAME.grid.size; id++) {
      const [cx, cz] = plotCenter(id, SIM.plotPitch)
      for (let i = 0; i < PER_SIDE; i++) {
        for (let j = 0; j < PER_SIDE; j++) {
          const seed = id * 1000 + i * 31 + j
          const off = ((PER_SIDE - 1) / 2) * SIM.riceSpacing
          arr.push({
            x: cx + i * SIM.riceSpacing - off + (rand(seed) - 0.5) * 0.15,
            z: cz + j * SIM.riceSpacing - off + (rand(seed + 7) - 0.5) * 0.15,
            yaw: rand(seed + 13) * Math.PI * 2,
            k: 0.85 + rand(seed + 29) * 0.3, // variasi tinggi
          })
        }
      }
    }
    return arr
  }, [])

  const update = (plots: Plot[]) => {
    const im = mesh.current
    for (let id = 0; id < plots.length; id++) {
      const p = plots[id]
      const h = plotHeight(p)
      // warna: hijau muda -> hijau tua -> emas; layu jika sehat rendah
      const t = p.stage === 'siap_panen' ? 1 : p.progress / 100
      if (t < 0.5) _c.copy(C_YOUNG).lerp(C_GROWN, t / 0.5)
      else _c.copy(C_GROWN).lerp(C_RIPE, (t - 0.5) / 0.5)
      const stress = THREE.MathUtils.clamp(1 - p.health / 60, 0, 1)
      const dryStress = THREE.MathUtils.clamp((30 - p.moisture) / 30, 0, 1)
      _c.lerp(C_WILT, Math.max(stress * 0.8, dryStress * 0.6))
      // bercak cokelat saat terserang hama
      _c.lerp(C_PEST, THREE.MathUtils.clamp((p.pest - 20) / 80, 0, 1) * 0.7)
      const dry = p.moisture < SIM.stress.moisture ? 0.8 : 1
      for (let n = 0; n < PER_PLOT; n++) {
        const i = id * PER_PLOT + n
        const b = base[i]
        const sy = h * b.k * dry
        const sxz = h === 0 ? 0 : 0.6 + 0.4 * h
        _p.set(b.x, 0.05, b.z)
        _q.setFromEuler(_e.set(0, b.yaw, 0))
        _s.set(sxz, sy === 0 ? 0.0001 : sy, sxz)
        im.setMatrixAt(i, _m.compose(_p, _q, _s))
        im.setColorAt(i, _c)
      }
    }
    im.instanceMatrix.needsUpdate = true
    if (im.instanceColor) im.instanceColor.needsUpdate = true
  }

  useEffect(() => {
    update(useSim.getState().plots)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useFrame(({ clock }) => {
    uTime.current.value = clock.elapsedTime
    const plots = useSim.getState().plots
    if (last.current !== plots) {
      last.current = plots
      update(plots)
    }
  })

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, material, TOTAL]}
      castShadow
      receiveShadow
      frustumCulled={false}
    />
  )
}
