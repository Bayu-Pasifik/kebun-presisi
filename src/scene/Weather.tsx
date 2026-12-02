import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useSim } from '../store/useSim'
import { useGame } from '../store/useGame'
import { QUALITY_PRESETS } from '../config/game'

/** Tingkat mendung 0..1 per cuaca (dipakai juga oleh Sun). */
export const OVERCAST = { cerah: 0, mendung: 0.6, hujan: 0.9, kemarau: 0 } as const
const COVER = { cerah: 0.35, mendung: 0.9, hujan: 1, kemarau: 0.1 } as const

/** Nilai mulus yang diinterpolasi ke target cuaca; dibaca scene lain tiap frame. */
export const atmosphere = { overcast: 0, cover: 0.35, rain: 0, haze: 0, night: 0 }

/** Perbarui `atmosphere` mendekati target cuaca/event saat ini. Dipanggil dari WeatherRig. */
export function WeatherRig() {
  useFrame((_, dt) => {
    const s = useSim.getState()
    const heavy = s.events.some((e) => e.kind === 'hujan_deras')
    const k = Math.min(1, dt * 0.8)
    const oc = heavy ? 1 : OVERCAST[s.weather]
    atmosphere.overcast += (oc - atmosphere.overcast) * k
    atmosphere.cover += ((heavy ? 1 : COVER[s.weather]) - atmosphere.cover) * k
    const rainTarget = heavy ? 1 : s.weather === 'hujan' ? 0.55 : 0
    atmosphere.rain += (rainTarget - atmosphere.rain) * Math.min(1, dt * 1.5)
    atmosphere.haze += ((s.weather === 'kemarau' ? 1 : 0) - atmosphere.haze) * k
  })
  return null
}

const CLOUD_COUNT = 16
const PUFFS = 5

function rand(seed: number) {
  const x = Math.sin(seed * 91.7) * 43758.5453
  return x - Math.floor(x)
}

/** Awan bergerak: kumpulan bola pipih (instanced), jumlah tampil mengikuti cuaca. */
export function Clouds() {
  const mesh = useRef<THREE.InstancedMesh>(null!)
  const mat = useRef<THREE.MeshBasicMaterial>(null!)
  const clouds = useMemo(
    () =>
      Array.from({ length: CLOUD_COUNT }, (_, i) => ({
        x: (rand(i) - 0.5) * 320,
        y: 50 + rand(i + 50) * 25,
        z: (rand(i + 100) - 0.5) * 320,
        s: 14 + rand(i + 150) * 16,
        rank: i / CLOUD_COUNT, // awan dengan rank rendah muncul duluan
        speed: 1.5 + rand(i + 200) * 1.5,
      })),
    [],
  )
  const scale = useRef<number[]>(new Array(CLOUD_COUNT).fill(0))
  const m = useMemo(() => new THREE.Matrix4(), [])
  const q = useMemo(() => new THREE.Quaternion(), [])
  const p = useMemo(() => new THREE.Vector3(), [])
  const sc = useMemo(() => new THREE.Vector3(), [])
  const white = useMemo(() => new THREE.Color('#ffffff'), [])
  const grey = useMemo(() => new THREE.Color('#9aa3ae'), [])

  useFrame((_, dt) => {
    const mats = mat.current
    mats.color.copy(white).lerp(grey, atmosphere.overcast)
    clouds.forEach((c, i) => {
      c.x += c.speed * dt
      if (c.x > 170) c.x = -170
      const target = c.rank < atmosphere.cover ? 1 : 0
      scale.current[i] += (target - scale.current[i]) * Math.min(1, dt * 1.2)
      const k = scale.current[i]
      for (let j = 0; j < PUFFS; j++) {
        const a = rand(i * 10 + j) * Math.PI * 2
        const r = rand(i * 10 + j + 5) * c.s * 0.5
        p.set(c.x + Math.cos(a) * r, c.y + rand(i * 10 + j + 9) * 3, c.z + Math.sin(a) * r * 0.6)
        const s = c.s * (0.35 + rand(i * 10 + j + 13) * 0.25) * k
        sc.set(s, s * 0.38, s * 0.8)
        mesh.current.setMatrixAt(i * PUFFS + j, m.compose(p, q, sc))
      }
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, CLOUD_COUNT * PUFFS]} frustumCulled={false}>
      <sphereGeometry args={[1, 12, 8]} />
      <meshBasicMaterial ref={mat} transparent opacity={0.92} fog={false} />
    </instancedMesh>
  )
}

const DROPS = 7000
const BOX = 140
const HEIGHT = 45

/** Hujan: garis jatuh dihitung di GPU (tanpa kerja CPU per tetes). */
export function Rain() {
  const geom = useMemo(() => {
    const pos = new Float32Array(DROPS * 2 * 3)
    const top = new Float32Array(DROPS * 2)
    for (let i = 0; i < DROPS; i++) {
      const x = (rand(i) - 0.5) * BOX
      const y = rand(i + 7) * HEIGHT
      const z = (rand(i + 13) - 0.5) * BOX + 10
      for (let v = 0; v < 2; v++) {
        pos.set([x, y, z], (i * 2 + v) * 3)
        top[i * 2 + v] = v
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aTop', new THREE.BufferAttribute(top, 1))
    return g
  }, [])
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uAlpha: { value: 0 }, uDensity: { value: 0 }, uH: { value: HEIGHT } }),
    [],
  )
  const obj = useRef<THREE.LineSegments>(null!)
  const rainMat = useRef<THREE.ShaderMaterial>(null!)

  useFrame((_, dt) => {
    // R3F meng-clone prop uniforms, jadi tulis lewat material yang aktif
    const u = rainMat.current.uniforms
    u.uTime.value += dt
    u.uDensity.value = atmosphere.rain * QUALITY_PRESETS[useGame.getState().quality].rainScale
    u.uAlpha.value = Math.min(1, atmosphere.rain * 1.6)
    obj.current.visible = atmosphere.rain > 0.01
  })

  return (
    <lineSegments ref={obj} geometry={geom} frustumCulled={false} visible={false}>
      <shaderMaterial
        ref={rainMat}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        vertexShader={`
          attribute float aTop;
          uniform float uTime, uH, uDensity;
          varying float vKeep;
          varying float vTop;
          void main(){
            vec3 p = position;
            float speed = 30.0 + fract(sin(dot(p.xz, vec2(12.9898, 78.233))) * 43758.5453) * 10.0;
            p.y = mod(p.y - uTime * speed, uH);
            p.y += aTop * 1.6;
            p.x += aTop * 0.25;
            vKeep = step(fract(sin(dot(position.xz, vec2(4.1, 9.7))) * 9731.0), uDensity);
            vTop = aTop;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }`}
        fragmentShader={`
          uniform float uAlpha;
          varying float vKeep;
          varying float vTop;
          void main(){
            if (vKeep < 0.5) discard;
            gl_FragColor = vec4(0.85, 0.92, 1.0, uAlpha * (0.3 + 0.5 * vTop));
          }`}
      />
    </lineSegments>
  )
}
