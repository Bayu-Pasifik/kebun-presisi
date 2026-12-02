import { EQUIP } from '../config/game'
import { UNIT_NAME, capacityOf, type Phase, type UnitKind } from '../sim/equipment'
import { useEquip } from '../store/useEquip'
import { useSim } from '../store/useSim'

const PHASE_LABEL: Record<Phase, string> = {
  idle: 'Siaga',
  moving: 'Menuju petak',
  working: 'Bekerja',
  returning: 'Kembali ke depot',
  servicing: 'Mengisi ulang',
}

const KINDS: UnitKind[] = ['tractor', 'combine', 'drone', 'pump']
const RES_LABEL: Record<UnitKind, string> = {
  tractor: 'BBM',
  combine: 'BBM',
  drone: 'Baterai',
  pump: 'BBM',
}

export default function EquipPanel() {
  useEquip((s) => s.version) // segarkan ~4x/detik
  const { units, follow, setFollow, setManual } = useEquip.getState()

  return (
    <div className="equip panel" aria-label="Alat">
      {KINDS.map((k) => {
        const u = units[k]
        const color = u.resource < 25 ? 'var(--danger)' : u.resource < 50 ? 'var(--warn)' : 'var(--accent)'
        const phase = u.broken ? 'RUSAK' : u.manual ? 'Manual (WASD)' : PHASE_LABEL[u.phase]
        const cap = EQUIP.units[k].capacityKg > 0 ? capacityOf(k) : 0
        return (
          <div key={k} className="equip__card">
            <div className="equip__top">
              <strong>{UNIT_NAME[k]}</strong>
              <span className="equip__phase">{phase}</span>
            </div>
            <div className="bar__track">
              <div style={{ width: `${u.resource}%`, background: color }} />
            </div>
            <div className="equip__meta mono">
              <span>
                {RES_LABEL[k]} {u.resource.toFixed(0)}%
              </span>
              <span>antrean {u.queue.length}</span>
              {cap > 0 && (
                <span>
                  bak {u.cargo}/{cap}
                </span>
              )}
            </div>
            <div className="equip__btns">
              {k !== 'pump' && (
                <button
                  className={follow === k ? 'active' : ''}
                  onClick={() => setFollow(follow === k ? null : k)}
                >
                  Ikuti
                </button>
              )}
              {u.broken && (
                <button className="active" onClick={() => useSim.getState().repairPump()}>
                  Perbaiki
                </button>
              )}
              {k === 'tractor' && (
                <button className={u.manual ? 'active' : ''} onClick={() => setManual(!u.manual)} title="Tombol T">
                  Manual
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
