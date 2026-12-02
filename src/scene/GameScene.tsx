import { Suspense, useEffect, useState } from 'react'
import { OrbitControls, Environment, Lightformer } from '@react-three/drei'
import Sun from './Sun'
import Terrain from './Terrain'
import PlotGrid from './PlotGrid'
import Rice from './Rice'
import SimLoop from './SimLoop'
import Equipment from './Equipment'
import SprayFX from './SprayFX'
import Canal from './Canal'
import { Clouds, Rain, WeatherRig } from './Weather'
import Surroundings from './Surroundings'
import { Birds, Dragonflies } from './Wildlife'
import { WaterRig } from './Water'
import { HutLantern, Stars } from './NightFX'
import AudioRig from './AudioRig'

/** Aset non-kritis (kelapa, desa, burung, stasiun cuaca) dimuat setelah layar intro tampil. */
function Deferred() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1500)
    return () => clearTimeout(t)
  }, [])
  if (!ready) return null
  return (
    <Suspense fallback={null}>
      <Surroundings />
      <Birds />
      <Dragonflies />
    </Suspense>
  )
}

export default function GameScene() {
  return (
    <>
      <color attach="background" args={['#8ec9f0']} />
      <fog attach="fog" args={['#8ec9f0', 80, 260]} />
      {/* Langit: environment prosedural lokal (tanpa CDN) untuk pantulan ambient */}
      <Environment resolution={256} frames={1}>
        <mesh scale={100}>
          <sphereGeometry args={[1, 32, 16]} />
          <meshBasicMaterial color="#8ec9f0" side={1} />
        </mesh>
        {/* panel cahaya: langit terang di atas + pantulan hangat arah matahari */}
        <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[0, 40, 0]} rotation-x={Math.PI / 2} scale={[80, 80, 1]} />
        <Lightformer form="rect" intensity={3} color="#fff1d6" position={[40, 30, 15]} scale={[30, 30, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.8} color="#cfe8ff" position={[-40, 15, -20]} scale={[40, 20, 1]} target={[0, 0, 0]} />
      </Environment>
      <Sun />
      <Terrain />
      <PlotGrid />
      <Rice />
      <Canal />
      <Equipment />
      <SprayFX />
      <WeatherRig />
      <WaterRig />
      <Deferred />
      <Stars />
      <HutLantern />
      <AudioRig />
      <Clouds />
      <Rain />
      <SimLoop />
      <OrbitControls
        makeDefault
        minDistance={8}
        maxDistance={90}
        maxPolarAngle={Math.PI / 2.1}
        enableDamping
      />
    </>
  )
}
