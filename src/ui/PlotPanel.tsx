import { EQUIP } from '../config/game'
import { actionCost, plotName, useSim } from '../store/useSim'
import { useEquip } from '../store/useEquip'
import { canHarvest, canPlant, canTill } from '../sim/plot'
import { TASK_FOR, UNIT_NAME, type TaskType } from '../sim/equipment'
import { STAGE_LABEL } from '../sim/types'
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
  useEquip((s) => s.version) // status antrean ikut segar
  const selected = useSim((s) => s.selected)
  const plot = useSim((s) => (s.selected === null ? null : s.plots[s.selected]))
  const cash = useSim((s) => s.cash)
  const act = useSim((s) => s.act)
  const select = useSim((s) => s.select)
  const { dispatch, isQueued, sensors, buySensor } = useEquip.getState()
  if (selected === null || !plot) return null

  const hasSensor = sensors.includes(selected)
  const KEY: Record<TaskType, string> = { till: 'O', irrigate: 'I', fertilize: 'P', spray: 'E', harvest: 'H' }
  const task = (type: TaskType, label: string, enabled: boolean) => {
    const queued = isQueued(type, selected)
    return (
      <button
        key={type}
        className="btn-primary"
        disabled={!enabled || queued}
        onClick={() => dispatch(type, selected)}
        title={`${UNIT_NAME[TASK_FOR[type]]} (${KEY[type]})`}
      >
        {queued ? 'Antre…' : label} <kbd>{KEY[type]}</kbd>
        <small>{UNIT_NAME[TASK_FOR[type]]}</small>
      </button>
    )
  }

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

      {hasSensor ? (
        <>
          <Bar label="Kelembapan" value={plot.moisture} />
          <Bar label="Nutrisi" value={plot.nutrient} />
          <Bar label="Kesehatan" value={plot.health} />
          <Bar label="Hama" value={plot.pest} invert />
          <div className="bar__head">
            <span>pH</span>
            <span className="mono">{plot.ph.toFixed(1)}</span>
          </div>
        </>
      ) : (
        <div className="nosensor">
          <p>Petak ini belum punya sensor, data tanah tidak terbaca.</p>
          <button
            className="btn-primary"
            disabled={cash < EQUIP.sensorCost}
            onClick={() => buySensor(selected)}
          >
            Pasang sensor <small className="mono">{rupiah(EQUIP.sensorCost)}</small>
          </button>
        </div>
      )}

      <div className="actions">
        {task('till', 'Olah', canTill(plot))}
        <button
          className="btn-primary"
          disabled={!canPlant(plot) || actionCost('plant') > cash}
          onClick={() => act('plant', selected)}
        >
          Tanam <kbd>N</kbd>
          <small className="mono">{rupiah(actionCost('plant'))}</small>
        </button>
        {task('irrigate', 'Airi', true)}
        {task('fertilize', 'Pupuk', true)}
        {task('spray', 'Semprot', true)}
        {task('harvest', 'Panen', canHarvest(plot))}
      </div>
    </aside>
  )
}
