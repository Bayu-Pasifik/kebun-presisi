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
          vertexShader={`
            varying vec2 vUv; varying vec3 vWorld;
            void main(){
              vUv = uv;
              vec4 w = modelMatrix * vec4(position, 1.0);
              vWorld = w.xyz;
              gl_Position = projectionMatrix * viewMatrix * w;
            }`}
          fragmentShader={`
            varying vec2 vUv; varying vec3 vWorld; uniform float uTime;
            float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
            void main(){
              float y = vUv.y * 40.0 - uTime * 4.0;
              float band = smoothstep(0.55, 1.0, sin(y + sin(vUv.x * 9.0) * 1.5));
              vec2 g = vec2(vUv.x * 12.0, vUv.y * 160.0 - uTime * 14.0);
              vec3 n = normalize(vec3(sin(g.x * 2.1 + g.y * 0.7) * 0.18, 1.0, cos(g.y * 1.3 - g.x) * 0.18));
              vec3 V = normalize(cameraPosition - vWorld);
              float fres = pow(1.0 - max(dot(n, V), 0.0), 3.0);
              vec3 deep = vec3(0.16, 0.45, 0.55);
              vec3 sky = vec3(0.55, 0.78, 0.95);
              vec3 col = mix(deep, vec3(0.31, 0.64, 0.72), band * 0.5);
              col = mix(col, sky, clamp(fres * 1.4, 0.0, 0.85));
              float sp = step(0.985, hash(floor(g * 1.5 + floor(uTime * 3.0)))) * 0.8;
              col += sp;
              float edge = smoothstep(0.0, 0.15, vUv.x) * smoothstep(1.0, 0.85, vUv.x);
              gl_FragColor = vec4(col, 0.6 + 0.35 * edge);
            }`}
        />
      </mesh>
    </group>
  )
}
