import { useEffect } from 'react'
import { useEquip } from '../store/useEquip'
import { useSim } from '../store/useSim'
import { useUI } from '../store/useUI'
import { canPlant } from '../sim/plot'
import type { TaskType } from '../sim/equipment'

const TASK_KEYS: Record<string, TaskType> = { o: 'till', i: 'irrigate', p: 'fertilize', e: 'spray', h: 'harvest' }

export const SHORTCUTS: [string, string][] = [
  ['Spasi', 'Jeda / lanjut'],
  ['1 2 3', 'Kecepatan 1× 2× 4×'],
  ['Esc', 'Batalkan pilihan'],
  ['O', 'Olah petak (traktor)'],
  ['N', 'Tanam'],
  ['I', 'Airi (pompa)'],
  ['P', 'Pupuk (drone)'],
  ['E', 'Semprot hama (drone)'],
  ['H', 'Panen (combine)'],
  ['T', 'Traktor manual (WASD)'],
  ['B', 'Dashboard'],
  ['M', 'Suara aktif / bisu'],
  ['?', 'Bantuan pintasan'],
]

/** Pintasan keyboard untuk aksi utama (tidak aktif saat mengetik di input). */
export default function Hotkeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      const sim = useSim.getState()
      if (sim.phase !== 'play') return
      const k = e.key.toLowerCase()
      if (e.code === 'Space') {
        e.preventDefault()
        sim.togglePause()
      } else if (k === '1') sim.setSpeed(1)
      else if (k === '2') sim.setSpeed(2)
      else if (k === '3') sim.setSpeed(4)
      else if (k === 'escape') {
        sim.select(null)
        if (useUI.getState().help) useUI.getState().toggleHelp()
      } else if (k === 'b') useUI.getState().toggleDashboard()
      else if (k === 'm') useUI.getState().toggleMute()
      else if (k === '?' || (k === '/' && e.shiftKey)) useUI.getState().toggleHelp()
      else if (sim.selected !== null && !useEquip.getState().units.tractor.manual) {
        const id = sim.selected
        if (k === 'n') {
          if (canPlant(sim.plots[id])) sim.act('plant', id)
        } else if (TASK_KEYS[k]) useEquip.getState().dispatch(TASK_KEYS[k], id)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return null
}

export function HelpOverlay() {
  const help = useUI((s) => s.help)
  const toggle = useUI((s) => s.toggleHelp)
  if (!help) return null
  return (
    <div className="modal" onClick={toggle} role="dialog" aria-label="Pintasan keyboard">
      <div className="modal__box panel help" onClick={(e) => e.stopPropagation()}>
        <h1>Pintasan keyboard</h1>
        <dl className="rows">
          {SHORTCUTS.map(([k, d]) => (
            <div key={k} className="rows__line">
              <dt>
                <kbd>{k}</kbd>
              </dt>
              <dd>{d}</dd>
            </div>
          ))}
        </dl>
        <button className="btn-primary btn-next" onClick={toggle}>
          Tutup
        </button>
      </div>
    </div>
  )
}
