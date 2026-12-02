import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { EQUIP, QUALITY_PRESETS } from '../config/game'
import { useGame } from '../store/useGame'
import { atmosphere } from './Weather'

function rand(seed: number) {
  const x = Math.sin(seed * 78.233) * 43758.5453
  return x - Math.floor(x)
}

/** Geometri "V" sayap tipis; sayap mengepak lewat vertex shader (offset y ~ |x|). */
function wingGeometry(span: number, chord: number): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry()
  const v = [
    0, 0, chord, -span, 0, -chord * 0.3, 0, 0, -chord,
    0, 0, chord, 0, 0, -chord, span, 0, -chord * 0.3,
  ]
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
  g.computeVertexNormals()
  return g
}

function flapMaterial(color: string, speed: number, amp: number, uTime: { value: number }) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uTime
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.4;
        transformed.y += abs(position.x) * sin(uTime * ${speed.toFixed(1)} + ph) * ${amp.toFixed(2)};`,
      )
  }
  return m
}

const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _s = new THREE.Vector3(1, 1, 1)
const _p = new THREE.Vector3()
const _up = new THREE.Vector3(0, 1, 0)
const _look = new THREE.Matrix4()

/** Burung: boid sederhana (kohesi, penjarakan, penyelarasan, tetap di sekitar lahan). */
export function Birds() {
  const quality = useGame((s) => s.quality)
  const count = QUALITY_PRESETS[quality].birds
  const mesh = useRef<THREE.InstancedMesh>(null!)
  const uTime = useRef({ value: 0 })
  const geom = useMemo(() => wingGeometry(0.55, 0.3), [])
  const mat = useMemo(() => flapMaterial('#2b2b2b', 9, 0.9, uTime.current), [])
  const birds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        p: new THREE.Vector3((rand(i) - 0.5) * 80, 22 + rand(i + 9) * 14, (rand(i + 3) - 0.5) * 80),
        v: new THREE.Vector3(rand(i + 5) - 0.5, 0, rand(i + 7) - 0.5).setLength(6),
      })),
    [count],
  )
  const acc = useMemo(() => new THREE.Vector3(), [])
  const tmp = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    uTime.current.value += dt
    const night = atmosphere.night
    mesh.current.visible = night < 0.85 // burung tidur malam hari
    if (!mesh.current.visible) return
    const centre = _p.set(0, 28, 0)
    for (let i = 0; i < birds.length; i++) {
      const b = birds[i]
      acc.set(0, 0, 0)
      let n = 0
      const coh = new THREE.Vector3()
      for (let j = 0; j < birds.length; j++) {
        if (i === j) continue
        const o = birds[j]
        const d = b.p.distanceTo(o.p)
        if (d < 25) {
          coh.add(o.p)
          acc.addScaledVector(o.v, 0.02) // selaras
          n++
          if (d < 4) acc.addScaledVector(tmp.copy(b.p).sub(o.p), 0.6 / (d + 0.1)) // jaga jarak
        }
      }
      if (n) acc.addScaledVector(coh.divideScalar(n).sub(b.p), 0.05)
      // tarik kembali ke sekitar lahan agar tidak kabur
      const away = tmp.copy(centre).sub(b.p)
      const dist = Math.hypot(away.x, away.z)
      if (dist > 70) acc.addScaledVector(away, 0.05)
      acc.y += (28 - b.p.y) * 0.05
      b.v.addScaledVector(acc, 1).clampLength(5, 9)
      b.p.addScaledVector(b.v, dt)
      _look.lookAt(_p.set(0, 0, 0), tmp.copy(b.v).negate(), _up)
      _q.setFromRotationMatrix(_look)
      mesh.current.setMatrixAt(i, _m.compose(b.p, _q, _s))
    }
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return <instancedMesh key={count} ref={mesh} args={[geom, mat, count]} frustumCulled={false} castShadow />
}

/** Capung: melayang acak di dekat kanal dan pematang. */
export function Dragonflies() {
  const quality = useGame((s) => s.quality)
  const count = QUALITY_PRESETS[quality].dragonflies
  const mesh = useRef<THREE.InstancedMesh>(null!)
  const uTime = useRef({ value: 0 })
  const geom = useMemo(() => wingGeometry(0.16, 0.08), [])
  const mat = useMemo(() => flapMaterial('#2fa8a0', 60, 0.5, uTime.current), [])
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        // sebagian dekat kanal, sisanya di atas lahan
        cx: i % 2 === 0 ? EQUIP.canalX + (rand(i) - 0.5) * 3 : (rand(i + 1) - 0.5) * 36,
        cz: (rand(i + 2) - 0.5) * 40 + 4,
        a: 0.3 + rand(i + 3) * 0.5,
        ph: rand(i + 4) * 6.28,
        r: 2 + rand(i + 5) * 4,
      })),
    [count],
  )
  useFrame(({ clock }, dt) => {
    if (!mesh.current) return
    uTime.current.value += dt
    const t = clock.elapsedTime
    const day = atmosphere.night < 0.6 && atmosphere.rain < 0.3
    mesh.current.visible = day
    if (!day) return
    seeds.forEach((s, i) => {
      const x = s.cx + Math.sin(t * s.a + s.ph) * s.r
      const z = s.cz + Math.cos(t * s.a * 1.3 + s.ph) * s.r
      const y = 1.4 + Math.sin(t * 1.7 + s.ph) * 0.35
      const hx = Math.cos(t * s.a + s.ph) * s.a * s.r
      const hz = -Math.sin(t * s.a * 1.3 + s.ph) * s.a * 1.3 * s.r
      _q.setFromAxisAngle(_up, Math.atan2(hx, hz) + Math.PI)
      mesh.current.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q, _s))
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })
  if (count === 0) return null
  return <instancedMesh key={count} ref={mesh} args={[geom, mat, count]} frustumCulled={false} />
}
