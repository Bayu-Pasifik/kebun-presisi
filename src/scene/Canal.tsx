import { useMemo, useRef } from 'react'
import type { ShaderMaterial } from 'three'
import { useFrame } from '@react-three/fiber'
import { EQUIP, GAME, SIM } from '../config/game'
import { useEquip } from '../store/useEquip'

const LENGTH = GAME.grid.size * SIM.plotPitch + 12

/** Saluran irigasi dengan air mengalir; aliran kencang saat pompa bekerja. */
export default function Canal() {
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uFlow: { value: 0.15 } }), [])
  const mat = useRef<ShaderMaterial>(null!)
  useFrame((_, dt) => {
    const pump = useEquip.getState().units.pump
    const target = pump.phase === 'working' && !pump.broken ? 1.4 : 0.25
    // uniform di-clone oleh R3F: tulis lewat material aktif
    const u = mat.current.uniforms
    u.uFlow.value += (target - u.uFlow.value) * Math.min(1, dt * 2)
    u.uTime.value += dt * u.uFlow.value
  })
  return (
    <group position={[EQUIP.canalX, 0, 4]}>
      <mesh position-y={-0.1} receiveShadow>
        <boxGeometry args={[2.2, 0.4, LENGTH]} />
        <meshStandardMaterial color="#5a4330" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.08}>
        <planeGeometry args={[1.6, LENGTH - 0.4, 1, 1]} />
        <shaderMaterial
          ref={mat}
          uniforms={uniforms}
          transparent
          vertexShader={`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
          fragmentShader={`
            varying vec2 vUv; uniform float uTime;
            void main(){
              float y = vUv.y * 40.0 - uTime * 4.0;
              float band = smoothstep(0.55, 1.0, sin(y + sin(vUv.x * 9.0) * 1.5));
              vec3 base = vec3(0.31, 0.64, 0.72);
              vec3 col = mix(base, vec3(0.78, 0.93, 0.97), band * 0.45);
              float edge = smoothstep(0.0, 0.15, vUv.x) * smoothstep(1.0, 0.85, vUv.x);
              gl_FragColor = vec4(col, 0.55 + 0.35 * edge);
            }`}
        />
      </mesh>
    </group>
  )
}
