import { useRef } from 'react'
import * as THREE from 'three'
import { useUnit } from './useUnit'
import Headlight from './Headlight'

// Placeholder prosedural. Diganti combine.glb (lihat docs/BLENDER.md 6.7).
export default function Combine() {
  const root = useRef<THREE.Group>(null)
  const reel = useRef<THREE.Mesh>(null)
  useUnit('combine', root, (u, dt) => {
    if (reel.current) reel.current.rotation.x += dt * (u.phase === 'working' ? 5 : 0.5)
  })
  return (
    <group ref={root}>
      <mesh position={[0, 1.5, -0.4]} castShadow>
        <boxGeometry args={[2.4, 1.8, 3.2]} />
        <meshStandardMaterial color="#d9a93a" metalness={0.3} roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.9, 0.9]} castShadow>
        <boxGeometry args={[1.6, 1.2, 1.4]} />
        <meshStandardMaterial color="#2e7d32" metalness={0.3} roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.95, 1.0]}>
        <boxGeometry args={[1.66, 0.9, 1.3]} />
        <meshStandardMaterial color="#9fd8ee" transparent opacity={0.55} roughness={0.1} />
      </mesh>
      <mesh position={[0, 3.2, -1.2]} castShadow>
        <boxGeometry args={[2.0, 0.9, 1.6]} />
        <meshStandardMaterial color="#c9952a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.9, 2.2]} castShadow>
        <boxGeometry args={[2.8, 0.5, 1.0]} />
        <meshStandardMaterial color="#2e7d32" roughness={0.6} />
      </mesh>
      <mesh ref={reel} position={[0, 1.5, 2.7]} rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 2.8, 8]} />
        <meshStandardMaterial color="#f28c28" roughness={0.6} />
      </mesh>
      <Headlight position={[-0.8, 2.2, 1.7]} casts power={90} />
      <Headlight position={[0.8, 2.2, 1.7]} />
      {[-1.3, 1.3].map((x) => (
        <mesh key={x} position={[x, 0.4, -0.2]} castShadow>
          <boxGeometry args={[0.7, 0.8, 3.6]} />
          <meshStandardMaterial color="#222" roughness={0.95} />
        </mesh>
      ))}
    </group>
  )
}
