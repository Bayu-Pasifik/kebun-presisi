import { useRef } from 'react'
import * as THREE from 'three'
import { useUnit } from './useUnit'
import Headlight from './Headlight'

// Placeholder prosedural. Diganti drone_sprayer.glb (lihat docs/BLENDER.md 6.4).
const ARMS: [number, number][] = [
  [0.55, 0.55], [-0.55, 0.55], [0.55, -0.55], [-0.55, -0.55],
]

export default function Drone() {
  const root = useRef<THREE.Group>(null)
  const props = useRef<THREE.Mesh[]>([])
  useUnit(
    'drone',
    root,
    (u, dt) => {
      const flying = u.phase !== 'idle' && u.phase !== 'servicing'
      const spin = flying ? 60 : 0
      props.current.forEach((p, i) => { p.rotation.y += dt * spin * (i % 2 ? 1 : -1) })
    },
    (u) => (u.phase === 'working' ? 3.5 : u.phase === 'moving' || u.phase === 'returning' ? 6 : 0.25),
  )
  return (
    <group ref={root}>
      <mesh castShadow position-y={0.25}>
        <boxGeometry args={[0.5, 0.2, 0.7]} />
        <meshStandardMaterial color="#f4f4f0" roughness={0.45} />
      </mesh>
      <mesh castShadow position-y={-0.05}>
        <boxGeometry args={[0.38, 0.3, 0.5]} />
        <meshStandardMaterial color="#f28c28" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.32, 0.35]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#6cff9a" emissive="#6cff9a" emissiveIntensity={2} />
      </mesh>
      <Headlight position={[0, -0.15, 0.3]} color="#d9f2ff" casts power={25} />
      {ARMS.map(([x, z], i) => (
        <group key={i}>
          <mesh castShadow position={[x / 2, 0.28, z / 2]} rotation-y={Math.atan2(x, z)}>
            <boxGeometry args={[0.06, 0.06, 0.78]} />
            <meshStandardMaterial color="#262626" roughness={0.8} />
          </mesh>
          <mesh castShadow position={[x, 0.33, z]}>
            <cylinderGeometry args={[0.07, 0.07, 0.1, 12]} />
            <meshStandardMaterial color="#1a1a1a" metalness={0.5} />
          </mesh>
          <mesh ref={(m) => { if (m) props.current[i] = m }} position={[x, 0.4, z]}>
            <boxGeometry args={[0.7, 0.012, 0.06]} />
            <meshStandardMaterial color="#222" />
          </mesh>
        </group>
      ))}
      {[-0.2, 0.2].map((x) => (
        <mesh key={x} position={[x, -0.3, 0]} castShadow>
          <boxGeometry args={[0.04, 0.08, 0.5]} />
          <meshStandardMaterial color="#262626" />
        </mesh>
      ))}
    </group>
  )
}
