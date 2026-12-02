import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { EQUIP, GAME, QUALITY_PRESETS, SIM } from '../config/game'
import { useGame } from '../store/useGame'
import { atmosphere } from './Weather'
import { WeatherStation } from './models/Props'

function rand(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

// Placeholder prosedural untuk lingkungan; diganti aset lingkungan.blend (BLENDER.md 6.8).

const FIELD_HALF = (GAME.grid.size * SIM.plotPitch) / 2

/** Rentang pegunungan jauh: plane dengan tinggi bergelombang dan warna per ketinggian. */
function mountainGeometry(width: number, depth: number, seed: number) {
  const g = new THREE.PlaneGeometry(width, depth, 160, 24)
  g.rotateX(-Math.PI / 2)
  const pos = g.attributes.position
  const col = new Float32Array(pos.count * 3)
  const c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    const edge = 1 - Math.abs(z) / (depth / 2) // 1 di tengah jalur, 0 di tepi
    const n =
      Math.sin(x * 0.012 + seed) * 0.5 + Math.sin(x * 0.031 + seed * 2.3) * 0.3 + Math.sin(x * 0.083 + seed * 4.1) * 0.15
    const h = Math.max(0, (n + 0.8) * 55 * Math.pow(edge, 1.4))
    pos.setY(i, h)
    const t = Math.min(1, h / 80)
    c.set('#4d7a3a').lerp(new THREE.Color('#7b8a6a'), t * 1.2).lerp(new THREE.Color('#aab4b8'), Math.max(0, t - 0.7) * 3)
    col.set([c.r, c.g, c.b], i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  g.computeVertexNormals()
  return g
}

function Mountains() {
  const back = useMemo(() => mountainGeometry(520, 90, 1), [])
  const side = useMemo(() => mountainGeometry(520, 90, 5), [])
  const mat = <meshStandardMaterial vertexColors roughness={1} />
  return (
    <>
      <mesh geometry={back} position={[0, -2, -215]}>{mat}</mesh>
      <mesh geometry={side} position={[-215, -2, 0]} rotation-y={Math.PI / 2}>{mat}</mesh>
      <mesh geometry={side} position={[215, -2, 0]} rotation-y={-Math.PI / 2}>{mat}</mesh>
    </>
  )
}

/** Pohon kelapa dari coconut.glb: 3 variasi, tiap bagian (batang, pelepah, buah) InstancedMesh. */
const COCONUT = './models/coconut.glb'
useGLTF.preload(COCONUT)
const PARTS = ['trunk', 'fronds', 'nuts'] as const

function CoconutTrees() {
  const gltf = useGLTF(COCONUT)
  const quality = useGame((s) => s.quality)
  const count = QUALITY_PRESETS[quality].trees

  const group = useMemo(() => {
    const g = new THREE.Group()
    const per = Math.ceil(count / 3)
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    const p = new THREE.Vector3()
    const s = new THREE.Vector3()
    for (let v = 1; v <= 3; v++) {
      const meshes = PARTS.map((part) => {
        const src = gltf.nodes[`coconut_v${v}_${part}`] as THREE.Mesh
        const im = new THREE.InstancedMesh(src.geometry, src.material, per)
        im.castShadow = true
        im.receiveShadow = part === 'trunk'
        im.frustumCulled = false
        return im
      })
      let n = 0
      for (let k = 0; k < per; k++) {
        const i = (v - 1) * per + k
        if (i >= count) break
        // cincin di sekitar lahan, hindari jalan dan area gubuk
        const a = rand(i) * Math.PI * 2
        const r = FIELD_HALF + 14 + rand(i + 40) * 60
        const x = Math.cos(a) * r
        const z = Math.sin(a) * r
        if (z > 20 && Math.abs(x) < 14) continue
        q.setFromEuler(e.set(0, rand(i + 100) * Math.PI * 2, 0))
        const sc = 0.9 + rand(i + 80) * 0.3
        m.compose(p.set(x, 0, z), q, s.set(sc, sc, sc))
        for (const im of meshes) im.setMatrixAt(n, m)
        n++
      }
      for (const im of meshes) {
        im.count = n
        im.instanceMatrix.needsUpdate = true
        g.add(im)
      }
    }
    return g
  }, [gltf, count])

  return <primitive object={group} />
}

/** Desa kecil di kejauhan + asap tipis. */
function Village() {
  const houses = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        x: 70 + (i % 3) * 14 + rand(i) * 4,
        z: -120 - Math.floor(i / 3) * 12 + rand(i + 3) * 3,
        w: 5 + rand(i + 5) * 2,
        c: ['#e8d9b8', '#d9c7a0', '#c9b88f'][i % 3],
      })),
    [],
  )
  const smoke = useRef<THREE.InstancedMesh>(null!)
  const m = useMemo(() => new THREE.Matrix4(), [])
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3() }), [])
  const SM = 14
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    for (let i = 0; i < SM; i++) {
      const life = ((t * 0.08 + i / SM) % 1)
      const hx = houses[i % 3]
      const sz = 1.5 + life * 5
      m.compose(
        tmp.p.set(hx.x + life * 6 + Math.sin(t + i) * 0.6, 8 + life * 38, hx.z),
        tmp.q,
        tmp.s.set(sz, sz, sz),
      )
      smoke.current.setMatrixAt(i, m)
    }
    smoke.current.instanceMatrix.needsUpdate = true
    const mat = smoke.current.material as THREE.MeshBasicMaterial
    mat.opacity = 0.16 * (1 - atmosphere.overcast * 0.4)
  })
  return (
    <>
      {houses.map((h, i) => (
        <group key={i} position={[h.x, 0, h.z]}>
          <mesh position-y={2} castShadow>
            <boxGeometry args={[h.w, 4, h.w * 0.9]} />
            <meshStandardMaterial color={h.c} roughness={1} />
          </mesh>
          <mesh position-y={5} rotation-y={Math.PI / 4} castShadow>
            <coneGeometry args={[h.w * 0.85, 2.4, 4]} />
            <meshStandardMaterial color="#9a4b2f" roughness={1} />
          </mesh>
        </group>
      ))}
      <instancedMesh ref={smoke} args={[undefined, undefined, SM]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial color="#cfcfcf" transparent opacity={0.16} depthWrite={false} />
      </instancedMesh>
    </>
  )
}

/** Bunga liar kecil di pematang. */
function Wildflowers() {
  const quality = useGame((s) => s.quality)
  const count = QUALITY_PRESETS[quality].flowers
  const ref = useRef<THREE.InstancedMesh>(null!)
  useEffect(() => {
    const m = new THREE.Matrix4()
    const c = new THREE.Color()
    const palette = ['#ffffff', '#ffd84a', '#c58bf2', '#ff7aa8']
    const span = GAME.grid.size * SIM.plotPitch
    for (let i = 0; i < count; i++) {
      const line = Math.floor(rand(i) * (GAME.grid.size + 1))
      const along = (rand(i + 11) - 0.5) * span
      const o = (line - GAME.grid.size / 2) * SIM.plotPitch + (rand(i + 7) - 0.5) * 0.3
      const horizontal = rand(i + 3) > 0.5
      const x = horizontal ? along : o
      const z = horizontal ? o : along
      m.makeTranslation(x, 0.45 + rand(i + 5) * 0.12, z)
      ref.current.setMatrixAt(i, m)
      ref.current.setColorAt(i, c.set(palette[i % palette.length]))
    }
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
  }, [count])
  return (
    <instancedMesh key={count} ref={ref} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.06, 6, 5]} />
      <meshStandardMaterial roughness={0.7} />
    </instancedMesh>
  )
}

/** Jalan tanah dari gubuk ke arah penonton, plus properti kecil. */
function RoadAndProps() {
  const [hx, hz] = EQUIP.hut
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, hz + 80]} receiveShadow>
        <planeGeometry args={[6, 200]} />
        <meshStandardMaterial color="#a8865c" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[(hx + EQUIP.units.tractor.home[0]) / 2, 0.035, 29]} receiveShadow>
        <planeGeometry args={[60, 5]} />
        <meshStandardMaterial color="#a8865c" roughness={1} />
      </mesh>
      {/* drum air, peti, jerigen */}
      <mesh position={[-4, 0.6, hz + 2]} castShadow>
        <cylinderGeometry args={[0.5, 0.5, 1.2, 14]} />
        <meshStandardMaterial color="#2f6fa8" roughness={0.6} />
      </mesh>
      <mesh position={[4.5, 0.35, hz + 2.2]} castShadow>
        <boxGeometry args={[0.9, 0.7, 0.9]} />
        <meshStandardMaterial color="#9a7a4e" roughness={1} />
      </mesh>
      <mesh position={[-5.2, 0.3, hz + 1.2]} castShadow>
        <boxGeometry args={[0.4, 0.6, 0.25]} />
        <meshStandardMaterial color="#d6402f" roughness={0.6} />
      </mesh>
    </>
  )
}

export default function Surroundings() {
  return (
    <>
      <Mountains />
      <CoconutTrees />
      <Village />
      <WeatherStation position={[24, 0, 31]} />
      <Wildflowers />
      <RoadAndProps />
    </>
  )
}
