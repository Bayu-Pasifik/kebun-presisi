import { useGame } from '../store/useGame'
import type { QualityLevel } from '../config/game'
import { loadHighScore } from '../store/season'
import { tutorialDone, useUI } from '../store/useUI'
import { startAudio } from '../audio/audio'

const LABEL: Record<QualityLevel, string> = { low: 'Rendah', medium: 'Sedang', high: 'Tinggi' }

export default function Intro() {
  const { quality, setQuality, start } = useGame()
  return (
    <div className="intro">
      <h1>Sawah Presisi</h1>
      <p>Kelola lahan padi dengan sensor, drone, dan traktor.</p>
      {loadHighScore() > 0 && <p className="mono">Skor tertinggi: {loadHighScore()}</p>}
      <div className="intro__quality" role="radiogroup" aria-label="Kualitas grafis">
        {(Object.keys(LABEL) as QualityLevel[]).map((q) => (
          <button
            key={q}
            role="radio"
            aria-checked={quality === q}
            className={quality === q ? 'active' : ''}
            onClick={() => setQuality(q)}
          >
            {LABEL[q]}
          </button>
        ))}
      </div>
      <button
        className="btn-primary"
        onClick={() => {
          start()
          startAudio()
          if (!tutorialDone()) useUI.getState().startTutorial()
        }}
      >
        Mulai
      </button>
    </div>
  )
}
