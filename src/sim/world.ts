// Mesin cuaca dan event acak. Murni: kirim `rng` untuk uji yang deterministik.
import { SIM, WORLD, GAME } from '../config/game'
import { isGrowing } from './plot'
import type { ActiveEvent, Env, EventKind, Plot, WeatherKind } from './types'

export type Rng = () => number

export interface World {
  weather: WeatherKind
  weatherLeft: number // tick sampai segmen cuaca berganti
  forecast: WeatherKind[] // segmen berikutnya (1 hari)
  events: ActiveEvent[]
  gap: number // jeda sejak event terakhir
}

export interface LogEntry {
  msg: string
  kind: 'info' | 'warn' | 'danger' | 'good'
}

const KINDS: WeatherKind[] = ['cerah', 'mendung', 'hujan', 'kemarau']

function nextWeather(from: WeatherKind, rng: Rng): WeatherKind {
  const row = WORLD.matrix[from]
  let r = rng()
  for (const k of KINDS) {
    r -= row[k]
    if (r <= 0) return k
  }
  return from
}

export function createWorld(rng: Rng = Math.random): World {
  const forecast: WeatherKind[] = []
  let prev: WeatherKind = 'cerah'
  for (let i = 0; i < WORLD.forecastSegments; i++) {
    prev = nextWeather(prev, rng)
    forecast.push(prev)
  }
  return { weather: 'cerah', weatherLeft: WORLD.segmentTicks, forecast, events: [], gap: 0 }
}

/** Lingkungan efektif tick ini. */
export function envFor(w: Pick<World, 'weather' | 'events'>): Env {
  const base = SIM.weather[w.weather]
  let { evap, rain } = base
  for (const e of w.events) {
    if (e.kind === 'hujan_deras') {
      rain += WORLD.events.hujanDeras.rain
      evap *= WORLD.events.hujanDeras.evapMul
    } else if (e.kind === 'kekeringan') {
      evap *= WORLD.events.kekeringan.evapMul
      rain = 0
    }
  }
  return { evap, rain }
}

const WEATHER_TEXT: Record<WeatherKind, string> = {
  cerah: 'Cuaca cerah',
  mendung: 'Langit mulai mendung',
  hujan: 'Hujan mulai turun',
  kemarau: 'Kemarau panjang dimulai',
}

const NEIGHBORS = (id: number): number[] => {
  const n = GAME.grid.size
  const c = id % n
  const out: number[] = []
  if (c > 0) out.push(id - 1)
  if (c < n - 1) out.push(id + 1)
  if (id >= n) out.push(id - n)
  if (id < n * (n - 1)) out.push(id + n)
  return out
}

/** Hama menyebar dari petak terjangkit ke tetangga yang bertanaman. */
export function spreadPests(plots: Plot[]): Plot[] {
  const add = new Array<number>(plots.length).fill(0)
  for (const p of plots) {
    if (p.pest < WORLD.pest.spreadThreshold) continue
    for (const nb of NEIGHBORS(p.id)) {
      if (isGrowing(plots[nb].stage)) add[nb] += WORLD.pest.spread * (p.pest / 100)
    }
  }
  return plots.map((p, i) => (add[i] > 0 ? { ...p, pest: Math.min(100, p.pest + add[i]) } : p))
}

const plotLabel = (id: number) =>
  `${String.fromCharCode(65 + Math.floor(id / GAME.grid.size))}${(id % GAME.grid.size) + 1}`

/** Satu tick dunia: ganti cuaca per segmen, usia event, dan event acak baru. */
export function stepWorld(
  w: World,
  plots: Plot[],
  rng: Rng = Math.random,
): { world: World; plots: Plot[]; log: LogEntry[] } {
  const log: LogEntry[] = []
  let weather = w.weather
  let weatherLeft = w.weatherLeft - 1
  let forecast = w.forecast
  let gap = w.gap + 1

  // Usia event aktif
  let events = w.events.map((e) => ({ ...e, left: e.left - 1 }))
  const ended = events.filter((e) => e.left <= 0)
  events = events.filter((e) => e.left > 0)
  for (const e of ended) {
    if (e.kind === 'pompa_rusak') log.push({ msg: 'Pompa air pulih kembali', kind: 'good' })
    if (e.kind === 'hujan_deras') log.push({ msg: 'Hujan deras reda', kind: 'info' })
    if (e.kind === 'kekeringan') log.push({ msg: 'Kekeringan berakhir', kind: 'info' })
  }

  // Ganti segmen cuaca (kecuali event cuaca masih aktif)
  const weatherEvent = events.some((e) => e.kind === 'hujan_deras' || e.kind === 'kekeringan')
  if (weatherLeft <= 0 && !weatherEvent) {
    weather = forecast[0]
    forecast = [...forecast.slice(1), nextWeather(forecast[forecast.length - 1], rng)]
    weatherLeft = WORLD.segmentTicks
    log.push({ msg: WEATHER_TEXT[weather], kind: 'info' })
  } else if (weatherLeft <= 0) weatherLeft = 1

  // Event acak baru
  let nextPlots = plots
  if (gap >= WORLD.minGapTicks) {
    const E = WORLD.events
    const has = (k: EventKind) => events.some((e) => e.kind === k)
    const planted = plots.filter((p) => isGrowing(p.stage))
    // Satu lemparan, rentang peluang tidak saling tumpang tindih
    const r = rng()
    let t = 0
    const roll = (chance: number) => {
      const lo = t
      t += chance
      return r >= lo && r < t
    }
    const rainHit = roll(E.hujanDeras.chance)
    const droughtHit = roll(E.kekeringan.chance)
    const pestHit = roll(E.wereng.chance)
    const pumpHit = roll(E.pompaRusak.chance)
    if (rainHit && !has('hujan_deras') && !has('kekeringan')) {
      events.push({ kind: 'hujan_deras', left: E.hujanDeras.duration })
      weather = 'hujan'
      log.push({ msg: 'Hujan deras! Kelembapan naik cepat', kind: 'warn' })
      gap = 0
    } else if (droughtHit && !has('hujan_deras') && !has('kekeringan')) {
      events.push({ kind: 'kekeringan', left: E.kekeringan.duration })
      weather = 'kemarau'
      log.push({ msg: 'Kekeringan! Tanah cepat mengering', kind: 'danger' })
      gap = 0
    } else if (pestHit && planted.length > 0) {
      const target = planted[Math.floor(rng() * planted.length)]
      nextPlots = plots.map((p) =>
        p.id === target.id ? { ...p, pest: Math.max(p.pest, E.wereng.initialPest) } : p,
      )
      log.push({ msg: `Serangan wereng di petak ${plotLabel(target.id)}!`, kind: 'danger' })
      gap = 0
    } else if (pumpHit && !has('pompa_rusak')) {
      events.push({ kind: 'pompa_rusak', left: E.pompaRusak.duration })
      log.push({ msg: 'Pompa air rusak! Perbaiki atau tunggu pulih', kind: 'danger' })
      gap = 0
    }
  }

  return { world: { weather, weatherLeft, forecast, events, gap }, plots: nextPlots, log }
}
