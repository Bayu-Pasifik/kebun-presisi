// Placeholder statis: pompa, gubuk, sensor. Diganti GLB dari Blender nanti.
import { EQUIP } from '../../config/game'

export function Pump() {
  const [x, z] = EQUIP.units.pump.home
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={0.4} castShadow>
        <boxGeometry args={[0.8, 0.6, 0.5]} />
        <meshStandardMaterial color="#c62828" roughness={0.5} />
      </mesh>
      <mesh position={[0.5, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.5, 16]} />
        <meshStandardMaterial color="#8a8f94" metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.05, 1.0]} rotation-x={Math.PI / 2} castShadow>
        <torusGeometry args={[0.5, 0.07, 8, 24]} />
        <meshStandardMaterial color="#1c1c1c" roughness={0.9} />
      </mesh>
    </group>
  )
}

export function Hut() {
  const [x, z] = EQUIP.hut
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={1.2} castShadow receiveShadow>
        <boxGeometry args={[4, 2.4, 3]} />
        <meshStandardMaterial color="#a67c52" roughness={0.9} />
      </mesh>
      <mesh position-y={3.0} rotation-y={Math.PI / 4} castShadow>
        <coneGeometry args={[3.6, 1.6, 4]} />
        <meshStandardMaterial color="#8d6e3f" roughness={1} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[2.8 + (i % 2) * 0.1, 0.25 + Math.floor(i / 2) * 0.5, 1 - i * 0.5]} castShadow>
          <boxGeometry args={[0.7, 0.5, 0.5]} />
          <meshStandardMaterial color="#d8c9a0" roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

export function Sensor({ x, z, active = true }: { x: number; z: number; active?: boolean }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={0.4} castShadow>
        <cylinderGeometry args={[0.04, 0.05, 0.8, 8]} />
        <meshStandardMaterial color="#9aa0a6" metalness={0.8} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.82, 0]} rotation-x={-0.5} castShadow>
        <boxGeometry args={[0.3, 0.02, 0.22]} />
        <meshStandardMaterial color="#1f3a6b" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.7, 0.05]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshStandardMaterial
          color={active ? '#6cff9a' : '#444'}
          emissive={active ? '#6cff9a' : '#000'}
          emissiveIntensity={2}
        />
      </mesh>
    </group>
  )
}
