// Properti statis dari Blender: pompa, gubuk, sensor, stasiun cuaca.
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { EQUIP } from '../../config/game'
import { atmosphere } from '../Weather'
import { nightEmissive } from './Headlight'

const URLS = {
  pump: './models/pump.glb',
  hut: './models/hut.glb',
  sensor: './models/sensor.glb',
  weather: './models/weather.glb',
}
Object.values(URLS).forEach((u) => useGLTF.preload(u))

function shadows(scene: THREE.Object3D) {
  scene.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
}

export function Pump() {
  const { scene } = useGLTF(URLS.pump)
  const [x, z] = EQUIP.units.pump.home
  useEffect(() => shadows(scene), [scene])
  return <primitive object={scene} position={[x, 0, z]} rotation-y={0.4} />
}

export function Hut() {
  const { scene } = useGLTF(URLS.hut)
  const [x, z] = EQUIP.hut
  useEffect(() => shadows(scene), [scene])
  return <primitive object={scene} position={[x, 0, z]} />
}

/** Sensor tanah: satu instance per petak (klon ringan, geometri dibagi). */
export function Sensor({ x, z }: { x: number; z: number }) {
  const { scene, materials } = useGLTF(URLS.sensor)
  const obj = useMemo(() => scene.clone(true), [scene])
  useEffect(() => shadows(obj), [obj])
  useFrame(() => nightEmissive(materials.led_emissive, 1.5, 5))
  return <primitive object={obj} position={[x, 0, z]} />
}

/** Stasiun cuaca: cangkir anemometer berputar mengikuti kekuatan angin. */
export function WeatherStation({ position }: { position: [number, number, number] }) {
  const { scene } = useGLTF(URLS.weather)
  const cups = useRef<THREE.Object3D | null>(null)
  useEffect(() => {
    shadows(scene)
    cups.current = scene.getObjectByName('anemometer_cups') ?? null
  }, [scene])
  useFrame((_, dt) => {
    if (cups.current) cups.current.rotation.y += dt * (1.5 + 6 * (atmosphere.overcast + atmosphere.rain))
  })
  return <primitive object={scene} position={position} />
}
