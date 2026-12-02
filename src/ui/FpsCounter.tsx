import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { GAME, type QualityLevel } from '../config/game'
import { useGame } from '../store/useGame'
import { useToast } from '../store/useToast'

const FPS_ID = 'fps-overlay'
const NEXT_LOWER: Record<QualityLevel, QualityLevel | null> = { high: 'medium', medium: 'low', low: null }
const LABEL: Record<QualityLevel, string> = { low: 'Rendah', medium: 'Sedang', high: 'Tinggi' }
const GRACE_SECONDS = 4 // abaikan awal: kompilasi shader dan pemuatan aset

/**
 * Di dalam Canvas: mengukur FPS, menulis ke overlay debug, dan menurunkan kualitas
 * otomatis jika FPS di bawah ambang selama beberapa detik (adaptive quality).
 */
export function FpsProbe() {
  const acc = useRef({ t: 0, n: 0 })
  const age = useRef(0)
  const lowFor = useRef(0)
  const three = useThree()
  // Hanya dev: akses kamera/scene dari konsol untuk uji visual
  if (import.meta.env.DEV) (window as unknown as { __three: typeof three }).__three = three

  useFrame(({ gl }, dt) => {
    // Composer merender banyak pass per frame: kumpulkan manual, reset tiap frame
    gl.info.autoReset = false
    age.current += dt
    acc.current.t += dt
    acc.current.n++
    const { render } = gl.info
    const calls = render.calls
    const tris = render.triangles
    gl.info.reset()
    if (acc.current.t < 0.5) return

    const fps = acc.current.n / acc.current.t
    const span = acc.current.t
    acc.current = { t: 0, n: 0 }

    const el = document.getElementById(FPS_ID)
    if (el) el.textContent = `${Math.round(fps)} FPS · ${calls} calls · ${Math.round(tris / 1000)}k tri`

    // Adaptive quality: hanya turun, hanya saat tab terlihat dan permainan berjalan
    const game = useGame.getState()
    if (!game.started || document.visibilityState !== 'visible' || age.current < GRACE_SECONDS) {
      lowFor.current = 0
      return
    }
    lowFor.current = fps < GAME.quality.lowFpsThreshold ? lowFor.current + span : 0
    const lower = NEXT_LOWER[game.quality]
    if (lowFor.current >= GAME.quality.lowFpsSeconds && lower) {
      lowFor.current = 0
      game.setQuality(lower) // Canvas dimuat ulang dengan preset baru
      useToast.getState().push(`FPS rendah: kualitas grafis diturunkan ke ${LABEL[lower]}`, 'warn')
    }
  })
  return null
}

/** Di luar Canvas: tampil jika debug aktif (?debug atau tombol F3). */
export function FpsOverlay() {
  const debug = useGame((s) => s.debug)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F3') {
        e.preventDefault()
        useGame.getState().toggleDebug()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return debug ? <div id={FPS_ID} className="fps" /> : null
}
