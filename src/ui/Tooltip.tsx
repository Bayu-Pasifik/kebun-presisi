import { useEffect, useRef } from 'react'
import { plotName, useSim } from '../store/useSim'
import { useEquip } from '../store/useEquip'
import { useUI } from '../store/useUI'
import { STAGE_LABEL } from '../sim/types'

/** Tooltip melayang saat kursor di atas petak: tahap + 3 angka utama (jika ada sensor). */
export default function PlotTooltip() {
  const hover = useUI((s) => s.hover)
  const plot = useSim((s) => (hover === null ? null : s.plots[hover]))
  const hasSensor = useEquip((s) => (hover === null ? false : s.sensors.includes(hover)))
  const el = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (el.current) el.current.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 14}px)`
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  if (hover === null || !plot) return null
  return (
    <div ref={el} className="tip panel" role="tooltip">
      <strong>
        {plotName(hover)} · {STAGE_LABEL[plot.stage]}
      </strong>
      {hasSensor ? (
        <div className="tip__rows mono">
          <span>Air {plot.moisture.toFixed(0)}</span>
          <span>Nutrisi {plot.nutrient.toFixed(0)}</span>
          <span>Sehat {plot.health.toFixed(0)}</span>
        </div>
      ) : (
        <small>Tanpa sensor</small>
      )}
    </div>
  )
}
