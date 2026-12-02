import { Canvas } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'

useGLTF.setDecoderPath('./draco/')

export default function App() {
  return (
    <Canvas shadows camera={{ position: [30, 25, 30], fov: 45 }}>
      <color attach="background" args={['#8ec9f0']} />
    </Canvas>
  )
}
