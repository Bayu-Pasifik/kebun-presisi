import { useRef } from 'react'
import * as THREE from 'three'
import { useUnit } from './useUnit'
import Headlight from './Headlight'

// Placeholder prosedural. Diganti tractor.glb dari Blender (lihat docs/BLENDER.md 6.3).
// +Z = depan kendaraan.
const GREEN = '#2e7d32'
const ORANGE = '#f28c28'

export default function Tractor() {
  const root = useRef<THREE.Group>(null)
  const wheels = useRef<THREE.Group[]>([])
  useUnit('tractor', root, (u) => {
    for (const w of wheels.current) w.rotation.x = u.travelled / 0.7
  })
  const wheel = (x: number, y: number, z: number, r: number, wdt: number, i: number) => (
    <group key={i} position={[x, y, z]} ref={(g) => { if (g) wheels.current[i] = g }}>
      <mesh rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[r, r, wdt, 24]} />
        <meshStandardMaterial color="#1b1b1b" roughness={0.95} />
      </mesh>
      <mesh rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[r * 0.55, r * 0.55, wdt + 0.02, 16]} />
        <meshStandardMaterial color={ORANGE} metalness={0.4} roughness={0.5} />
      </mesh>
    </group>
  )
  return (
    <group ref={root}>
      <mesh position={[0, 1.1, 0.7]} castShadow>
        <boxGeometry args={[1.4, 1.0, 2.2]} />
        <meshStandardMaterial color={GREEN} metalness={0.3} roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.2, -0.7]} castShadow>
        <boxGeometry args={[1.5, 1.4, 1.5]} />
        <meshStandardMaterial color={ORANGE} metalness={0.3} roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.25, -0.7]}>
        <boxGeometry args={[1.56, 1.0, 1.4]} />
        <meshStandardMaterial color="#9fd8ee" transparent opacity={0.55} roughness={0.1} />
      </mesh>
      <mesh position={[0.45, 2.2, 1.35]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 1.0, 8]} />
        <meshStandardMaterial color="#444" metalness={0.8} />
      </mesh>
      <Headlight position={[-0.5, 1.25, 1.85]} casts />
      <Headlight position={[0.5, 1.25, 1.85]} />
      {wheel(-1.0, 0.9, -0.9, 0.9, 0.5, 0)}
      {wheel(1.0, 0.9, -0.9, 0.9, 0.5, 1)}
      {wheel(-0.9, 0.55, 1.4, 0.55, 0.35, 2)}
      {wheel(0.9, 0.55, 1.4, 0.55, 0.35, 3)}
    </group>
  )
}
