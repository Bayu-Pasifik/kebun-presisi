import { GAME, HIGHSCORE_KEY } from '../config/game'
import { computeScore, totalSpend } from '../sim/economy'
import { isGrowing } from '../sim/plot'
import { useEquip } from './useEquip'
import { useSim } from './useSim'

export function loadHighScore(): number {
  try {
    return Number(localStorage.getItem(HIGHSCORE_KEY)) || 0
  } catch {
    return 0 // localStorage tidak tersedia (mode privat)
  }
}

function saveHighScore(v: number) {
  try {
    localStorage.setItem(HIGHSCORE_KEY, String(v))
  } catch {
    /* abaikan */
  }
}

/** Dipanggil tiap frame setelah sim berjalan: akhiri musim saat waktunya habis. */
export function checkSeasonEnd() {
  const s = useSim.getState()
  if (s.phase === 'play' && s.tick >= GAME.season.realSeconds) endSeason()
}

export function endSeason() {
  // Jual sisa muatan combine sebelum menghitung
  const combine = useEquip.getState().units.combine
  if (combine.cargo > 0) {
    useSim.getState().earn(combine.cargo)
    combine.cargo = 0
  }
  const s = useSim.getState()
  const lostPlots = s.plots.filter((p) => isGrowing(p.stage) || p.stage === 'siap_panen').length
  const score = computeScore(s.ledger, s.cash)
  const prev = loadHighScore()
  const newRecord = score.total > prev
  if (newRecord) saveHighScore(score.total)
  const spend = totalSpend(s.ledger)
  useSim.setState({
    phase: 'ended',
    paused: true,
    selected: null,
    result: {
      season: s.season,
      kg: s.ledger.kg,
      income: s.ledger.income,
      spend: s.ledger.spend,
      totalSpend: spend,
      net: s.ledger.income - spend,
      lostPlots,
      score,
      highScore: Math.max(prev, score.total),
      newRecord,
    },
  })
}

export function startNextSeason() {
  useEquip.getState().resetUnits()
  useSim.getState().nextSeason()
}

// Hanya dev: uji cepat dari konsol (hindari import() dinamis yang menggandakan store)
if (import.meta.env.DEV) (window as unknown as { __season: unknown }).__season = { endSeason, checkSeasonEnd, startNextSeason }
