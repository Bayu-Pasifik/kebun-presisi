import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { DAY, QUALITY_PRESETS } from '../config/game'
import { useGame } from '../store/useGame'
import { useSim } from '../store/useSim'
import { skyColor, sunColor, sunPosition } from './dayCycle'

const _c = new THREE.Color()

export default function Sun() {
  const light = useRef<THREE.DirectionalLight>(null!)
  const hemi = useRef<THREE.HemisphereLight>(null!)
  const quality = useGame((s) => s.quality)
  const preset = QUALITY_PRESETS[quality]

  useFrame(({ scene }, dt) => {
    const st = useGame.getState()
    // Hari berjalan hanya setelah Mulai; sebelumnya pakai jam awal
    const sim = useSim.getState()
    const running = st.started && !sim.paused
    const h = running
      ? (st.hour + (Math.min(dt, 0.25) * sim.speed * 24) / DAY.realSecondsPerDay) % 24
      : st.hour
    if (running) st.setHour(h)

    const intensity = sunColor(h, _c)
    light.current.color.copy(_c)
    light.current.intensity = intensity
    sunPosition(h, 80, light.current.position)

    skyColor(h, _c)
    ;(scene.background as THREE.Color).copy(_c)
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(_c)
    hemi.current.color.copy(_c)
    hemi.current.intensity = 0.5 + intensity * 0.25
  })

  return (
    <>
      <directionalLight
        ref={light}
        castShadow
        shadow-mapSize={[preset.shadowMap, preset.shadowMap]}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
        shadow-camera-near={1}
        shadow-camera-far={220}
        shadow-bias={-0.0004}
        shadow-radius={4}
      />
      <hemisphereLight ref={hemi} groundColor="#8b6b4a" />
    </>
  )
}
