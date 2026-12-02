import { OrbitControls, Environment } from '@react-three/drei'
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
      <Surroundings />
      <Birds />
      <Dragonflies />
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
