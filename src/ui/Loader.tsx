import { useProgress } from '@react-three/drei'

const MESSAGES = ['Menyiapkan lahan…', 'Memuat alat…', 'Menyalakan matahari…']

export default function Loader({ visible }: { visible: boolean }) {
  const { progress } = useProgress()
  const msg = MESSAGES[Math.min(MESSAGES.length - 1, Math.floor(progress / 34))]
  return (
    <div className={`loader ${visible ? '' : 'loader--hide'}`}>
      <svg viewBox="0 0 100 100" width="120" height="120" aria-hidden>
        <g stroke="#2e9e4f" strokeWidth="3" strokeLinecap="round" fill="none">
          {[20, 35, 50, 65, 80].map((x, i) => {
            const h = Math.min(1, Math.max(0, progress / 100 - i * 0.12)) * 60
            return <path key={x} d={`M${x} 90 Q${x + 4} ${90 - h / 2} ${x + 8} ${90 - h}`} />
          })}
        </g>
      </svg>
      <div className="loader__bar">
        <div style={{ width: `${progress}%` }} />
      </div>
      <p>
        {msg} {Math.round(progress)}%
      </p>
    </div>
  )
}
