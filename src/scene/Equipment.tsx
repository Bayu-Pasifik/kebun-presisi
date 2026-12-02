import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { SIM } from '../config/game'
import { driveInput, useEquip } from '../store/useEquip'
import { plotCenter } from '../store/useSim'
import Tractor from './models/Tractor'
import Drone from './models/Drone'
import Combine from './models/Combine'
import { Hut, Pump, Sensor } from './models/Props'

/** Kontrol manual traktor: WASD / panah, hanya saat mode manual aktif. */
function ManualDrive() {
  useEffect(() => {
    const keys = new Set<string>()
    const sync = () => {
      const fwd = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0)
      const turn = (keys.has('a') || keys.has('arrowleft') ? 1 : 0) - (keys.has('d') || keys.has('arrowright') ? 1 : 0)
      driveInput.fwd = fwd
      driveInput.turn = turn
    }
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (k === 't' && !e.repeat) {
        const eq = useEquip.getState()
        eq.setManual(!eq.units.tractor.manual)
      }
      if (!useEquip.getState().units.tractor.manual) return
      keys.add(k)
      sync()
    }
    const up = (e: KeyboardEvent) => {
      keys.delete(e.key.toLowerCase())
      sync()
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])
  return null
}

/** Kamera mengikuti alat terpilih; orbit bebas tetap bisa dipakai. */
function CameraRig() {
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null
  const camera = useThree((s) => s.camera)
  const delta = useRef(new THREE.Vector3())
  useFrame((_, dt) => {
    const { follow, units } = useEquip.getState()
    if (!follow || !controls) return
    const u = units[follow]
    const k = Math.min(1, dt * 3.5) // interpolasi halus
    delta.current.set(u.x - controls.target.x, 0, u.z - controls.target.z).multiplyScalar(k)
    controls.target.add(delta.current)
    camera.position.add(delta.current)
  })
  return null
}

function Sensors() {
  const sensors = useEquip((s) => s.sensors)
  return (
    <>
      {sensors.map((id) => {
        const [cx, cz] = plotCenter(id, SIM.plotPitch)
        return <Sensor key={id} x={cx + 3.6} z={cz + 3.6} />
      })}
    </>
  )
}

export default function Equipment() {
  return (
    <>
      <Tractor />
      <Drone />
      <Combine />
      <Pump />
      <Hut />
      <Sensors />
      <ManualDrive />
      <CameraRig />
    </>
  )
}
