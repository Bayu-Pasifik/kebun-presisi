import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useEquip } from '../store/useEquip'

const COUNT = 300

/** Partikel semprotan di bawah drone saat bekerja (pupuk = hijau muda, pestisida = putih). */
export default function SprayFX() {
  const points = useRef<THREE.Points>(null!)
  const state = useMemo(
    () => ({
      pos: new Float32Array(COUNT * 3),
      vel: new Float32Array(COUNT * 3),
      life: new Float32Array(COUNT),
      next: 0,
    }),
    [],
  )
  const geom = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(state.pos, 3))
    state.life.fill(0)
    for (let i = 0; i < COUNT; i++) state.pos[i * 3 + 1] = -100
    return g
  }, [state])
  const mat = useRef<THREE.PointsMaterial>(null!)

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const u = useEquip.getState().units.drone
    const t = u.current?.type
    const spraying = u.phase === 'working' && (t === 'fertilize' || t === 'spray')
    if (mat.current) mat.current.color.set(t === 'spray' ? '#ffffff' : '#c9f27a')
    if (spraying) {
      for (let n = 0; n < 6; n++) {
        const i = state.next++ % COUNT
        const side = Math.random() < 0.5 ? -0.3 : 0.3
        state.pos[i * 3] = u.x + side
        state.pos[i * 3 + 1] = 3.3
        state.pos[i * 3 + 2] = u.z
        state.vel[i * 3] = side * 2 + (Math.random() - 0.5) * 1.2
        state.vel[i * 3 + 1] = -3 - Math.random() * 1.5
        state.vel[i * 3 + 2] = (Math.random() - 0.5) * 1.2
        state.life[i] = 1
      }
    }
    for (let i = 0; i < COUNT; i++) {
      if (state.life[i] <= 0) { state.pos[i * 3 + 1] = -100; continue }
      state.life[i] -= dt * 1.2
      state.pos[i * 3] += state.vel[i * 3] * dt
      state.pos[i * 3 + 1] += state.vel[i * 3 + 1] * dt
      state.pos[i * 3 + 2] += state.vel[i * 3 + 2] * dt
      if (state.pos[i * 3 + 1] < 0.2) state.life[i] = 0
    }
    geom.attributes.position.needsUpdate = true
  })

  return (
    <points ref={points} geometry={geom} frustumCulled={false}>
      <pointsMaterial ref={mat} size={0.12} transparent opacity={0.8} depthWrite={false} sizeAttenuation />
    </points>
  )
}
