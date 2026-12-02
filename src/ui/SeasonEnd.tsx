import { SENSOR_PACK, UPGRADES } from '../config/game'
import { CATEGORY_LABEL, upgradeCost, type Category, type UpgradeId } from '../sim/economy'
import { startNextSeason } from '../store/season'
import { useEquip } from '../store/useEquip'
import { useSim } from '../store/useSim'
import { rupiah } from './Hud'

const pct = (v: number) => `${Math.round(v * 100)}%`

export default function SeasonEnd() {
  const phase = useSim((s) => s.phase)
  const result = useSim((s) => s.result)
  const cash = useSim((s) => s.cash)
  const upgrades = useSim((s) => s.upgrades)
  const buyUpgrade = useSim((s) => s.buyUpgrade)
  const sensors = useEquip((s) => s.sensors)
  const buyPack = useEquip((s) => s.buySensorPack)
  if (phase !== 'ended' || !result) return null

  const spendRows = (Object.keys(result.spend) as Category[]).filter((k) => result.spend[k] > 0)
  const sc = result.score

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Akhir musim">
      <div className="modal__box panel">
        <h1>Musim {result.season} selesai</h1>
        {result.newRecord && <p className="badge">Rekor baru!</p>}
        <div className="modal__cols">
          <section>
            <h3>Keuangan</h3>
            <dl className="rows mono">
              <dt>Hasil panen</dt>
              <dd>{result.kg.toLocaleString('id-ID')} kg</dd>
              <dt>Pendapatan</dt>
              <dd>{rupiah(result.income)}</dd>
              {spendRows.map((k) => (
                <div key={k} className="rows__line">
                  <dt>− {CATEGORY_LABEL[k]}</dt>
                  <dd>{rupiah(result.spend[k])}</dd>
                </div>
              ))}
              <dt>
                <strong>Laba bersih</strong>
              </dt>
              <dd className={result.net >= 0 ? 'pos' : 'neg'}>{rupiah(result.net)}</dd>
              <dt>Kas</dt>
              <dd>{rupiah(cash)}</dd>
            </dl>
            {result.lostPlots > 0 && (
              <p className="note">{result.lostPlots} petak belum dipanen dan hasilnya hilang.</p>
            )}
          </section>
          <section>
            <h3>Skor</h3>
            <dl className="rows mono">
              <dt>Hasil panen</dt>
              <dd>{sc.harvest}</dd>
              <dt>Efisiensi air ({pct(sc.waterEff)})</dt>
              <dd>{sc.water}</dd>
              <dt>Efisiensi pupuk ({pct(sc.fertEff)})</dt>
              <dd>{sc.fertilizer}</dd>
              <dt>Sisa modal</dt>
              <dd>{sc.cash}</dd>
              <dt>
                <strong>Total</strong>
              </dt>
              <dd>
                <strong>{sc.total}</strong>
              </dd>
              <dt>Skor tertinggi</dt>
              <dd>{result.highScore}</dd>
            </dl>
          </section>
        </div>

        <h3>Toko upgrade</h3>
        <div className="shop">
          {(Object.keys(UPGRADES) as UpgradeId[]).map((id) => {
            const u = UPGRADES[id]
            const lvl = upgrades[id]
            const maxed = lvl >= u.max
            const cost = upgradeCost(id, lvl)
            return (
              <div key={id} className="shop__item">
                <strong>{u.label}</strong>
                <small>{u.desc}</small>
                <span className="mono">
                  Level {lvl}/{u.max}
                </span>
                <button className="btn-primary" disabled={maxed || cost > cash} onClick={() => buyUpgrade(id)}>
                  {maxed ? 'Maks' : rupiah(cost)}
                </button>
              </div>
            )
          })}
          <div className="shop__item">
            <strong>Paket sensor</strong>
            <small>Pasang {SENSOR_PACK.count} sensor di petak yang belum punya</small>
            <span className="mono">Terpasang {sensors.length}/25</span>
            <button
              className="btn-primary"
              disabled={sensors.length >= 25 || cash < SENSOR_PACK.cost}
              onClick={() => buyPack()}
            >
              {sensors.length >= 25 ? 'Penuh' : rupiah(SENSOR_PACK.cost)}
            </button>
          </div>
        </div>

        <button className="btn-primary btn-next" onClick={startNextSeason}>
          Musim berikutnya
        </button>
      </div>
    </div>
  )
}
