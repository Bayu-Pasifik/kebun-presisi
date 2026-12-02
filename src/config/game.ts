// Semua angka game ada di sini. Jangan hardcode di tempat lain.
export const GAME = {
  grid: { size: 5, plotSize: 8 },
  season: {
    realSeconds: 12 * 60,
    speeds: [1, 2, 4] as const,
    tickSeconds: 1,
  },
  start: { cash: 5_000_000 },
  limits: {
    moisture: [0, 100],
    nutrient: [0, 100],
    ph: [4.0, 8.0],
    health: [0, 100],
    pest: [0, 100],
  },
  costs: {
    seedPerPlot: 50_000,
    fertilizerPerUse: 40_000,
    pesticidePerUse: 35_000,
    fuelPerLiter: 12_000,
    electricityPerKwh: 1_500,
  },
  price: {
    riceBasePerKg: 6_500,
    fluctuation: 0.15,
    yieldKgPerPlot: 600,
  },
  quality: {
    lowFpsThreshold: 40,
    lowFpsSeconds: 3,
  },
} as const

export type QualityLevel = 'low' | 'medium' | 'high'

export const DAY = {
  // detik nyata untuk satu hari penuh (24 jam game)
  realSecondsPerDay: 120,
  startHour: 9.5,
} as const

export const QUALITY_PRESETS = {
  low: { shadowMap: 1024, dpr: 1, shadows: true },
  medium: { shadowMap: 2048, dpr: 1.5, shadows: true },
  high: { shadowMap: 4096, dpr: 2, shadows: true },
} as const
