import { useEffect } from 'react'
import { useEquip } from '../store/useEquip'
import { useSim } from '../store/useSim'
import { TUTORIAL_STEPS, useUI } from '../store/useUI'

const STEPS = [
  { title: 'Pilih petak', text: 'Klik sebuah petak tanah untuk memilihnya. Panel petak akan muncul di kanan.' },
  { title: 'Olah tanah', text: 'Tekan Olah (atau tombol O). Traktor akan berangkat dan mengolah petak itu.' },
  { title: 'Tanam padi', text: 'Setelah petak diolah, tekan Tanam (tombol N) untuk menabur benih.' },
  {
    title: 'Jaga air dan pupuk',
    text: 'Airi lewat pompa (I), pupuk dan semprot hama lewat drone (P dan E). Pasang sensor agar angka tanah terbaca, dan pantau Dashboard (B).',
  },
  {
    title: 'Panen dan kejar skor',
    text: 'Saat padi kuning keemasan, kirim combine dengan Panen (H) dan bongkar di gubuk. Musim berakhir dalam 12 menit: hemat air, pupuk, dan BBM untuk skor tinggi.',
  },
]

export default function Tutorial() {
  const step = useUI((s) => s.tutorialStep)
  const setStep = useUI((s) => s.setTutorialStep)
  const end = useUI((s) => s.endTutorial)
  const selected = useSim((s) => s.selected)
  const plots = useSim((s) => s.plots)
  const version = useEquip((s) => s.version)

  // Maju otomatis saat pemain melakukan langkahnya
  useEffect(() => {
    if (step === null) return
    const anyTill = plots.some((p) => p.stage !== 'kosong')
    const queued = Object.values(useEquip.getState().units.tractor.queue).length > 0 || !!useEquip.getState().units.tractor.current
    const anyPlanted = plots.some((p) => p.stage !== 'kosong' && p.stage !== 'diolah')
    if (step === 0 && selected !== null) setStep(1)
    else if (step === 1 && (anyTill || queued)) setStep(2)
    else if (step === 2 && anyPlanted) setStep(3)
  }, [step, selected, plots, version, setStep])

  if (step === null) return null
  const s = STEPS[step]
  const last = step === TUTORIAL_STEPS - 1

  return (
    <div className="tutorial panel" role="dialog" aria-label="Tutorial">
      <div className="tutorial__head">
        <strong>
          {step + 1}/{TUTORIAL_STEPS} · {s.title}
        </strong>
      </div>
      <p>{s.text}</p>
      <div className="tutorial__btns">
        <button className="tutorial__skip" onClick={end}>
          Lewati
        </button>
        <button className="btn-primary" onClick={() => (last ? end() : setStep(step + 1))}>
          {last ? 'Selesai' : 'Lanjut'}
        </button>
      </div>
    </div>
  )
}
