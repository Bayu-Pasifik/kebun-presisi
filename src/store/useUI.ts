import { create } from 'zustand'
import { setMuted } from '../audio/audio'

const TUTORIAL_KEY = 'sawah-presisi-tutorial-done'

export const tutorialDone = () => {
  try {
    return localStorage.getItem(TUTORIAL_KEY) === '1'
  } catch {
    return false
  }
}

interface UIState {
  hover: number | null
  dashboard: boolean
  help: boolean
  muted: boolean
  toggleMute: () => void
  tutorialStep: number | null // null = tidak tampil
  setHover: (id: number | null) => void
  toggleDashboard: () => void
  toggleHelp: () => void
  startTutorial: () => void
  setTutorialStep: (n: number | null) => void
  endTutorial: () => void
}

export const TUTORIAL_STEPS = 5

export const useUI = create<UIState>((set) => ({
  hover: null,
  dashboard: false,
  help: false,
  muted: false,
  toggleMute: () =>
    set((s) => {
      setMuted(!s.muted)
      return { muted: !s.muted }
    }),
  tutorialStep: null,
  setHover: (hover) => set({ hover }),
  toggleDashboard: () => set((s) => ({ dashboard: !s.dashboard })),
  toggleHelp: () => set((s) => ({ help: !s.help })),
  startTutorial: () => set({ tutorialStep: 0 }),
  setTutorialStep: (tutorialStep) => set({ tutorialStep }),
  endTutorial: () => {
    try {
      localStorage.setItem(TUTORIAL_KEY, '1')
    } catch {
      /* abaikan */
    }
    set({ tutorialStep: null })
  },
}))
