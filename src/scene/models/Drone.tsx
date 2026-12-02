import { useEffect, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { useUnit } from './useUnit'
import Headlight from './Headlight'

const MODEL = './models/drone.glb'
useGLTF.preload(MODEL)

const PROPS = [1, 2, 3, 4].map((i) => `drone_propeller_${i}`)

/** Drone penyemprot dari drone.glb (Blender). Baling-baling berputar saat terbang. */
export default function Drone() {
  const { scene } = useGLTF(MODEL)
  const root = useRef<THREE.Group>(null)
  const props = useRef<THREE.Object3D[]>([])

  useEffect(() => {
    props.current = PROPS.map((n) => scene.getObjectByName(n)!).filter(Boolean)
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true
        o.receiveShadow = true
      }
    })
  }, [scene])

  useUnit(
    'drone',
    root,
    (u, dt) => {
      const flying = u.phase !== 'idle' && u.phase !== 'servicing'
      const spin = flying ? 60 : 0
      props.current.forEach((p, i) => {
        p.rotation.y += dt * spin * (i % 2 ? 1 : -1)
      })
    },
    (u) => (u.phase === 'working' ? 3.5 : u.phase === 'moving' || u.phase === 'returning' ? 6 : 0),
  )

  return (
    <group ref={root}>
      <primitive object={scene} />
      <Headlight position={[0, 0.3, 0]} color="#d9f2ff" power={25} />
    </group>
  )
}
