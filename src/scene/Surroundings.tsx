import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { EQUIP, GAME, QUALITY_PRESETS, SIM } from '../config/game'
import { useGame } from '../store/useGame'
import { atmosphere } from './Weather'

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

/** Pohon kelapa: batang miring + pelepah melengkung, semuanya instanced. */
function CoconutTrees() {
  const quality = useGame((s) => s.quality)
  const count = QUALITY_PRESETS[quality].trees
  const trunks = useRef<THREE.InstancedMesh>(null!)
  const fronds = useRef<THREE.InstancedMesh>(null!)
  const FR = 9

  const trunkGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.22, 0.38, 1, 8, 6, true)
    g.translate(0, 0.5, 0)
    return g
  }, [])
  const frondGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.9, 5, 2, 6)
    g.translate(0, 2.5, 0)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i)
      const t = y / 5
      p.setZ(i, -t * t * 2.6) // melengkung ke bawah
      p.setX(i, p.getX(i) * (1 - t * 0.85)) // meruncing
    }
    g.rotateX(Math.PI / 2 - 0.5)
    g.computeVertexNormals()
    return g
  }, [])

  useEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    const p = new THREE.Vector3()
    const s = new THREE.Vector3()
    const top = new THREE.Vector3()
    for (let i = 0; i < count; i++) {
      // sebar di cincin sekitar lahan, hindari jalan dan area depan
      const a = rand(i) * Math.PI * 2
      const r = FIELD_HALF + 14 + rand(i + 40) * 60
      const x = Math.cos(a) * r
      const z = Math.sin(a) * r
      if (z > 20 && Math.abs(x) < 14) continue // jalan dan gubuk
      const h = 11 + rand(i + 80) * 4
      const lean = 0.12 + rand(i + 90) * 0.12
      const yaw = rand(i + 100) * Math.PI * 2
      p.set(x, 0, z)
      q.setFromEuler(e.set(lean, yaw, 0, 'YXZ'))
      s.set(1, h, 1)
      trunks.current.setMatrixAt(i, m.compose(p, q, s))
      top.set(0, h, 0).applyQuaternion(q).add(p)
      for (let f = 0; f < FR; f++) {
        const fy = (f / FR) * Math.PI * 2 + rand(i * 9 + f) * 0.4
        q.setFromEuler(e.set(0, fy, 0))
        s.set(1, 0.9 + rand(i * 7 + f) * 0.3, 1)
        fronds.current.setMatrixAt(i * FR + f, m.compose(top, q, s))
      }
    }
    trunks.current.instanceMatrix.needsUpdate = true
    fronds.current.instanceMatrix.needsUpdate = true
  }, [count])

  return (
    <>
      <instancedMesh key={`t${count}`} ref={trunks} args={[trunkGeo, undefined, count]} castShadow>
        <meshStandardMaterial color="#6b5036" roughness={1} />
      </instancedMesh>
      <instancedMesh key={`f${count}`} ref={fronds} args={[frondGeo, undefined, count * FR]} castShadow frustumCulled={false}>
        <meshStandardMaterial color="#3f8f2e" roughness={0.8} side={THREE.DoubleSide} />
      </instancedMesh>
    </>
  )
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
  const SM = 14
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    for (let i = 0; i < SM; i++) {
      const life = ((t * 0.08 + i / SM) % 1)
      const hx = houses[i % 3]
      const sz = 1.5 + life * 5
      m.compose(
        new THREE.Vector3(hx.x + life * 6 + Math.sin(t + i) * 0.6, 8 + life * 38, hx.z),
        new THREE.Quaternion(),
        new THREE.Vector3(sz, sz, sz),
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
      <Wildflowers />
      <RoadAndProps />
    </>
  )
}
