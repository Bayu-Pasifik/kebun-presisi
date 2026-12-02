import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { atmosphere } from '../Weather'

interface Props {
  position: [number, number, number]
  color?: string
  /** Hanya satu lampu per alat yang benar-benar menyinari (hemat biaya shader). */
  casts?: boolean
  power?: number
}

/** Lampu alat: bohlam emisif yang menyala saat malam, opsional dengan cahaya titik. */
export default function Headlight({ position, color = '#fff3c4', casts = false, power = 60 }: Props) {
  const light = useRef<THREE.PointLight>(null)
  const bulb = useRef<THREE.MeshStandardMaterial>(null!)
  useFrame(() => {
    const n = atmosphere.night
    bulb.current.emissiveIntensity = 0.15 + n * 5
    if (light.current) light.current.intensity = n * power
  })
  return (
    <group position={position}>
      {casts && <pointLight ref={light} color={color} distance={16} decay={2} intensity={0} />}
      <mesh>
        <sphereGeometry args={[0.13, 8, 8]} />
        <meshStandardMaterial ref={bulb} color={color} emissive={color} emissiveIntensity={0.15} />
      </mesh>
    </group>
  )
}
