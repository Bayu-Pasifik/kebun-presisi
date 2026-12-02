import { create } from 'zustand'

export type ToastKind = 'info' | 'warn' | 'danger' | 'good'
export interface Toast {
  id: number
  msg: string
  kind: ToastKind
}

interface ToastState {
  toasts: Toast[]
  push: (msg: string, kind?: ToastKind) => void
  dismiss: (id: number) => void
}

let next = 1
const recent = new Map<string, number>()

export const useToast = create<ToastState>((set, get) => ({
  toasts: [],
  push: (msg, kind = 'info') => {
    // cegah pesan identik beruntun (spam)
    const now = Date.now()
    if ((recent.get(msg) ?? 0) > now - 4000) return
    recent.set(msg, now)
    const id = next++
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, msg, kind }] }))
    setTimeout(() => get().dismiss(id), 5000)
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))
