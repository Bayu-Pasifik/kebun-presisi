import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { updateAudio } from '../audio/audio'
import { useEquip } from '../store/useEquip'
import { useSim } from '../store/useSim'
import { atmosphere } from './Weather'

/** Menyelaraskan suara latar dengan cuaca dan aktivitas alat (10x/detik). */
export default function AudioRig() {
  const acc = useRef(0)
  useFrame((_, dt) => {
    acc.current += dt
    if (acc.current < 0.1) return
    acc.current = 0
    const sim = useSim.getState()
    const { units } = useEquip.getState()
    const active = (['tractor', 'combine', 'pump'] as const).filter(
      (k) => !units[k].broken && (units[k].phase === 'moving' || units[k].phase === 'working' || units[k].manual),
    ).length
    updateAudio({
      rain: sim.paused ? 0 : atmosphere.rain,
      wind: atmosphere.overcast * 0.6 + 0.3,
      engine: sim.paused ? 0 : Math.min(1, active / 2),
      night: atmosphere.night,
    })
  })
  return null
}
