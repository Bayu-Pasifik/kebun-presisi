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
    yieldKgPerPlot: 80,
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

export const SIM = {
  plotPitch: 8.5, // jarak antar pusat petak (8 m petak + 0.5 m pematang)
  riceSpacing: 0.65,
  initial: { moisture: 45, nutrient: 60, ph: 6.4, health: 100, pest: 0 },
  evapPerTick: 0.06,
  nutrientUsePerTick: 0.03,
  phTarget: 6.5,
  phDriftPerTick: 0.0005,
  // progres 0..100 dari tanam sampai siap panen; 80% durasi musim pada kondisi ideal
  growthPerTick: 100 / (GAME.season.realSeconds * 0.8),
  stageThresholds: { ditanam: 8, vegetatif: 40, generatif: 70, matang: 100 },
  riceHeight: { ditanam: 0.25, vegetatif: 0.5, generatif: 0.8, matang: 0.95, siap_panen: 1.0 },
  moistureOptimal: [40, 90],
  nutrientMin: 30,
  phOptimal: [5.5, 7.5],
  stress: { moisture: 20, nutrient: 15, pest: 50, damage: 0.2, recover: 0.05 },
  action: {
    irrigateMoisture: 35,
    fertilizeNutrient: 30,
    fertilizePh: -0.1,
    tillMoisture: 5,
    sprayPest: 50,
  },
  weather: {
    cerah: { evap: 1, rain: 0 },
    mendung: { evap: 0.6, rain: 0 },
    hujan: { evap: 0.3, rain: 0.5 },
    kemarau: { evap: 2, rain: 0 },
  },
} as const

export const QUALITY_PRESETS = {
  low: { shadowMap: 1024, dpr: 1, shadows: true, post: 'none', lodRadius: 12, msaa: 2, birds: 8, flowers: 150, trees: 14, dragonflies: 0, rainScale: 0.5 },
  medium: { shadowMap: 2048, dpr: 1.5, shadows: true, post: 'medium', lodRadius: 20, msaa: 4, birds: 18, flowers: 400, trees: 28, dragonflies: 10, rainScale: 0.8 },
  high: { shadowMap: 4096, dpr: 2, shadows: true, post: 'high', lodRadius: 28, msaa: 4, birds: 30, flowers: 800, trees: 44, dragonflies: 24, rainScale: 1 },
} as const

export const EQUIP = {
  lowThreshold: 20, // % BBM/baterai: kembali ke depot
  serviceSeconds: 4,
  taskSeconds: { till: 4, fertilize: 5, spray: 5, irrigate: 4, harvest: 5 },
  sensorCost: 300_000,
  startSensors: [12, 7, 11, 13, 17],
  hut: [0, 34],
  canalX: -25,
  units: {
    tractor: { speed: 4, drainMove: 0.6, drainWork: 0.3, refuelCost: GAME.costs.fuelPerLiter * 20, capacityKg: 0, home: [7, 29] },
    combine: { speed: 3, drainMove: 0.8, drainWork: 0.4, refuelCost: GAME.costs.fuelPerLiter * 30, capacityKg: 240, home: [14, 29] },
    drone: { speed: 8, drainMove: 1.1, drainWork: 1.4, refuelCost: GAME.costs.electricityPerKwh * 5, capacityKg: 0, home: [-7, 29] },
    pump: { speed: 0, drainMove: 0, drainWork: 0.7, refuelCost: GAME.costs.fuelPerLiter * 8, capacityKg: 0, home: [-26, 29] },
  },
} as const

export const WORLD = {
  segmentTicks: 60, // satu hari game = 2 segmen cuaca
  forecastSegments: 2, // prakiraan 1 hari ke depan
  // peluang cuaca segmen berikutnya (urutan: cerah, mendung, hujan, kemarau)
  matrix: {
    cerah: { cerah: 0.5, mendung: 0.3, hujan: 0.12, kemarau: 0.08 },
    mendung: { cerah: 0.3, mendung: 0.3, hujan: 0.35, kemarau: 0.05 },
    hujan: { cerah: 0.25, mendung: 0.4, hujan: 0.35, kemarau: 0 },
    kemarau: { cerah: 0.2, mendung: 0.1, hujan: 0, kemarau: 0.7 },
  },
  minGapTicks: 60,
  events: {
    hujanDeras: { chance: 1 / 400, duration: 40, rain: 1.2, evapMul: 0.3 },
    kekeringan: { chance: 1 / 400, duration: 90, evapMul: 3 },
    wereng: { chance: 1 / 350, initialPest: 60 },
    pompaRusak: { chance: 1 / 500, duration: 80, repairCost: 150_000 },
  },
  pest: { grow: 0.04, decay: 0.05, spread: 0.1, spreadThreshold: 25, growthPenalty: 0.5 },
} as const

export const SCORE = {
  harvestPts: 4000, // poin untuk panen penuh (semua petak)
  maxKg: GAME.grid.size * GAME.grid.size * GAME.price.yieldKgPerPlot,
  waterIdealPerPlot: 4, // pengairan ideal per petak panen
  fertIdealPerPlot: 3, // pemupukan ideal per petak panen
  effPts: 1500, // poin efisiensi air/pupuk (masing-masing, maksimum)
  cashDivisor: 4000, // sisa modal / divisor = poin
} as const

export const UPGRADES = {
  droneSpeed: { label: 'Drone lebih cepat', desc: '+25% kecepatan terbang per level', max: 3, cost: 800_000 },
  droneBattery: { label: 'Baterai drone besar', desc: '-20% konsumsi baterai per level', max: 3, cost: 700_000 },
  tractorEngine: { label: 'Mesin traktor', desc: '+20% kecepatan, -15% BBM per level', max: 3, cost: 900_000 },
  combineBin: { label: 'Bak combine besar', desc: '+80 kg kapasitas per level', max: 3, cost: 1_000_000 },
  pumpFlow: { label: 'Pompa debit besar', desc: '+10 kelembapan per pengairan per level', max: 3, cost: 600_000 },
} as const

export const SENSOR_PACK = { count: 5, cost: 1_000_000 } as const
export const HIGHSCORE_KEY = 'sawah-presisi-highscore'
