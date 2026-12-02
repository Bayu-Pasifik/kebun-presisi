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
