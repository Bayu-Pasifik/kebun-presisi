import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { DAY, QUALITY_PRESETS } from '../config/game'
import { useGame } from '../store/useGame'
import { useSim } from '../store/useSim'
import { skyColor, sunColor, sunPosition } from './dayCycle'

import { atmosphere } from './Weather'

const _c = new THREE.Color()
const _g = new THREE.Color()
const GREY = new THREE.Color('#9aa5b1')
const HAZE = new THREE.Color('#e6d3a8')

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

    // Mendung meredupkan matahari; kemarau membuat langit pucat kekuningan
    const oc = atmosphere.overcast
    const sunI = sunColor(h, _c)
    atmosphere.night = THREE.MathUtils.clamp(1 - (sunI - 0.4) / 1.1, 0, 1) // 0 siang, 1 malam
    const intensity = sunI * (1 - 0.65 * oc) * (1 + 0.1 * atmosphere.haze)
    light.current.color.copy(_c)
    light.current.intensity = intensity
    sunPosition(h, 80, light.current.position)

    skyColor(h, _c)
    const lum = (sunI / 3.2) * 0.8 + 0.2 // pada malam abu-abu ikut gelap
    _g.copy(GREY).multiplyScalar(lum)
    _c.lerp(_g, oc * 0.65).lerp(HAZE, atmosphere.haze * 0.3 * lum)
    ;(scene.background as THREE.Color).copy(_c)
    if (scene.fog) {
      const fog = scene.fog as THREE.Fog
      fog.color.copy(_c)
      fog.far = 260 - 110 * Math.max(oc, atmosphere.haze * 0.5) // lebih pekat saat hujan/kering
    }
    hemi.current.color.copy(_c)
    hemi.current.intensity = 0.5 + sunI * 0.25 - 0.1 * oc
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
