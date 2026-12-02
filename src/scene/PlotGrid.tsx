import { useRef, useState } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { GAME, SIM } from '../config/game'
import { plotCenter, useSim } from '../store/useSim'
import { useUI } from '../store/useUI'
import { rippleNormal } from './Water'

const WET = new THREE.Color('#4a3426')
const DRY = new THREE.Color('#8b6b4a')
const SIZE = GAME.grid.size
const BUND = SIM.plotPitch - GAME.grid.plotSize

function PlotTile({ id }: { id: number }) {
  const soil = useRef<THREE.MeshStandardMaterial>(null!)
  const water = useRef<THREE.MeshPhysicalMaterial>(null!)
  const last = useRef<unknown>(null)
  const [hover, setHover] = useState(false)
  const selected = useSim((s) => s.selected === id)
  const [x, z] = plotCenter(id, SIM.plotPitch)

  useFrame(() => {
    const plots = useSim.getState().plots
    if (last.current === plots) return
    last.current = plots
    const m = plots[id].moisture
    soil.current.color.copy(DRY).lerp(WET, m / 100)
    // Genangan air saat sangat lembap
    const o = THREE.MathUtils.clamp((m - 60) / 40, 0, 1)
    water.current.opacity = o * 0.65
    water.current.visible = o > 0.02
  })

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 4) return // drag orbit, bukan klik
    e.stopPropagation()
    useSim.getState().select(id)
  }

  return (
    <group position={[x, 0, z]}>
      <mesh
        rotation-x={-Math.PI / 2}
        position-y={0.02}
        receiveShadow
        onClick={onClick}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHover(true)
          useUI.getState().setHover(id)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHover(false)
          if (useUI.getState().hover === id) useUI.getState().setHover(null)
          document.body.style.cursor = ''
        }}
      >
        <planeGeometry args={[GAME.grid.plotSize, GAME.grid.plotSize]} />
        <meshStandardMaterial ref={soil} color="#8b6b4a" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.16} visible={false}>
        <planeGeometry args={[GAME.grid.plotSize, GAME.grid.plotSize]} />
        <meshPhysicalMaterial
          ref={water}
          color="#4fa3b8"
          transparent
          opacity={0}
          roughness={0.05}
          metalness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.05}
          normalMap={rippleNormal}
          normalScale={new THREE.Vector2(0.35, 0.35)}
          envMapIntensity={1.6}
          depthWrite={false}
        />
      </mesh>
      {(selected || hover) && (
        <mesh rotation-x={-Math.PI / 2} position-y={0.22} raycast={() => null}>
          <planeGeometry args={[GAME.grid.plotSize, GAME.grid.plotSize]} />
          <meshBasicMaterial
            color={selected ? '#ffe36e' : '#ffffff'}
            transparent
            opacity={selected ? 0.35 : 0.18}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  )
}

// Pematang: garis kisi di antara petak
function Bunds() {
  const span = SIZE * SIM.plotPitch
  const bars: { pos: [number, number, number]; scale: [number, number, number] }[] = []
  for (let i = 0; i <= SIZE; i++) {
    const o = (i - SIZE / 2) * SIM.plotPitch
    bars.push({ pos: [o, 0.2, 0], scale: [BUND, 0.4, span] })
    bars.push({ pos: [0, 0.2, o], scale: [span, 0.4, BUND] })
  }
  return (
    <>
      {bars.map((b, i) => (
        <mesh key={i} position={b.pos} scale={b.scale} castShadow receiveShadow>
          <boxGeometry />
          <meshStandardMaterial color="#7a5a3a" roughness={1} />
        </mesh>
      ))}
    </>
  )
}

export default function PlotGrid() {
  return (
    <>
      <Bunds />
      {Array.from({ length: SIZE * SIZE }, (_, i) => (
        <PlotTile key={i} id={i} />
      ))}
      {/* klik area kosong membatalkan pilihan */}
      <mesh
        rotation-x={-Math.PI / 2}
        position-y={-0.01}
        visible={false}
        onClick={(e) => e.delta <= 4 && useSim.getState().select(null)}
      >
        <planeGeometry args={[400, 400]} />
      </mesh>
    </>
  )
}

