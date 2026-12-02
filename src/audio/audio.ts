// Suara latar prosedural (WebAudio, tanpa file): angin, hujan, mesin, kicau burung.
let ctx: AudioContext | null = null
let master: GainNode
let wind: GainNode
let rain: GainNode
let engine: GainNode
let engineOsc: OscillatorNode
let muted = false
let lastChirp = 0

function noiseBuffer(c: AudioContext) {
  const buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return buf
}

/** Panggil dari gestur pengguna (klik Mulai) agar browser mengizinkan audio. */
export function startAudio() {
  if (ctx) {
    void ctx.resume()
    return
  }
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AC) return
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = muted ? 0 : 0.8
  master.connect(ctx.destination)

  const noise = noiseBuffer(ctx)
  const mkNoise = (type: BiquadFilterType, freq: number, q: number) => {
    const src = ctx!.createBufferSource()
    src.buffer = noise
    src.loop = true
    const f = ctx!.createBiquadFilter()
    f.type = type
    f.frequency.value = freq
    f.Q.value = q
    const g = ctx!.createGain()
    g.gain.value = 0
    src.connect(f).connect(g).connect(master)
    src.start()
    return g
  }
  wind = mkNoise('lowpass', 500, 0.7)
  rain = mkNoise('bandpass', 2800, 0.5)

  engineOsc = ctx.createOscillator()
  engineOsc.type = 'sawtooth'
  engineOsc.frequency.value = 52
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 240
  engine = ctx.createGain()
  engine.gain.value = 0
  engineOsc.connect(lp).connect(engine).connect(master)
  engineOsc.start()
}

export function setMuted(m: boolean) {
  muted = m
  if (ctx) master.gain.setTargetAtTime(m ? 0 : 0.8, ctx.currentTime, 0.05)
}

export interface AudioState {
  rain: number // 0..1
  wind: number // 0..1
  engine: number // 0..1
  night: number // 0..1
}

export function updateAudio(s: AudioState) {
  if (!ctx || muted) return
  const t = ctx.currentTime
  wind.gain.setTargetAtTime(0.02 + s.wind * 0.05, t, 0.5)
  rain.gain.setTargetAtTime(s.rain * 0.09, t, 0.6)
  engine.gain.setTargetAtTime(s.engine * 0.05, t, 0.25)
  engineOsc.frequency.setTargetAtTime(48 + s.engine * 14, t, 0.4)
  // kicau burung sesekali di siang hari tanpa hujan
  if (s.night < 0.5 && s.rain < 0.2 && t - lastChirp > 2.5 && Math.random() < 0.08) {
    lastChirp = t
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    const f = 2400 + Math.random() * 1400
    o.type = 'sine'
    o.frequency.setValueAtTime(f, t)
    o.frequency.exponentialRampToValueAtTime(f * 1.35, t + 0.1)
    o.frequency.exponentialRampToValueAtTime(f * 0.9, t + 0.22)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.025, t + 0.03)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25)
    o.connect(g).connect(master)
    o.start(t)
    o.stop(t + 0.3)
  }
}
