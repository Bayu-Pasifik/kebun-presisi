import {
  Area, AreaChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { DAY } from '../config/game'
import { useSim } from '../store/useSim'
import { useUI } from '../store/useUI'

const WEATHER_LABEL = { cerah: 'Cerah', mendung: 'Mendung', hujan: 'Hujan', kemarau: 'Kemarau' } as const
const AXIS = { fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fill: '#16301c' }

export default function Dashboard() {
  const open = useUI((s) => s.dashboard)
  const toggle = useUI((s) => s.toggleDashboard)
  const history = useSim((s) => s.history)
  const weather = useSim((s) => s.weather)
  const forecast = useSim((s) => s.forecast)
  if (!open) return null

  // sumbu x dalam hari game
  const data = history.map((h) => ({
    ...h,
    day: +(h.t / DAY.realSecondsPerDay + 1).toFixed(2),
    moisture: +h.moisture.toFixed(1),
    nutrient: +h.nutrient.toFixed(1),
    health: +h.health.toFixed(1),
  }))

  return (
    <aside className="dash panel" aria-label="Dashboard">
      <header>
        <h2>Dashboard</h2>
        <button className="close" onClick={toggle} aria-label="Tutup dashboard">
          ×
        </button>
      </header>

      <h4>Rata-rata lahan</h4>
      <div className="dash__chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
            <CartesianGrid stroke="rgba(22,48,28,.12)" />
            <XAxis dataKey="day" tick={AXIS} type="number" domain={[1, 'dataMax']} allowDecimals={false} />
            <YAxis tick={AXIS} domain={[0, 100]} />
            <Tooltip contentStyle={{ borderRadius: 10, fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="moisture" name="Kelembapan" stroke="#2f8fbf" dot={false} strokeWidth={2} isAnimationActive={false} />
            <Line type="monotone" dataKey="nutrient" name="Nutrisi" stroke="#f28c28" dot={false} strokeWidth={2} isAnimationActive={false} />
            <Line type="monotone" dataKey="health" name="Kesehatan" stroke="#2e9e4f" dot={false} strokeWidth={2} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <h4>Curah hujan</h4>
      <div className="dash__chart dash__chart--small">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
            <CartesianGrid stroke="rgba(22,48,28,.12)" />
            <XAxis dataKey="day" tick={AXIS} type="number" domain={[1, 'dataMax']} allowDecimals={false} />
            <YAxis tick={AXIS} />
            <Tooltip contentStyle={{ borderRadius: 10, fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }} />
            <Area type="stepAfter" dataKey="rain" name="Hujan" stroke="#2f8fbf" fill="#2f8fbf55" isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <h4>Prakiraan cuaca (1 hari)</h4>
      <ul className="forecast">
        <li className="forecast__now">
          <small>Sekarang</small>
          {WEATHER_LABEL[weather]}
        </li>
        {forecast.map((f, i) => (
          <li key={i}>
            <small>+{i + 1} segmen</small>
            {WEATHER_LABEL[f]}
          </li>
        ))}
      </ul>
    </aside>
  )
}
