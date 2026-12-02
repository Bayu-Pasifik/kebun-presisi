import { create } from 'zustand'
import { DAY, type QualityLevel } from '../config/game'

interface GameState {
  started: boolean
  quality: QualityLevel
  hour: number // 0..24
  debug: boolean
  start: () => void
  setQuality: (q: QualityLevel) => void
  setHour: (h: number) => void
  toggleDebug: () => void
}

export const useGame = create<GameState>((set) => ({
  started: false,
  quality: 'medium',
  hour: DAY.startHour,
  debug: new URLSearchParams(location.search).has('debug'),
  start: () => set({ started: true }),
  setQuality: (quality) => set({ quality }),
  setHour: (hour) => set({ hour }),
  toggleDebug: () => set((s) => ({ debug: !s.debug })),
}))

if (import.meta.env.DEV) (window as unknown as { __game: typeof useGame }).__game = useGame
