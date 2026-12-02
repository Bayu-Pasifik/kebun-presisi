import { create } from 'zustand'
import { EQUIP, SIM } from '../config/game'
import { canHarvest, canTill } from '../sim/plot'
import {
  TASK_FOR, createUnit, stepManual, stepUnit,
  type Ctx, type DriveInput, type TaskType, type Unit, type UnitKind,
} from '../sim/equipment'
import { GAME } from '../config/game'
import { plotCenter, plotName, useSim } from './useSim'
import { useToast } from './useToast'

interface EquipState {
  units: Record<UnitKind, Unit> // dimutasi langsung tiap frame (bukan state React)
  sensors: number[]
  follow: UnitKind | null
  version: number // naik ~4x/detik agar UI ikut segar
  dispatch: (type: TaskType, plotId: number) => boolean
  isQueued: (type: TaskType, plotId: number) => boolean
  setManual: (on: boolean) => void
  setFollow: (k: UnitKind | null) => void
  buySensor: (plotId: number) => boolean
}

const KINDS: UnitKind[] = ['tractor', 'combine', 'drone', 'pump']

export const useEquip = create<EquipState>((set, get) => ({
  units: Object.fromEntries(KINDS.map((k) => [k, createUnit(k)])) as Record<UnitKind, Unit>,
  sensors: [...EQUIP.startSensors],
  follow: null,
  version: 0,

  isQueued: (type, plotId) => {
    const u = get().units[TASK_FOR[type]]
    const same = (t: { type: TaskType; plotId: number } | null) => !!t && t.type === type && t.plotId === plotId
    return same(u.current) || u.queue.some(same)
  },

  dispatch: (type, plotId) => {
    const plot = useSim.getState().plots[plotId]
    if (type === 'till' && !canTill(plot)) return false
    if (type === 'harvest' && !canHarvest(plot)) return false
    if (get().isQueued(type, plotId)) return false
    get().units[TASK_FOR[type]].queue.push({ type, plotId })
    set((s) => ({ version: s.version + 1 }))
    return true
  },

  setManual: (on) => {
    const u = get().units.tractor
    u.manual = on
    if (on) {
      u.current = null
      u.phase = 'idle'
    }
    set((s) => ({ version: s.version + 1, follow: on ? 'tractor' : s.follow }))
  },

  setFollow: (follow) => set({ follow }),

  buySensor: (plotId) => {
    if (get().sensors.includes(plotId)) return false
    const sim = useSim.getState()
    if (sim.cash < EQUIP.sensorCost) {
      useToast.getState().push('Kas tidak cukup untuk membeli sensor', 'warn')
      return false
    }
    sim.addCash(-EQUIP.sensorCost)
    set((s) => ({ sensors: [...s.sensors, plotId] }))
    return true
  },
}))

const ctx: Ctx = {
  plotCenter: (id) => plotCenter(id, SIM.plotPitch),
  perform: (t) => {
    const sim = useSim.getState()
    if (t.type === 'harvest') {
      const kg = sim.harvestPlot(t.plotId)
      return { ok: kg > 0, kg }
    }
    const ok = sim.act(t.type, t.plotId)
    if (!ok) useToast.getState().push(`Tugas ${t.type} di ${plotName(t.plotId)} gagal (kas atau kondisi petak)`, 'warn')
    return { ok }
  },
  unload: (kg) => {
    const income = kg * GAME.price.riceBasePerKg
    useSim.getState().addCash(income)
    useToast.getState().push(`Hasil panen ${kg} kg terjual`, 'good')
  },
  charge: (cost) => {
    const sim = useSim.getState()
    if (sim.cash < cost) return false
    sim.addCash(-cost)
    return true
  },
  notify: (msg) => useToast.getState().push(msg, 'warn'),
}

export const driveInput: DriveInput = { fwd: 0, turn: 0 }

let uiTimer = 0
const SUBSTEP = 0.1

/** Dipanggil tiap frame dengan dt yang sudah dikali kecepatan game. */
export function stepEquipment(dt: number) {
  const { units } = useEquip.getState()
  units.pump.broken = useSim.getState().events.some((ev) => ev.kind === 'pompa_rusak')
  let left = dt
  while (left > 0) {
    const h = Math.min(SUBSTEP, left)
    left -= h
    for (const k of KINDS) {
      const u = units[k]
      if (k === 'tractor' && u.manual) {
        stepManual(u, h, driveInput, ctx, (id) => canTill(useSim.getState().plots[id]))
      } else stepUnit(u, h, ctx)
    }
  }
  uiTimer += dt
  if (uiTimer >= 0.25) {
    uiTimer = 0
    useEquip.setState((s) => ({ version: s.version + 1 }))
  }
}

if (import.meta.env.DEV) (window as unknown as { __equip: typeof useEquip }).__equip = useEquip
