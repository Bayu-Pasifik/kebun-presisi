import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { useUnit } from './useUnit'
import Headlight, { nightEmissive } from './Headlight'

const MODEL = './models/tractor.glb'
useGLTF.preload(MODEL)

// Roda: nama node di GLB -> radius (m), untuk putaran sesuai jarak tempuh
const WHEELS: Record<string, number> = { wheel_rl: 0.95, wheel_rr: 0.95, wheel_fl: 0.62, wheel_fr: 0.62 }

/** Traktor dari tractor.glb (Blender). Depan = +Z. */
export default function Tractor() {
  const { scene, materials } = useGLTF(MODEL)
  const root = useRef<THREE.Group>(null)
  const wheels = useMemo(
    () => Object.keys(WHEELS).map((n) => [scene.getObjectByName(n)!, WHEELS[n]] as const),
    [scene],
  )

  useEffect(() => {
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true
        o.receiveShadow = true
      }
    })
    // kaca tidak perlu menghasilkan bayangan
    const glass = scene.getObjectByName('tractor_glass')
    if (glass) glass.castShadow = false
  }, [scene])

  useUnit('tractor', root, (u) => {
    for (const [w, r] of wheels) w.rotation.x = u.travelled / r
  })
  useFrame(() => nightEmissive(materials.light_emissive))

  return (
    <group ref={root}>
      <primitive object={scene} />
      <Headlight position={[0, 1.45, 2.4]} />
    </group>
  )
}
