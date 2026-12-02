import { create } from 'zustand'
import { GAME } from '../config/game'
import * as P from '../sim/plot'
import type { ActionKind, ActiveEvent, Plot, WeatherKind } from '../sim/types'
import { WORLD } from '../config/game'
import { createWorld, envFor, spreadPests, stepWorld } from '../sim/world'
import { useToast } from './useToast'

const COUNT = GAME.grid.size * GAME.grid.size

interface SimState {
  plots: Plot[]
  tick: number
  speed: 1 | 2 | 4
  paused: boolean
  cash: number
  weather: WeatherKind
  weatherLeft: number
  forecast: WeatherKind[]
  events: ActiveEvent[]
  gap: number
  selected: number | null
  step: () => void
  setSpeed: (s: 1 | 2 | 4) => void
  togglePause: () => void
  select: (id: number | null) => void
  act: (kind: ActionKind, id: number) => boolean
  /** Panen ke bak combine: petak dikosongkan, hasil kg dikembalikan (uang cair saat bongkar). */
  harvestPlot: (id: number) => number
  addCash: (n: number) => void
  repairPump: () => boolean
}

export const actionCost = (kind: ActionKind) =>
  kind === 'plant'
    ? GAME.costs.seedPerPlot
    : kind === 'fertilize'
      ? GAME.costs.fertilizerPerUse
      : kind === 'irrigate'
        ? GAME.costs.electricityPerKwh * 5
        : kind === 'spray'
          ? GAME.costs.pesticidePerUse
          : kind === 'till'
          ? GAME.costs.fuelPerLiter * 2
          : 0

export const useSim = create<SimState>((set, get) => ({
  plots: Array.from({ length: COUNT }, (_, i) => P.createPlot(i)),
  tick: 0,
  speed: 1,
  paused: false,
  cash: GAME.start.cash,
  ...createWorld(),
  selected: null,

  step: () => {
    const s = get()
    const env = envFor(s)
    const stepped = spreadPests(s.plots.map((p) => P.stepPlot(p, env)))
    const r = stepWorld(
      { weather: s.weather, weatherLeft: s.weatherLeft, forecast: s.forecast, events: s.events, gap: s.gap },
      stepped,
    )
    for (const l of r.log) useToast.getState().push(l.msg, l.kind)
    set({ tick: s.tick + 1, plots: r.plots, ...r.world })
  },

  repairPump: () => {
    const s = get()
    if (!s.events.some((e) => e.kind === 'pompa_rusak')) return false
    const cost = WORLD.events.pompaRusak.repairCost
    if (s.cash < cost) {
      useToast.getState().push('Kas tidak cukup untuk memperbaiki pompa', 'warn')
      return false
    }
    set({ cash: s.cash - cost, events: s.events.filter((e) => e.kind !== 'pompa_rusak') })
    useToast.getState().push('Pompa air diperbaiki', 'good')
    return true
  },

  setSpeed: (speed) => set({ speed }),
  togglePause: () => set((s) => ({ paused: !s.paused })),
  select: (selected) => set({ selected }),

  harvestPlot: (id) => {
    const r = P.harvest(get().plots[id])
    if (!r) return 0
    set((s) => ({ plots: s.plots.map((p) => (p.id === id ? r.plot : p)) }))
    return r.kg
  },
  addCash: (n) => set((s) => ({ cash: s.cash + n })),

  act: (kind, id) => {
    const { plots, cash } = get()
    const plot = plots[id]
    const cost = actionCost(kind)
    if (cost > cash) return false

    let next: Plot | null = null
    let income = 0
    switch (kind) {
      case 'till':
        next = P.till(plot)
        break
      case 'plant':
        next = P.plant(plot)
        break
      case 'irrigate':
        next = P.irrigate(plot)
        break
      case 'fertilize':
        next = P.fertilize(plot)
        break
      case 'spray':
        next = P.spray(plot)
        break
      case 'harvest': {
        const r = P.harvest(plot)
        if (r) {
          next = r.plot
          income = r.kg * GAME.price.riceBasePerKg
        }
        break
      }
    }
    if (!next) return false
    const updated = next
    set({
      plots: plots.map((p) => (p.id === id ? updated : p)),
      cash: cash - cost + income,
    })
    return true
  },
}))

/** Posisi dunia (x,z) pusat petak. */
export function plotCenter(id: number, pitch: number): [number, number] {
  const n = GAME.grid.size
  const col = id % n
  const row = Math.floor(id / n)
  return [(col - (n - 1) / 2) * pitch, (row - (n - 1) / 2) * pitch]
}

export const plotName = (id: number) =>
  `${String.fromCharCode(65 + Math.floor(id / GAME.grid.size))}${(id % GAME.grid.size) + 1}`

// Hanya dev: akses store dari konsol untuk uji cepat
if (import.meta.env.DEV) (window as unknown as { __sim: typeof useSim }).__sim = useSim
