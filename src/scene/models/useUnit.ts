import { useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useEquip } from '../../store/useEquip'
import type { Unit, UnitKind } from '../../sim/equipment'

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

/**
 * Sinkronkan group 3D dengan state alat. `extra` dipanggil tiap frame untuk animasi
 * bagian (roda, baling-baling). `altitude` opsional untuk drone.
 */
export function useUnit(
  kind: UnitKind,
  group: RefObject<THREE.Group | null>,
  extra?: (u: Unit, dt: number, g: THREE.Group) => void,
  altitude?: (u: Unit) => number,
) {
  const yaw = useRef<number | null>(null)
  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    const u = useEquip.getState().units[kind]
    if (yaw.current === null) yaw.current = u.heading
    yaw.current += wrap(u.heading - yaw.current) * Math.min(1, dt * 6)
    const y = altitude ? altitude(u) : 0
    g.position.set(u.x, altitude ? g.position.y + (y - g.position.y) * Math.min(1, dt * 3) : 0, u.z)
    g.rotation.y = yaw.current
    extra?.(u, dt, g)
  })
}
