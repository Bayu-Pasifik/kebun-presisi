import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGame } from '../store/useGame'

const FPS_ID = 'fps-overlay'

/** Di dalam Canvas: mengukur FPS dan menulis ke overlay DOM. */
export function FpsProbe() {
  const acc = useRef({ t: 0, n: 0 })
  const three = useThree()
  // Hanya dev: akses kamera/scene dari konsol untuk uji visual
  if (import.meta.env.DEV) (window as unknown as { __three: typeof three }).__three = three
  useFrame(({ gl }, dt) => {
    acc.current.t += dt
    acc.current.n++
    if (acc.current.t < 0.5) return
    const el = document.getElementById(FPS_ID)
    if (el) {
      const fps = Math.round(acc.current.n / acc.current.t)
      const { render } = gl.info
      el.textContent = `${fps} FPS · ${render.calls} calls · ${Math.round(render.triangles / 1000)}k tri`
    }
    acc.current = { t: 0, n: 0 }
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
