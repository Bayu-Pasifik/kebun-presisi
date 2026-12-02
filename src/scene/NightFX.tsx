import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { EQUIP } from '../config/game'
import { atmosphere } from './Weather'

function rand(seed: number) {
  const x = Math.sin(seed * 31.7) * 43758.5453
  return x - Math.floor(x)
}

/** Bintang: muncul saat malam, redup jika mendung. */
export function Stars() {
  const mat = useRef<THREE.PointsMaterial>(null!)
  const geom = useMemo(() => {
    const N = 1200
    const pos = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) {
      const u = rand(i) * 2 - 1
      const a = rand(i + 500) * Math.PI * 2
      const r = Math.sqrt(1 - u * u)
      const y = Math.abs(u) // hanya belahan atas
      pos.set([Math.cos(a) * r * 400, y * 400, Math.sin(a) * r * 400], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [])
  useFrame(() => {
    mat.current.opacity = Math.pow(atmosphere.night, 2) * (1 - atmosphere.overcast * 0.9)
    mat.current.visible = mat.current.opacity > 0.01
  })
  return (
    <points geometry={geom} frustumCulled={false}>
      <pointsMaterial
        ref={mat}
        color="#ffffff"
        size={1.8}
        sizeAttenuation={false}
        transparent
        opacity={0}
        depthWrite={false}
        fog={false}
      />
    </points>
  )
}

/** Lampu teras gubuk: menyala saat malam. */
export function HutLantern() {
  const light = useRef<THREE.PointLight>(null!)
  const bulb = useRef<THREE.MeshStandardMaterial>(null!)
  const [x, z] = EQUIP.hut
  useFrame(() => {
    const n = atmosphere.night
    light.current.intensity = n * 90
    bulb.current.emissiveIntensity = 0.1 + n * 4
  })
  return (
    <group position={[x + 1, 2.4, z + 2]}>
      <pointLight ref={light} color="#ffcf86" distance={26} decay={2} intensity={0} />
      <mesh>
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshStandardMaterial ref={bulb} color="#ffe2a8" emissive="#ffcf86" emissiveIntensity={0.1} />
      </mesh>
    </group>
  )
}
