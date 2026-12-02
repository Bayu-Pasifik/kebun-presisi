// Logika alat murni (tanpa React/Three): gerak, antrean tugas, BBM/baterai, bongkar muat.
import { EQUIP, GAME, SIM } from '../config/game'
import type { UnitMods } from './economy'

export type UnitKind = keyof typeof EQUIP.units
export type TaskType = keyof typeof EQUIP.taskSeconds
export type Phase = 'idle' | 'moving' | 'working' | 'returning' | 'servicing'

export interface Task {
  type: TaskType
  plotId: number
}

export interface Unit {
  kind: UnitKind
  x: number
  z: number
  heading: number // radian, 0 = +z
  phase: Phase
  timer: number
  resource: number // BBM atau baterai, 0-100
  cargo: number // kg (combine)
  queue: Task[]
  current: Task | null
  manual: boolean
  travelled: number // jarak tempuh, untuk putaran roda
  broken: boolean // rusak (event): tidak bisa bekerja
}

export interface Ctx {
  plotCenter: (id: number) => [number, number]
  /** Jalankan aksi pada petak. kg > 0 untuk panen ke bak. */
  perform: (t: Task) => { ok: boolean; kg?: number }
  unload: (kg: number) => void
  /** Bayar isi ulang; false jika kas tidak cukup. */
  charge: (cost: number, kind: UnitKind) => boolean
  notify: (msg: string) => void
}

/** Pengganda hasil upgrade; diisi ulang oleh store saat upgrade dibeli. */
export const mods: Record<UnitKind, UnitMods> = {
  tractor: { speed: 1, drain: 1, capAdd: 0 },
  combine: { speed: 1, drain: 1, capAdd: 0 },
  drone: { speed: 1, drain: 1, capAdd: 0 },
  pump: { speed: 1, drain: 1, capAdd: 0 },
}

export const capacityOf = (k: UnitKind) => EQUIP.units[k].capacityKg + (EQUIP.units[k].capacityKg > 0 ? mods[k].capAdd : 0)

export const UNIT_NAME: Record<UnitKind, string> = {
  tractor: 'Traktor',
  combine: 'Combine',
  drone: 'Drone',
  pump: 'Pompa air',
}

export const TASK_FOR: Record<TaskType, UnitKind> = {
  till: 'tractor',
  fertilize: 'drone',
  spray: 'drone',
  irrigate: 'pump',
  harvest: 'combine',
}

export function createUnit(kind: UnitKind): Unit {
  const [x, z] = EQUIP.units[kind].home
  return {
    kind, x, z, heading: Math.PI, phase: 'idle', timer: 0, resource: 100,
    cargo: 0, queue: [], current: null, manual: false, travelled: 0, broken: false,
  }
}

/** Petak di bawah koordinat (x,z), atau -1. */
export function plotAt(x: number, z: number): number {
  const n = GAME.grid.size
  const col = Math.round(x / SIM.plotPitch + (n - 1) / 2)
  const row = Math.round(z / SIM.plotPitch + (n - 1) / 2)
  if (col < 0 || row < 0 || col >= n || row >= n) return -1
  const cx = (col - (n - 1) / 2) * SIM.plotPitch
  const cz = (row - (n - 1) / 2) * SIM.plotPitch
  const half = GAME.grid.plotSize / 2
  return Math.abs(x - cx) < half && Math.abs(z - cz) < half ? row * n + col : -1
}

function moveToward(u: Unit, tx: number, tz: number, step: number): boolean {
  const dx = tx - u.x
  const dz = tz - u.z
  const d = Math.hypot(dx, dz)
  if (d <= step || d < 0.05) {
    u.x = tx
    u.z = tz
    u.travelled += d
    return true
  }
  u.x += (dx / d) * step
  u.z += (dz / d) * step
  u.heading = Math.atan2(dx, dz)
  u.travelled += step
  return false
}

const speedOf = (u: Unit) => EQUIP.units[u.kind].speed * mods[u.kind].speed * (u.resource > 0 ? 1 : 0.3)
const drain = (u: Unit, rate: number, dt: number) => {
  u.resource = Math.max(0, u.resource - rate * mods[u.kind].drain * dt)
}
const distHome = (u: Unit) => {
  const [hx, hz] = EQUIP.units[u.kind].home
  return Math.hypot(u.x - hx, u.z - hz)
}
const needsService = (u: Unit) =>
  u.resource < EQUIP.lowThreshold ||
  (EQUIP.units[u.kind].capacityKg > 0 && u.cargo >= capacityOf(u.kind))

/** Satu langkah waktu (detik, sudah dikali kecepatan game). */
export function stepUnit(u: Unit, dt: number, ctx: Ctx): void {
  if (u.manual || u.broken) return
  const cfg = EQUIP.units[u.kind]
  const stationary = cfg.speed === 0

  switch (u.phase) {
    case 'idle': {
      if (needsService(u)) {
        u.phase = stationary ? 'servicing' : 'returning'
        u.timer = EQUIP.serviceSeconds
        return
      }
      const next = u.queue.shift()
      if (next) {
        u.current = next
        u.phase = stationary ? 'working' : 'moving'
        u.timer = EQUIP.taskSeconds[next.type]
      } else if (!stationary && distHome(u) > 0.5) {
        u.phase = 'returning'
      }
      return
    }
    case 'moving': {
      const t = u.current
      if (!t) { u.phase = 'idle'; return }
      const [tx, tz] = ctx.plotCenter(t.plotId)
      drain(u, cfg.drainMove, dt)
      if (moveToward(u, tx, tz, speedOf(u) * dt)) {
        u.phase = 'working'
        u.timer = EQUIP.taskSeconds[t.type]
      }
      return
    }
    case 'working': {
      drain(u, cfg.drainWork, dt)
      u.timer -= dt
      if (u.timer > 0) return
      const t = u.current
      u.current = null
      u.phase = 'idle'
      if (!t) return
      const r = ctx.perform(t)
      if (r.ok && r.kg) u.cargo += r.kg
      return
    }
    case 'returning': {
      const [hx, hz] = cfg.home
      drain(u, cfg.drainMove, dt)
      if (moveToward(u, hx, hz, speedOf(u) * dt)) {
        if (u.cargo > 0) {
          ctx.unload(u.cargo)
          u.cargo = 0
        }
        if (u.resource < 100) {
          u.phase = 'servicing'
          u.timer = EQUIP.serviceSeconds
        } else u.phase = 'idle'
      }
      return
    }
    case 'servicing': {
      u.timer -= dt
      if (u.timer > 0) return
      const cost = Math.round((cfg.refuelCost * (100 - u.resource)) / 100)
      if (cost > 0 && !ctx.charge(cost, u.kind)) {
        u.timer = 1 // coba lagi nanti
        ctx.notify(`Kas tidak cukup untuk mengisi ${UNIT_NAME[u.kind]}`)
        return
      }
      u.resource = 100
      u.phase = 'idle'
      return
    }
  }
}

export interface DriveInput {
  fwd: number // -1..1
  turn: number // -1..1 (kiri positif)
}

/** Kendali manual traktor (WASD): olah tanah otomatis di petak kosong. */
export function stepManual(u: Unit, dt: number, input: DriveInput, ctx: Ctx, tillable: (id: number) => boolean): void {
  const cfg = EQUIP.units[u.kind]
  const moving = input.fwd !== 0
  const speed = cfg.speed * mods[u.kind].speed * (u.resource > 0 ? 1 : 0.3)
  u.heading += input.turn * 1.8 * dt * (moving ? Math.sign(input.fwd) : 1) * (moving ? 1 : 0.4)
  if (moving) {
    const s = input.fwd * speed * dt
    u.x += Math.sin(u.heading) * s
    u.z += Math.cos(u.heading) * s
    u.travelled += s
    drain(u, cfg.drainMove, dt)
  }
  const id = plotAt(u.x, u.z)
  if (id >= 0 && moving && tillable(id)) {
    u.timer += dt
    drain(u, cfg.drainWork, dt)
    if (u.timer >= 1.2) {
      u.timer = 0
      ctx.perform({ type: 'till', plotId: id })
    }
  } else u.timer = 0
}
