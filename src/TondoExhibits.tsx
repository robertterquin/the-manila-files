import { useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Link2, Sparkles } from 'lucide-react'
import { sound } from './audio'

export function WaybillAuditEvidence() {
  const [picked, setPicked] = useState<string[]>([])
  const togglePick = (id: string) => {
    sound('paper', true, 0.55)
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))
  }
  const linked =
    (picked.includes('genuine') && picked.includes('forged')) ||
    (picked.includes('alert') && (picked.includes('genuine') || picked.includes('forged')))

  return (
    <section className="paper-layout" aria-label="Pier 14 waybill W-714 comparison">
      <figure className="paper-exhibit">
        <figcaption>Genuine North Harbor gate pass</figcaption>
        <div className="case-paper">
          <header>
            <strong>Manila Port Authority</strong>
            <button
              type="button"
              className={
                'exhibit-field' +
                (picked.includes('genuine') ? ' selected' : '') +
                (linked && picked.includes('genuine') ? ' linked' : '')
              }
              aria-pressed={picked.includes('genuine')}
              onClick={() => togglePick('genuine')}
            >
              PPA Seal #14 · Verified gate stamp
            </button>
          </header>
          <dl>
            <div>
              <dt>Cargo class</dt>
              <dd>Commercial foodstuffs</dd>
            </div>
            <div>
              <dt>Weighbridge</dt>
              <dd>Logged &amp; weighed</dd>
            </div>
            <div>
              <dt>Clearance</dt>
              <dd>Customs counter signed</dd>
            </div>
          </dl>
        </div>
      </figure>
      <figure className="paper-exhibit">
        <figcaption>Flatbed NCB-814 waybill W-714 (Pier 14 gatehouse)</figcaption>
        <div className="case-paper">
          <header>
            <strong>Del Rosario Freight Rush Pass</strong>
            <button
              type="button"
              className={
                'exhibit-field' +
                (picked.includes('forged') ? ' selected' : '') +
                (linked && picked.includes('forged') ? ' linked' : '')
              }
              aria-pressed={picked.includes('forged')}
              onClick={() => togglePick('forged')}
            >
              Intramuros Die #09 · Bypass sticker
            </button>
          </header>
          <dl>
            <div>
              <dt>Entry time</dt>
              <dd>1:52 AM · Plate NCB-814</dd>
            </div>
            <div>
              <dt>Container</dt>
              <dd>CH-414 (Surplus jeepney chassis)</dd>
            </div>
            <div>
              <dt>Network ref</dt>
              <dd>J-184 / B-409 / F-412</dd>
            </div>
          </dl>
        </div>
      </figure>
      <figure className="paper-exhibit">
        <figcaption>Intramuros bulletin · Seized die notice</figcaption>
        <div className="case-paper">
          <header>
            <strong>Precinct Inter-District Alert</strong>
            <span>Season 01 Cross-Link</span>
          </header>
          <dl>
            <div>
              <dt>Flagged stamp</dt>
              <dd>
                <button
                  type="button"
                  className={
                    'exhibit-field' +
                    (picked.includes('alert') ? ' selected' : '') +
                    (linked && picked.includes('alert') ? ' linked' : '')
                  }
                  aria-pressed={picked.includes('alert')}
                  onClick={() => togglePick('alert')}
                >
                  Die #09 is unauthorized (Navarro ring)
                </button>
              </dd>
            </div>
            <div>
              <dt>Gate watchman</dt>
              <dd>Mang Cardo Magtanggol</dd>
            </div>
            <div>
              <dt>Destination</dt>
              <dd>Customs Bay 7 → Berth 4</dd>
            </div>
          </dl>
        </div>
      </figure>
      <div className={'link-banner' + (linked ? ' is-linked' : '')} aria-live="polite">
        <Link2 size={15} />
        <span>
          {linked
            ? 'Counterfeit gate clearance linked · Waybill W-714 reused Intramuros Die #09 to sneak chassis container CH-414 past Mang Cardo.'
            : 'Tap both gate stamps or the Precinct Inter-District Alert to link the counterfeit Die #09 bypass sticker.'}
        </span>
      </div>
    </section>
  )
}

export function TornSealEvidence({ tapControls = false }: { tapControls?: boolean }) {
  const [shift, setShift] = useState(2)
  const drag = useRef<{ x: number; start: number } | null>(null)
  const aligned = shift === 0
  const clamp = (n: number) => Math.max(-3, Math.min(3, n))
  const moveShift = (nextRaw: number) => {
    const next = clamp(nextRaw)
    if (next === shift) return
    sound(next === 0 ? 'star' : 'paper', true, 0.5)
    setShift(next)
  }

  return (
    <section className="paper-layout" aria-label="Torn customs seal tag C-414 alignment">
      <figure className="paper-exhibit">
        <figcaption>
          Torn customs seal tag C-414 (Customs Bay 7){' '}
          {aligned ? '· Tear aligned' : '· Misaligned along tear'}
        </figcaption>
        <div className={'receipt-slip creased-slip' + (aligned ? ' is-aligned' : '')}>
          <header>
            <strong>Pier 14 Customs Bay 7</strong>
            <span>Red container seal tag · C-414</span>
            <span>1 February 2025</span>
          </header>
          <div className="crease-line" aria-hidden="true" />
          <div
            className="crease-lower"
            style={{ transform: `translateX(${shift * 12}px)` }}
            onPointerDown={(e) => {
              if (tapControls || !e.isPrimary) return
              drag.current = { x: e.clientX, start: shift }
              e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onPointerMove={(e) => {
              const d = drag.current
              if (!d || !e.isPrimary) return
              moveShift(d.start + Math.round((e.clientX - d.x) / 14))
            }}
            onPointerUp={() => {
              drag.current = null
            }}
            onPointerCancel={() => {
              drag.current = null
            }}
          >
            <div className="slip-serial">
              <span>Brokerage release</span>
              <b>C.D.R. · RFID P-01</b>
            </div>
            <dl>
              <div>
                <dt>Container</dt>
                <dd>CH-414 · MV Lakambini</dd>
              </div>
              <div>
                <dt>Berth gate</dt>
                <dd>Override RFID P-01</dd>
              </div>
            </dl>
            <small>Pier 14 Berth 4 · Catwalk Override</small>
          </div>
          <div className="crease-tools" role="group" aria-label="Align torn seal tag">
            <button
              type="button"
              className="crease-btn"
              aria-label="Shift lower tag left"
              disabled={shift <= -3}
              onClick={() => moveShift(shift - 1)}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              className="crease-status"
              onClick={() => moveShift(0)}
              aria-label={aligned ? 'Seal tag aligned' : 'Align torn tag'}
            >
              {aligned ? (
                <>
                  <Check size={14} /> Aligned
                </>
              ) : (
                <>
                  <Sparkles size={14} /> Align tear
                </>
              )}
            </button>
            <button
              type="button"
              className="crease-btn"
              aria-label="Shift lower tag right"
              disabled={shift >= 3}
              onClick={() => moveShift(shift + 1)}
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </figure>
      <figure className="paper-exhibit">
        <figcaption>Berth 4 RFID access roster</figcaption>
        <div className="case-paper">
          <header>
            <strong>Pier 14 catwalk keycards</strong>
            <span>Issued executive badges</span>
          </header>
          <dl>
            <div>
              <dt>P-01 (Override)</dt>
              <dd>Atty. Clarissa Del Rosario</dd>
            </div>
            <div>
              <dt>P-02</dt>
              <dd>Capt. Danilo Magsaysay</dd>
            </div>
            <div>
              <dt>P-03 (Control desk)</dt>
              <dd>Gerry Ocampo (logged in console)</dd>
            </div>
          </dl>
        </div>
      </figure>
    </section>
  )
}

export function DualManifestEvidence() {
  const [picked, setPicked] = useState<string[]>([])
  const togglePick = (id: string) => {
    sound('paper', true, 0.55)
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))
  }
  const linked =
    picked.includes('original') && (picked.includes('forged') || picked.includes('skim'))

  return (
    <section className="paper-layout charges-layout" aria-label="Dual customs manifest comparison">
      <figure className="paper-exhibit">
        <figcaption>Original cargo manifest M-414 (Gerry Ocampo)</figcaption>
        <div className="case-paper">
          <header>
            <strong>Container CH-414 · Actual inspection</strong>
            <span>Prepared by Gerry Ocampo · 1 Feb 2025</span>
          </header>
          <dl>
            <div>
              <dt>Inspected cargo valuation</dt>
              <dd>
                <button
                  type="button"
                  className={
                    'exhibit-field' +
                    (picked.includes('original') ? ' selected' : '') +
                    (linked && picked.includes('original') ? ' linked' : '')
                  }
                  aria-pressed={picked.includes('original')}
                  onClick={() => togglePick('original')}
                >
                  4 forged-plate chassis · ₱480,000.00
                </button>
              </dd>
            </div>
            <div>
              <dt>Season 01 paper trail</dt>
              <dd>Quiapo J-184 · Binondo B-409 · Intramuros F-412</dd>
            </div>
          </dl>
        </div>
      </figure>
      <figure className="paper-exhibit">
        <figcaption>Swapped customs filing M-414-R (Del Rosario Brokerage)</figcaption>
        <div className="case-paper">
          <header>
            <strong>Customs Export Filing</strong>
            <span>Signed by Atty. Clarissa Del Rosario (C.D.R.)</span>
          </header>
          <table>
            <thead>
              <tr>
                <th>Entry</th>
                <th>Valuation</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Declared scrap iron</td>
                <td>
                  <button
                    type="button"
                    className={
                      'exhibit-field' +
                      (picked.includes('forged') ? ' selected' : '') +
                      (linked && picked.includes('forged') ? ' linked' : '')
                    }
                    aria-pressed={picked.includes('forged')}
                    onClick={() => togglePick('forged')}
                  >
                    ₱160,000.00
                  </button>
                </td>
              </tr>
              <tr>
                <td>Undeclared syndicate chassis</td>
                <td>
                  <button
                    type="button"
                    className={
                      'exhibit-field' +
                      (picked.includes('skim') ? ' selected' : '') +
                      (linked && picked.includes('skim') ? ' linked' : '')
                    }
                    aria-pressed={picked.includes('skim')}
                    onClick={() => togglePick('skim')}
                  >
                    ₱320,000.00 hidden
                  </button>
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <th>Vessel</th>
                <td>MV Lakambini · Berth 4 (2:30 AM tide)</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </figure>
      <div className={'link-banner' + (linked ? ' is-linked' : '')} aria-live="polite">
        <Link2 size={15} />
        <span>
          {linked
            ? 'Smuggling ring linked · ₱480,000 genuine chassis valuation downgraded to ₱160,000 scrap iron (₱320,000 concealed under C.D.R.).'
            : 'Tap ₱480,000.00 on Gerry’s original M-414 manifest and ₱160,000.00 or ₱320,000.00 hidden on Clarissa’s M-414-R filing to link the scheme.'}
        </span>
      </div>
    </section>
  )
}
