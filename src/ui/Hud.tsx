import { useState } from 'react'
import { CATEGORY_LABEL, totalSpend, type Category } from '../sim/economy'
import { DAY, GAME } from '../config/game'
import { useGame } from '../store/useGame'
import { useSim } from '../store/useSim'
import { useUI } from '../store/useUI'

export const rupiah = (n: number) =>
  'Rp ' + Math.round(n).toLocaleString('id-ID')

const WEATHER_LABEL = {
  cerah: 'Cerah',
  mendung: 'Mendung',
  hujan: 'Hujan',
  kemarau: 'Kemarau',
} as const

export default function Hud() {
  const { cash, tick, weather, forecast, speed, paused, setSpeed, togglePause, price, ledger, season } = useSim()
  const [open, setOpen] = useState(false)
  const { dashboard, toggleDashboard, toggleHelp, muted, toggleMute } = useUI()
  const hour = useGame((s) => s.hour)
  const days = Math.round(GAME.season.realSeconds / DAY.realSecondsPerDay)
  const day = Math.min(days, Math.floor(tick / DAY.realSecondsPerDay) + 1)

  const hh = String(Math.floor(hour)).padStart(2, '0')
  const mm = String(Math.floor((hour % 1) * 60)).padStart(2, '0')

  return (
    <div className="hud panel">
      <button className="hud__item hud__cash" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="hud__label">Kas</span>
        <span className="mono">{rupiah(cash)}</span>
      </button>
      <div className="hud__item">
        <span className="hud__label">Harga/kg · Musim {season}</span>
        <span className="mono">{rupiah(price)}</span>
      </div>
      {open && (
        <div className="ledger panel">
          <strong>Ringkasan musim</strong>
          <dl className="rows mono">
            <dt>Pendapatan</dt>
            <dd>{rupiah(ledger.income)}</dd>
            {(Object.keys(ledger.spend) as Category[])
              .filter((k) => ledger.spend[k] > 0)
              .map((k) => (
                <div key={k} className="rows__line">
                  <dt>− {CATEGORY_LABEL[k]}</dt>
                  <dd>{rupiah(ledger.spend[k])}</dd>
                </div>
              ))}
            <dt>Laba</dt>
            <dd>{rupiah(ledger.income - totalSpend(ledger))}</dd>
          </dl>
        </div>
      )}
      <div className="hud__item">
        <span className="hud__label">Musim</span>
        <span className="mono">
          Hari {day}/{days} · {hh}:{mm}
        </span>
      </div>
      <div className="hud__item">
        <span className="hud__label">Cuaca</span>
        <span>{WEATHER_LABEL[weather]}</span>
      </div>
      <div className="hud__item">
        <span className="hud__label">Prakiraan</span>
        <span>{forecast.map((f) => WEATHER_LABEL[f]).join(' → ')}</span>
      </div>
      <div className="hud__speed" role="group" aria-label="Menu">
        <button className={dashboard ? 'active' : ''} onClick={toggleDashboard} title="Dashboard (B)">
          Grafik
        </button>
        <button className={muted ? '' : 'active'} onClick={toggleMute} title="Suara (M)" aria-pressed={!muted}>
          {muted ? 'Bisu' : 'Suara'}
        </button>
        <button onClick={toggleHelp} title="Pintasan keyboard (?)" aria-label="Bantuan">
          ?
        </button>
      </div>
      <div className="hud__speed" role="group" aria-label="Kecepatan waktu">
        <button onClick={togglePause} aria-pressed={paused} title="Jeda (Spasi)">
          {paused ? '▶' : '⏸'}
        </button>
        {([1, 2, 4] as const).map((s) => (
          <button
            key={s}
            className={speed === s ? 'active' : ''}
            onClick={() => setSpeed(s)}
            title={`Kecepatan ${s}×`}
          >
            {s}×
          </button>
        ))}
      </div>
    </div>
  )
}
