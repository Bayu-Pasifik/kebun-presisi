import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { QUALITY_PRESETS } from '../config/game'
import { useGame } from '../store/useGame'

/**
 * Post-processing sesuai STYLE.md bagian 4.
 * Rendah: tanpa composer (MSAA bawaan + tone mapping renderer).
 * Sedang: MSAA x4, bloom ringan, N8AO setengah resolusi, vignette halus.
 * Tinggi: SMAA + MSAA x4, bloom, N8AO penuh, vignette.
 */
export default function Post() {
  const quality = useGame((s) => s.quality)
  const level = QUALITY_PRESETS[quality].post
  if (level === 'none') return null
  const high = level === 'high'
  return (
    <EffectComposer multisampling={QUALITY_PRESETS[quality].msaa} enableNormalPass={false}>
      <N8AO aoRadius={1.6} distanceFalloff={1} intensity={high ? 2.2 : 1.6} halfRes={!high} quality={high ? 'medium' : 'low'} />
      <Bloom intensity={0.35} luminanceThreshold={0.9} luminanceSmoothing={0.2} mipmapBlur />
      {high ? <SMAA /> : <></>}
      <Vignette eskil={false} offset={0.3} darkness={0.35} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  )
}
