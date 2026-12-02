import { actionCost, plotName, useSim } from '../store/useSim'
import { canHarvest, canPlant, canTill } from '../sim/plot'
import { STAGE_LABEL, type ActionKind } from '../sim/types'
import { rupiah } from './Hud'

function Bar({ label, value, invert = false }: { label: string; value: number; invert?: boolean }) {
  const v = invert ? 100 - value : value
  const color = v < 25 ? 'var(--danger)' : v < 50 ? 'var(--warn)' : 'var(--accent)'
  return (
    <div className="bar">
      <div className="bar__head">
        <span>{label}</span>
        <span className="mono">{value.toFixed(0)}</span>
      </div>
      <div className="bar__track">
        <div style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  )
}

export default function PlotPanel() {
  const selected = useSim((s) => s.selected)
  const plot = useSim((s) => (s.selected === null ? null : s.plots[s.selected]))
  const cash = useSim((s) => s.cash)
  const act = useSim((s) => s.act)
  const select = useSim((s) => s.select)
  if (selected === null || !plot) return null

  const actions: { kind: ActionKind; label: string; enabled: boolean }[] = [
    { kind: 'till', label: 'Olah', enabled: canTill(plot) },
    { kind: 'plant', label: 'Tanam', enabled: canPlant(plot) },
    { kind: 'irrigate', label: 'Airi', enabled: true },
    { kind: 'fertilize', label: 'Pupuk', enabled: true },
    { kind: 'harvest', label: 'Panen', enabled: canHarvest(plot) },
  ]

  return (
    <aside className="plot-panel panel" aria-label={`Petak ${plotName(selected)}`}>
      <header>
        <h2>Petak {plotName(selected)}</h2>
        <button className="close" onClick={() => select(null)} aria-label="Tutup">
          ×
        </button>
      </header>
      <p className="stage">
        <strong>{STAGE_LABEL[plot.stage]}</strong>
        {plot.stage !== 'kosong' && plot.stage !== 'diolah' && (
          <span className="mono"> · {plot.progress.toFixed(0)}%</span>
        )}
      </p>
      <Bar label="Kelembapan" value={plot.moisture} />
      <Bar label="Nutrisi" value={plot.nutrient} />
      <Bar label="Kesehatan" value={plot.health} />
      <Bar label="Hama" value={plot.pest} invert />
      <div className="bar__head">
        <span>pH</span>
        <span className="mono">{plot.ph.toFixed(1)}</span>
      </div>
      <div className="actions">
        {actions.map((a) => {
          const cost = actionCost(a.kind)
          const ok = a.enabled && cost <= cash
          return (
            <button
              key={a.kind}
              className="btn-primary"
              disabled={!ok}
              onClick={() => act(a.kind, selected)}
              title={cost ? rupiah(cost) : 'Gratis'}
            >
              {a.label}
              {cost > 0 && <small className="mono">{rupiah(cost)}</small>}
            </button>
          )
        })}
      </div>
    </aside>
  )
}
