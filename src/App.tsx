import { Suspense, lazy, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useGLTF, useProgress } from '@react-three/drei'
import * as THREE from 'three'
import GameScene from './scene/GameScene'
import Post from './scene/Post'
import Loader from './ui/Loader'
import Intro from './ui/Intro'
import Hud from './ui/Hud'
import PlotPanel from './ui/PlotPanel'
import EquipPanel from './ui/EquipPanel'
import Toasts from './ui/Toasts'
import SeasonEnd from './ui/SeasonEnd'
import Tutorial from './ui/Tutorial'
import PlotTooltip from './ui/Tooltip'
import Hotkeys, { HelpOverlay } from './ui/Hotkeys'

// recharts berat: dimuat saat Dashboard pertama dibuka
const Dashboard = lazy(() => import('./ui/Dashboard'))
import { FpsOverlay, FpsProbe } from './ui/FpsCounter'
import { QUALITY_PRESETS } from './config/game'
import { useGame } from './store/useGame'

useGLTF.setDecoderPath('./draco/')

export default function App() {
  const quality = useGame((s) => s.quality)
  const started = useGame((s) => s.started)
  const { active } = useProgress()
  const [minTime, setMinTime] = useState(false)
  const [booted, setBooted] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setMinTime(true), 800)
    return () => clearTimeout(t)
  }, [])
  // useProgress bernilai 0 saat tidak ada aset: pakai active + waktu minimum
  useEffect(() => {
    if (!active && minTime) setBooted(true)
  }, [active, minTime])
  // Loader hanya untuk muat awal; aset non-kritis dimuat diam-diam sesudahnya
  const loading = !booted
  const preset = QUALITY_PRESETS[quality]

  return (
    <>
      <Canvas
        key={quality}
        shadows={preset.shadows ? { type: THREE.PCFShadowMap } : false}
        dpr={preset.dpr}
        camera={{ position: [40, 30, 40], fov: 45, near: 0.1, far: 800 }}
        // Dengan composer, tone mapping dilakukan efek ToneMapping dan MSAA lewat composer
        gl={{
          antialias: preset.post === 'none',
          toneMapping: preset.post === 'none' ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping,
        }}
      >
        <Suspense fallback={null}>
          <GameScene />
        </Suspense>
        <Post />
        <FpsProbe />
      </Canvas>
      <FpsOverlay />
      <Loader visible={loading} />
      {!loading && !started && <Intro />}
      {started && (
        <>
          <Hud />
          <div className="right-col">
            <PlotPanel />
            <Suspense fallback={null}>
              <Dashboard />
            </Suspense>
          </div>
          <EquipPanel />
          <Toasts />
          <SeasonEnd />
          <Tutorial />
          <PlotTooltip />
          <Hotkeys />
          <HelpOverlay />
        </>
      )}
    </>
  )
}
