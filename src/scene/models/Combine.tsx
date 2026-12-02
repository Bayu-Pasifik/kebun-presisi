import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { useUnit } from './useUnit'
import Headlight, { nightEmissive } from './Headlight'

const MODEL = './models/combine.glb'
useGLTF.preload(MODEL)

/** Combine harvester dari combine.glb (Blender). Reel header berputar saat bekerja. */
export default function Combine() {
  const { scene, materials } = useGLTF(MODEL)
  const root = useRef<THREE.Group>(null)
  const reel = useRef<THREE.Object3D | null>(null)

  useEffect(() => {
    reel.current = scene.getObjectByName('combine_header_reel') ?? null
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true
        o.receiveShadow = true
      }
    })
    const glass = scene.getObjectByName('combine_glass')
    if (glass) glass.castShadow = false
  }, [scene])

  useUnit('combine', root, (u, dt) => {
    if (reel.current) reel.current.rotation.x += dt * (u.phase === 'working' ? 5 : 0.5)
  })
  useFrame(() => nightEmissive(materials.light_emissive))

  return (
    <group ref={root}>
      <primitive object={scene} />
      <Headlight position={[0, 2.4, 3.8]} power={90} />
    </group>
  )
}
