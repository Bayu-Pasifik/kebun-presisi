import { create } from 'zustand'
import { GAME, WORLD } from '../config/game'
import * as P from '../sim/plot'
import type { ActionKind, ActiveEvent, Plot, WeatherKind } from '../sim/types'
import { createWorld, envFor, spreadPests, stepWorld } from '../sim/world'
import {
  createLedger, createUpgrades, irrigateBonus, rollPrice, upgradeCost,
  type Category, type Ledger, type ScoreBreakdown, type UpgradeId, type Upgrades,
} from '../sim/economy'
import { UPGRADES } from '../config/game'
import { useToast } from './useToast'

const COUNT = GAME.grid.size * GAME.grid.size
const freshPlots = () => Array.from({ length: COUNT }, (_, i) => P.createPlot(i))

export interface Sample {
  t: number // tick
  moisture: number // rata-rata semua petak
  nutrient: number
  health: number // rata-rata petak bertanaman
  rain: number
}

const SAMPLE_EVERY = 5

export interface SeasonResult {
  season: number
  kg: number
  income: number
  spend: Ledger['spend']
  totalSpend: number
  net: number
  lostPlots: number // petak bertanaman yang tidak sempat dipanen
  score: ScoreBreakdown
  highScore: number
  newRecord: boolean
}

interface SimState {
  plots: Plot[]
  tick: number
  speed: 1 | 2 | 4
  paused: boolean
  cash: number
  price: number // Rp per kg musim ini
  season: number
  phase: 'play' | 'ended'
  result: SeasonResult | null
  ledger: Ledger
  history: Sample[]
  upgrades: Upgrades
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
  /** Jual hasil panen sebanyak kg dengan harga musim ini. */
  earn: (kg: number) => number
  /** Keluarkan uang; false jika kas tidak cukup. */
  spend: (cost: number, cat: Category) => boolean
  repairPump: () => boolean
  buyUpgrade: (id: UpgradeId) => boolean
  /** Reset musim baru; kas, upgrade, dan sensor terbawa. */
  nextSeason: () => void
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

const ACTION_CATEGORY: Partial<Record<ActionKind, Category>> = {
  plant: 'benih',
  fertilize: 'pupuk',
  spray: 'pestisida',
  till: 'bbm',
  irrigate: 'listrik',
}

export const useSim = create<SimState>((set, get) => ({
  plots: freshPlots(),
  tick: 0,
  speed: 1,
  paused: false,
  cash: GAME.start.cash,
  price: GAME.price.riceBasePerKg,
  season: 1,
  phase: 'play',
  result: null,
  ledger: createLedger(),
  history: [],
  upgrades: createUpgrades(),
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
    const tick = s.tick + 1
    let history = s.history
    if (tick % SAMPLE_EVERY === 0) {
      const n = r.plots.length
      const growing = r.plots.filter((p) => P.isGrowing(p.stage))
      history = [
        ...history,
        {
          t: tick,
          moisture: r.plots.reduce((a, p) => a + p.moisture, 0) / n,
          nutrient: r.plots.reduce((a, p) => a + p.nutrient, 0) / n,
          health: growing.length ? growing.reduce((a, p) => a + p.health, 0) / growing.length : 100,
          rain: env.rain,
        },
      ]
    }
    set({ tick, plots: r.plots, history, ...r.world })
  },

  spend: (cost, cat) => {
    const s = get()
    if (cost > s.cash) return false
    set({
      cash: s.cash - cost,
      ledger: { ...s.ledger, spend: { ...s.ledger.spend, [cat]: s.ledger.spend[cat] + cost } },
    })
    return true
  },

  earn: (kg) => {
    const s = get()
    const income = kg * s.price
    set({ cash: s.cash + income, ledger: { ...s.ledger, income: s.ledger.income + income, kg: s.ledger.kg + kg } })
    return income
  },

  repairPump: () => {
    const s = get()
    if (!s.events.some((e) => e.kind === 'pompa_rusak')) return false
    if (!s.spend(WORLD.events.pompaRusak.repairCost, 'perbaikan')) {
      useToast.getState().push('Kas tidak cukup untuk memperbaiki pompa', 'warn')
      return false
    }
    set((st) => ({ events: st.events.filter((e) => e.kind !== 'pompa_rusak') }))
    useToast.getState().push('Pompa air diperbaiki', 'good')
    return true
  },

  buyUpgrade: (id) => {
    const s = get()
    const level = s.upgrades[id]
    if (level >= UPGRADES[id].max) return false
    if (!s.spend(upgradeCost(id, level), 'upgrade')) return false
    set((st) => ({ upgrades: { ...st.upgrades, [id]: level + 1 } }))
    return true
  },

  nextSeason: () =>
    set((s) => ({
      plots: freshPlots(),
      tick: 0,
      season: s.season + 1,
      phase: 'play',
      result: null,
      paused: false,
      selected: null,
      price: rollPrice(),
      ledger: createLedger(),
      history: [],
      ...createWorld(),
    })),

  setSpeed: (speed) => set({ speed }),
  togglePause: () => set((s) => (s.phase === 'ended' ? s : { paused: !s.paused })),
  select: (selected) => set({ selected }),

  harvestPlot: (id) => {
    const r = P.harvest(get().plots[id])
    if (!r) return 0
    set((s) => ({
      plots: s.plots.map((p) => (p.id === id ? r.plot : p)),
      ledger: { ...s.ledger, harvestedPlots: s.ledger.harvestedPlots + 1 },
    }))
    return r.kg
  },

  act: (kind, id) => {
    const s = get()
    const plot = s.plots[id]
    const cost = actionCost(kind)
    if (cost > s.cash) return false

    let next: Plot | null = null
    let kg = 0
    switch (kind) {
      case 'till':
        next = P.till(plot)
        break
      case 'plant':
        next = P.plant(plot)
        break
      case 'irrigate':
        next = P.irrigate(plot, irrigateBonus(s.upgrades))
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
          kg = r.kg
        }
        break
      }
    }
    if (!next) return false
    const updated = next
    const cat = ACTION_CATEGORY[kind]
    set((st) => ({
      plots: st.plots.map((p) => (p.id === id ? updated : p)),
      cash: st.cash - cost,
      ledger: {
        ...st.ledger,
        spend: cat ? { ...st.ledger.spend, [cat]: st.ledger.spend[cat] + cost } : st.ledger.spend,
        irrigations: st.ledger.irrigations + (kind === 'irrigate' ? 1 : 0),
        fertilizations: st.ledger.fertilizations + (kind === 'fertilize' ? 1 : 0),
        harvestedPlots: st.ledger.harvestedPlots + (kind === 'harvest' ? 1 : 0),
      },
    }))
    if (kg > 0) get().earn(kg)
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
