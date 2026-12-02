import { OrbitControls, Environment } from '@react-three/drei'
import Sun from './Sun'
import Terrain from './Terrain'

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
      {/* Penanda placeholder */}
      <mesh position={[0, 1, 0]} castShadow receiveShadow>
        <boxGeometry args={[2, 2, 2]} />
        <meshStandardMaterial color="#2e7d32" />
      </mesh>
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
