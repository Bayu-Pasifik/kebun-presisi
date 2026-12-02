// Logika simulasi murni: tanpa React/Three, mudah diuji.
import { GAME, SIM, WORLD } from '../config/game'
import type { Env, Plot, Stage } from './types'

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const [PH_MIN, PH_MAX] = GAME.limits.ph

export function createPlot(id: number): Plot {
  return { id, ...SIM.initial, stage: 'kosong', progress: 0 }
}

export function stageFromProgress(progress: number): Stage {
  const t = SIM.stageThresholds
  if (progress >= 100) return 'siap_panen'
  if (progress < t.ditanam) return 'ditanam'
  if (progress < t.vegetatif) return 'vegetatif'
  if (progress < t.generatif) return 'generatif'
  return 'matang'
}

export const isGrowing = (s: Stage) =>
  s === 'ditanam' || s === 'vegetatif' || s === 'generatif' || s === 'matang'

/** Faktor pertumbuhan 0..1 dari kondisi petak. */
export function growthFactor(p: Plot): number {
  const [mLo, mHi] = SIM.moistureOptimal
  const moistureF =
    p.moisture < mLo ? p.moisture / mLo : p.moisture > mHi ? 1 - (p.moisture - mHi) / 40 : 1
  const nutrientF = p.nutrient < SIM.nutrientMin ? p.nutrient / SIM.nutrientMin : 1
  const [phLo, phHi] = SIM.phOptimal
  const dev = p.ph < phLo ? phLo - p.ph : p.ph > phHi ? p.ph - phHi : 0
  const phF = Math.max(0.3, 1 - dev * 0.3)
  const pestF = 1 - (p.pest / 100) * WORLD.pest.growthPenalty
  return clamp(moistureF, 0, 1) * nutrientF * phF * (p.health / 100) * pestF
}

/** Satu tick (1 detik) untuk satu petak. */
export function stepPlot(p: Plot, env: Env): Plot {
  const n = { ...p }

  // Kelembapan: penguapan dan hujan
  n.moisture = clamp(p.moisture - SIM.evapPerTick * env.evap + env.rain, 0, 100)
  // Hama tumbuh di tanaman, mereda di petak tanpa tanaman
  if (p.pest > 0) {
    n.pest = clamp(p.pest + (isGrowing(p.stage) ? WORLD.pest.grow : -WORLD.pest.decay), 0, 100)
  }
  // pH pelan-pelan kembali ke target
  n.ph = clamp(p.ph + Math.sign(SIM.phTarget - p.ph) * SIM.phDriftPerTick, PH_MIN, PH_MAX)

  if (!isGrowing(p.stage)) return n

  const f = growthFactor(p)
  n.nutrient = clamp(p.nutrient - SIM.nutrientUsePerTick, 0, 100)
  n.progress = Math.min(100, p.progress + SIM.growthPerTick * f)

  // Kesehatan
  const s = SIM.stress
  const stressed = p.moisture < s.moisture || p.nutrient < s.nutrient || p.pest > s.pest
  if (stressed) n.health = clamp(p.health - s.damage, 0, 100)
  else if (f > 0.7) n.health = clamp(p.health + s.recover, 0, 100)

  if (n.health <= 0) return { ...n, stage: 'kosong', progress: 0, health: 100 } // gagal panen
  n.stage = stageFromProgress(n.progress)
  return n
}

// --- Aksi pemain (mengembalikan petak baru, atau null jika tidak valid) ---

export const canTill = (p: Plot) => p.stage === 'kosong'
export const canPlant = (p: Plot) => p.stage === 'diolah'
export const canHarvest = (p: Plot) => p.stage === 'siap_panen'

export function till(p: Plot): Plot | null {
  if (!canTill(p)) return null
  return { ...p, stage: 'diolah', moisture: clamp(p.moisture + SIM.action.tillMoisture, 0, 100) }
}

export function plant(p: Plot): Plot | null {
  if (!canPlant(p)) return null
  return { ...p, stage: 'ditanam', progress: 0, health: 100 }
}

export function spray(p: Plot): Plot {
  return { ...p, pest: clamp(p.pest - SIM.action.sprayPest, 0, 100) }
}

export function irrigate(p: Plot, bonus = 0): Plot {
  return { ...p, moisture: clamp(p.moisture + SIM.action.irrigateMoisture + bonus, 0, 100) }
}

export function fertilize(p: Plot): Plot {
  return {
    ...p,
    nutrient: clamp(p.nutrient + SIM.action.fertilizeNutrient, 0, 100),
    ph: clamp(p.ph + SIM.action.fertilizePh, PH_MIN, PH_MAX),
  }
}

/** Panen: hasil kg dan petak kosong kembali. */
export function harvest(p: Plot): { plot: Plot; kg: number } | null {
  if (!canHarvest(p)) return null
  const kg = Math.round(GAME.price.yieldKgPerPlot * (p.health / 100))
  return { plot: { ...p, stage: 'kosong', progress: 0, health: 100 }, kg }
}
