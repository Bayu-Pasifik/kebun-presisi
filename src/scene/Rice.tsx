import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { GAME, QUALITY_PRESETS, SIM } from '../config/game'
import { useGame } from '../store/useGame'
import { plotCenter, useSim } from '../store/useSim'
import type { Plot, Stage } from '../sim/types'

const MODEL = './models/rice.glb'
useGLTF.preload(MODEL)

const PER_SIDE = Math.floor(GAME.grid.plotSize / SIM.riceSpacing) - 1
const PER_PLOT = PER_SIDE * PER_SIDE
const TOTAL = PER_PLOT * GAME.grid.size * GAME.grid.size
const VARIANTS = 3

// Tahap pada model (1..5) menurut tahap simulasi; kosong/diolah tidak ada tanaman
const STAGE_INDEX: Partial<Record<Stage, number>> = {
  ditanam: 1,
  vegetatif: 2,
  generatif: 3,
  matang: 4,
  siap_panen: 5,
}

const C_WILT = new THREE.Color('#d8c77a')
const C_PEST = new THREE.Color('#a8683a')

/** Rentang progres tiap tahap, untuk skala tumbuh halus di dalam tahap. */
function stageFrac(p: Plot): number {
  const t = SIM.stageThresholds
  switch (p.stage) {
    case 'ditanam':
      return p.progress / t.ditanam
    case 'vegetatif':
      return (p.progress - t.ditanam) / (t.vegetatif - t.ditanam)
    case 'generatif':
      return (p.progress - t.vegetatif) / (t.generatif - t.vegetatif)
    case 'matang':
      return (p.progress - t.generatif) / (100 - t.generatif)
    default:
      return 1
  }
}

function rand(seed: number) {
  const x = Math.sin(seed * 127.1) * 43758.5453
  return x - Math.floor(x)
}

const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _e = new THREE.Euler()
const _p = new THREE.Vector3()
const _s = new THREE.Vector3()
const _c = new THREE.Color()

export default function Rice() {
  const gltf = useGLTF(MODEL)
  const quality = useGame((s) => s.quality)
  const camera = useThree((s) => s.camera)
  const uTime = useRef({ value: 0 })
  const lodRadius = QUALITY_PRESETS[quality].lodRadius

  // Material dari GLB + angin di vertex shader
  const material = useMemo(() => {
    const src = (gltf.nodes.rice_v1_s1_lod0 as THREE.Mesh).material as THREE.MeshStandardMaterial
    const m = src.clone()
    m.side = THREE.DoubleSide
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uTime.current
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float h = clamp(position.y, 0.0, 1.0);
          float ph = instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.25;
          transformed.x += sin(uTime * 1.8 + ph) * 0.07 * h * h;
          transformed.z += cos(uTime * 1.4 + ph * 1.3) * 0.05 * h * h;`,
        )
    }
    return m
  }, [gltf])

  // Satu InstancedMesh per (varian, tahap, lod); jumlah instance diatur dinamis
  const group = useMemo(() => {
    const g = new THREE.Group()
    for (let v = 1; v <= VARIANTS; v++) {
      for (let s = 1; s <= 5; s++) {
        for (let l = 0; l <= 1; l++) {
          const src = gltf.nodes[`rice_v${v}_s${s}_lod${l}`] as THREE.Mesh
          const im = new THREE.InstancedMesh(src.geometry, material, TOTAL)
          im.name = `${v}-${s}-${l}`
          im.count = 0
          im.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.5, 0), 40) // seluruh lahan
          im.frustumCulled = true
          im.castShadow = true
          im.receiveShadow = true
          im.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
          im.setColorAt(0, _c.set('#ffffff')) // alokasi instanceColor
          g.add(im)
        }
      }
    }
    return g
  }, [gltf, material])

  const meshes = useMemo(() => {
    const map = new Map<string, THREE.InstancedMesh>()
    for (const c of group.children) map.set(c.name, c as THREE.InstancedMesh)
    return map
  }, [group])

  // Posisi dasar tiap rumpun (tetap), dihitung sekali
  const base = useMemo(() => {
    const arr: { x: number; z: number; yaw: number; k: number; v: number }[] = []
    for (let id = 0; id < GAME.grid.size * GAME.grid.size; id++) {
      const [cx, cz] = plotCenter(id, SIM.plotPitch)
      const off = ((PER_SIDE - 1) / 2) * SIM.riceSpacing
      for (let i = 0; i < PER_SIDE; i++) {
        for (let j = 0; j < PER_SIDE; j++) {
          const seed = id * 1000 + i * 31 + j
          arr.push({
            x: cx + i * SIM.riceSpacing - off + (rand(seed) - 0.5) * 0.2,
            z: cz + j * SIM.riceSpacing - off + (rand(seed + 7) - 0.5) * 0.2,
            yaw: rand(seed + 13) * Math.PI * 2,
            k: 0.88 + rand(seed + 29) * 0.24,
            v: 1 + Math.floor(rand(seed + 41) * VARIANTS),
          })
        }
      }
    }
    return arr
  }, [])

  const lodOf = useRef<Uint8Array>(new Uint8Array(GAME.grid.size * GAME.grid.size))
  const last = useRef<unknown>(null)
  const dirty = useRef(true)

  const update = (plots: Plot[]) => {
    for (const im of meshes.values()) im.count = 0
    for (let id = 0; id < plots.length; id++) {
      const p = plots[id]
      const s = STAGE_INDEX[p.stage]
      if (!s) continue
      const lod = lodOf.current[id]
      const grow = 0.72 + 0.28 * Math.min(1, Math.max(0, stageFrac(p)))
      const dry = p.moisture < SIM.stress.moisture ? 0.85 : 1
      const stress = THREE.MathUtils.clamp(1 - p.health / 60, 0, 1)
      const dryStress = THREE.MathUtils.clamp((30 - p.moisture) / 30, 0, 1)
      const pest = THREE.MathUtils.clamp((p.pest - 20) / 80, 0, 1)
      for (let n = 0; n < PER_PLOT; n++) {
        const b = base[id * PER_PLOT + n]
        const im = meshes.get(`${b.v}-${s}-${lod}`)!
        const i = im.count++
        _p.set(b.x, 0.05, b.z)
        _q.setFromEuler(_e.set(0, b.yaw, 0))
        const sy = grow * b.k * dry
        _s.set(grow * (0.95 + 0.1 * b.k), sy, grow * (0.95 + 0.1 * b.k))
        im.setMatrixAt(i, _m.compose(_p, _q, _s))
        // Tint di atas warna yang sudah di-bake: putih = sehat
        const v = 0.9 + 0.2 * b.k
        _c.setRGB(v, v, v)
        _c.lerp(C_WILT, Math.max(stress * 0.8, dryStress * 0.6))
        _c.lerp(C_PEST, pest * 0.7)
        im.setColorAt(i, _c)
      }
    }
    for (const im of meshes.values()) {
      im.instanceMatrix.needsUpdate = true
      if (im.instanceColor) im.instanceColor.needsUpdate = true
    }
  }

  // LOD per petak berdasarkan jarak kamera, dicek ~3x/detik
  const lodTimer = useRef(0)
  const refreshLod = () => {
    let changed = false
    for (let id = 0; id < lodOf.current.length; id++) {
      const [cx, cz] = plotCenter(id, SIM.plotPitch)
      const d = Math.hypot(camera.position.x - cx, camera.position.y, camera.position.z - cz)
      const lod = d < lodRadius ? 0 : 1
      if (lod !== lodOf.current[id]) {
        lodOf.current[id] = lod
        changed = true
      }
    }
    return changed
  }

  useEffect(() => {
    refreshLod()
    update(useSim.getState().plots)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meshes, lodRadius])

  useFrame(({ clock }, dt) => {
    uTime.current.value = clock.elapsedTime
    lodTimer.current += dt
    if (lodTimer.current > 0.35) {
      lodTimer.current = 0
      if (refreshLod()) dirty.current = true
    }
    const plots = useSim.getState().plots
    if (last.current !== plots || dirty.current) {
      last.current = plots
      dirty.current = false
      update(plots)
    }
  })

  return <primitive object={group} />
}
