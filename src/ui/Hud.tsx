import { useEffect } from 'react'
import { DAY, GAME } from '../config/game'
import { useGame } from '../store/useGame'
import { useSim } from '../store/useSim'

export const rupiah = (n: number) =>
  'Rp ' + Math.round(n).toLocaleString('id-ID')

const WEATHER_LABEL = {
  cerah: 'Cerah',
  mendung: 'Mendung',
  hujan: 'Hujan',
  kemarau: 'Kemarau',
} as const

export default function Hud() {
  const { cash, tick, weather, forecast, speed, paused, setSpeed, togglePause } = useSim()
  const hour = useGame((s) => s.hour)
  const days = Math.round(GAME.season.realSeconds / DAY.realSecondsPerDay)
  const day = Math.min(days, Math.floor(tick / DAY.realSecondsPerDay) + 1)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useSim.getState()
      if (e.code === 'Space') {
        e.preventDefault()
        s.togglePause()
      } else if (e.key === '1') s.setSpeed(1)
      else if (e.key === '2') s.setSpeed(2)
      else if (e.key === '3') s.setSpeed(4)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const hh = String(Math.floor(hour)).padStart(2, '0')
  const mm = String(Math.floor((hour % 1) * 60)).padStart(2, '0')

  return (
    <div className="hud panel">
      <div className="hud__item">
        <span className="hud__label">Kas</span>
        <span className="mono">{rupiah(cash)}</span>
      </div>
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
