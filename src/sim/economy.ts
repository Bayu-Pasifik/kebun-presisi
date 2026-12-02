// Ekonomi, skor, dan upgrade: murni, tanpa React.
import { GAME, SCORE, UPGRADES } from '../config/game'
import type { UnitKind } from './equipment'

export type Category =
  | 'benih' | 'pupuk' | 'pestisida' | 'bbm' | 'listrik' | 'perbaikan' | 'peralatan' | 'upgrade'

export const CATEGORY_LABEL: Record<Category, string> = {
  benih: 'Benih',
  pupuk: 'Pupuk',
  pestisida: 'Pestisida',
  bbm: 'BBM',
  listrik: 'Listrik',
  perbaikan: 'Perbaikan',
  peralatan: 'Sensor/alat',
  upgrade: 'Upgrade',
}

export interface Ledger {
  income: number
  kg: number // hasil terjual
  harvestedPlots: number
  irrigations: number
  fertilizations: number
  spend: Record<Category, number>
}

export const createLedger = (): Ledger => ({
  income: 0,
  kg: 0,
  harvestedPlots: 0,
  irrigations: 0,
  fertilizations: 0,
  spend: { benih: 0, pupuk: 0, pestisida: 0, bbm: 0, listrik: 0, perbaikan: 0, peralatan: 0, upgrade: 0 },
})

export const totalSpend = (l: Ledger) => Object.values(l.spend).reduce((a, b) => a + b, 0)

export interface ScoreBreakdown {
  harvest: number
  water: number
  fertilizer: number
  cash: number
  waterEff: number // 0..1
  fertEff: number // 0..1
  total: number
}

const eff = (ideal: number, used: number) => (ideal <= 0 ? 0 : Math.min(1, ideal / Math.max(1, used)))

export function computeScore(l: Ledger, cash: number): ScoreBreakdown {
  const harvest = SCORE.harvestPts * Math.min(1, l.kg / SCORE.maxKg)
  const waterEff = eff(l.harvestedPlots * SCORE.waterIdealPerPlot, l.irrigations)
  const fertEff = eff(l.harvestedPlots * SCORE.fertIdealPerPlot, l.fertilizations)
  const water = waterEff * SCORE.effPts
  const fertilizer = fertEff * SCORE.effPts
  const c = Math.max(0, cash) / SCORE.cashDivisor
  return {
    harvest: Math.round(harvest),
    water: Math.round(water),
    fertilizer: Math.round(fertilizer),
    cash: Math.round(c),
    waterEff,
    fertEff,
    total: Math.round(harvest + water + fertilizer + c),
  }
}

/** Harga jual gabah per kg untuk satu musim (fluktuasi ringan). */
export function rollPrice(rng: () => number = Math.random): number {
  const f = GAME.price.fluctuation
  const p = GAME.price.riceBasePerKg * (1 + (rng() * 2 - 1) * f)
  return Math.round(p / 50) * 50
}

export type UpgradeId = keyof typeof UPGRADES
export type Upgrades = Record<UpgradeId, number>

export const createUpgrades = (): Upgrades => ({
  droneSpeed: 0, droneBattery: 0, tractorEngine: 0, combineBin: 0, pumpFlow: 0,
})

/** Biaya naik ke level berikutnya (level saat ini 0-based). */
export const upgradeCost = (id: UpgradeId, level: number) => UPGRADES[id].cost * (level + 1)

export interface UnitMods {
  speed: number
  drain: number
  capAdd: number
}

export function modsFromUpgrades(u: Upgrades): Record<UnitKind, UnitMods> {
  return {
    drone: { speed: 1 + 0.25 * u.droneSpeed, drain: Math.pow(0.8, u.droneBattery), capAdd: 0 },
    tractor: { speed: 1 + 0.2 * u.tractorEngine, drain: Math.pow(0.85, u.tractorEngine), capAdd: 0 },
    combine: { speed: 1, drain: 1, capAdd: 80 * u.combineBin },
    pump: { speed: 1, drain: 1, capAdd: 0 },
  }
}

export const irrigateBonus = (u: Upgrades) => 10 * u.pumpFlow
