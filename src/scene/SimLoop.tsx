import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { GAME } from '../config/game'
import { useGame } from '../store/useGame'
import { useSim } from '../store/useSim'

const MAX_STEPS_PER_FRAME = 10

/** Fixed timestep: 1 tick/detik (dikali kecepatan), terpisah dari render. */
export default function SimLoop() {
  const acc = useRef(0)
  useFrame((_, dt) => {
    if (!useGame.getState().started) return
    const sim = useSim.getState()
    if (sim.paused) return
    acc.current += Math.min(dt, 0.25) * sim.speed
    let n = 0
    while (acc.current >= GAME.season.tickSeconds && n < MAX_STEPS_PER_FRAME) {
      sim.step()
      acc.current -= GAME.season.tickSeconds
      n++
    }
    if (n === MAX_STEPS_PER_FRAME) acc.current = 0
  })
  return null
}
