import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { atmosphere } from '../Weather'

interface Props {
  position: [number, number, number]
  color?: string
  power?: number
}

/** Cahaya titik lampu alat; menyala saat malam. Bohlam emisif sudah ada di model GLB. */
export default function Headlight({ position, color = '#fff3c4', power = 60 }: Props) {
  const light = useRef<THREE.PointLight>(null!)
  useFrame(() => {
    light.current.intensity = atmosphere.night * power
  })
  return <pointLight ref={light} position={position} color={color} distance={16} decay={2} intensity={0} />
}

/** Atur kuat emisi material bernama (lampu) mengikuti siang/malam. */
export function nightEmissive(material: THREE.Material | undefined, day = 0.4, night = 4) {
  if (!material) return
  const m = material as THREE.MeshStandardMaterial
  m.emissiveIntensity = day + atmosphere.night * (night - day)
}
