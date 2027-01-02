import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Link2,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import { sound } from './audio'

type AuditProps = {
  onLinkedChange?: (linked: boolean) => void
  onContinue?: () => void
  continueLabel?: string
}

export function WaybillAuditEvidence({
  onLinkedChange,
  onContinue,
  continueLabel = 'Next: Question Cardo',
}: AuditProps = {}) {
  const [picked, setPicked] = useState<string[]>([])
  const togglePick = (id: string) => {
    sound('paper', true, 0.55)
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))
  }
  const linked =
    (picked.includes('genuine') && picked.includes('forged')) ||
    (picked.includes('alert') && (picked.includes('genuine') || picked.includes('forged')))

  const onLinkedRef = useRef(onLinkedChange)
  useEffect(() => {
    onLinkedRef.current = onLinkedChange
  }, [onLinkedChange])
  useEffect(() => {
    onLinkedRef.current?.(linked)
  }, [linked])

  return (
    <section className="audit-desk-stack" aria-label="Pier 14 waybill W-714 comparison">
      <div className={'link-banner audit-top-prompt' + (linked ? ' is-linked' : '')} aria-live="polite">
        <div className="audit-top-prompt-copy">
          <Link2 size={15} />
          <span>
            {linked
              ? 'Counterfeit gate clearance linked · Waybill W-714 reused Intramuros Die #09 to sneak chassis container CH-414 past Mang Cardo.'
              : 'Step 1: Tap both gate stamps below (or the Precinct Alert) to prove Waybill W-714 is counterfeit.'}
          </span>
        </div>
        {linked && onContinue && (
          <button type="button" className="audit-next-cta" onClick={onContinue}>
            {continueLabel} <ArrowRight size={14} />
          </button>
        )}
      </div>

      <div className="audit-pair-grid">
        <figure className="paper-exhibit">
          <div className="case-paper">
            <div className="paper-card-top">
              <div>
                <span className="paper-role-eyebrow is-authentic">Authentic reference</span>
                <h4>Manila Port Authority</h4>
              </div>
              <span className="paper-role-pill is-authentic">Genuine</span>
            </div>
            <button
              type="button"
              className={
                'exhibit-field audit-stamp-btn' +
                (picked.includes('genuine') ? ' selected' : '') +
                (linked && picked.includes('genuine') ? ' linked' : '')
              }
              aria-pressed={picked.includes('genuine')}
              onClick={() => togglePick('genuine')}
            >
              <span>PPA Seal #14 · Verified gate stamp</span>
              {linked && picked.includes('genuine') && (
                <span className="stamp-state-tag is-verified">
                  <Check size={11} aria-hidden="true" /> Verified
                </span>
              )}
            </button>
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
            <p className="paper-source-foot">Genuine North Harbor gate pass</p>
          </div>
        </figure>

        <figure className="paper-exhibit">
          <div className="case-paper is-suspect-paper">
            <div className="paper-card-top">
              <div>
                <span className="paper-role-eyebrow is-suspect">Recovered exhibit</span>
                <h4>Del Rosario Freight Rush Pass</h4>
              </div>
              <span className="paper-role-pill is-suspect">W-714</span>
            </div>
            <button
              type="button"
              className={
                'exhibit-field audit-stamp-btn' +
                (picked.includes('forged') ? ' selected' : '') +
                (linked && picked.includes('forged') ? ' linked is-flagged' : '')
              }
              aria-pressed={picked.includes('forged')}
              onClick={() => togglePick('forged')}
            >
              <span>Intramuros Die #09 · Bypass sticker</span>
              {linked && picked.includes('forged') && (
                <span className="stamp-state-tag is-flagged">
                  <AlertTriangle size={11} aria-hidden="true" /> Forged
                </span>
              )}
            </button>
            <dl>
              <div>
                <dt>Entry</dt>
                <dd>1:52 AM · Plate NCB-814</dd>
              </div>
              <div>
                <dt>Container</dt>
                <dd>CH-414 (Jeepney chassis)</dd>
              </div>
              <div>
                <dt>Network ref</dt>
                <dd>J-184 / B-409 / F-412</dd>
              </div>
            </dl>
            <p className="paper-source-foot">Flatbed NCB-814 · Pier 14 gatehouse</p>
          </div>
        </figure>
      </div>

      <aside className="paper-intel-bar" aria-label="Precinct Inter-District Alert">
        <div className="paper-intel-head">
          <span className="paper-intel-badge">
            <ShieldAlert size={13} aria-hidden="true" /> Precinct Inter-District Alert
          </span>
          <span className="paper-intel-meta">
            Season 01 Cross-Link · Bay 7 → Berth 4 · Watchman: Mang Cardo
          </span>
        </div>
        <button
          type="button"
          className={
            'exhibit-field' +
            (picked.includes('alert') ? ' selected' : '') +
            (linked && picked.includes('alert') ? ' linked is-alert-match' : '')
          }
          aria-pressed={picked.includes('alert')}
          onClick={() => togglePick('alert')}
        >
          <span>Flagged stamp: Die #09 is unauthorized (Navarro ring)</span>
          {linked && picked.includes('alert') && (
            <span className="stamp-state-tag is-alert">
              <AlertTriangle size={11} aria-hidden="true" /> Match
            </span>
          )}
        </button>
      </aside>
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

export function DualManifestEvidence({
  onLinkedChange,
  onContinue,
  continueLabel = 'Next: Interview staff',
}: AuditProps = {}) {
  const [picked, setPicked] = useState<string[]>([])
  const togglePick = (id: string) => {
    sound('paper', true, 0.55)
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))
  }
  const linked =
    picked.includes('original') && (picked.includes('forged') || picked.includes('skim'))

  const onLinkedRef = useRef(onLinkedChange)
  useEffect(() => {
    onLinkedRef.current = onLinkedChange
  }, [onLinkedChange])
  useEffect(() => {
    onLinkedRef.current?.(linked)
  }, [linked])

  return (
    <section className="audit-desk-stack" aria-label="Dual customs manifest comparison">
      <div className={'link-banner audit-top-prompt' + (linked ? ' is-linked' : '')} aria-live="polite">
        <div className="audit-top-prompt-copy">
          <Link2 size={15} />
          <span>
            {linked
              ? 'Smuggling ring linked · ₱480,000 genuine chassis valuation downgraded to ₱160,000 scrap iron (₱320,000 concealed under C.D.R.).'
              : 'Step 1: Tap ₱480,000.00 on Gerry’s original M-414 manifest and ₱160,000.00 or ₱320,000.00 hidden on Clarissa’s M-414-R filing.'}
          </span>
        </div>
        {linked && onContinue && (
          <button type="button" className="audit-next-cta" onClick={onContinue}>
            {continueLabel} <ArrowRight size={14} />
          </button>
        )}
      </div>

      <div className="audit-pair-grid">
        <figure className="paper-exhibit">
          <div className="case-paper">
            <div className="paper-card-top">
              <div>
                <span className="paper-role-eyebrow is-authentic">Original manifest</span>
                <h4>Container CH-414 · Actual inspection</h4>
              </div>
              <span className="paper-role-pill is-authentic">M-414</span>
            </div>
            <dl>
              <div>
                <dt>Inspected valuation</dt>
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
                <dt>Season 01 trail</dt>
                <dd>Quiapo J-184 · Binondo B-409 · Intramuros F-412</dd>
              </div>
            </dl>
            <p className="paper-source-foot">Prepared by Gerry Ocampo · 1 Feb 2025</p>
          </div>
        </figure>

        <figure className="paper-exhibit">
          <div className="case-paper is-suspect-paper">
            <div className="paper-card-top">
              <div>
                <span className="paper-role-eyebrow is-suspect">Swapped filing</span>
                <h4>Customs Export Filing</h4>
              </div>
              <span className="paper-role-pill is-suspect">M-414-R</span>
            </div>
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
                        (linked && picked.includes('forged') ? ' linked is-flagged' : '')
                      }
                      aria-pressed={picked.includes('forged')}
                      onClick={() => togglePick('forged')}
                    >
                      ₱160,000.00
                    </button>
                  </td>
                </tr>
                <tr>
                  <td>Undeclared chassis</td>
                  <td>
                    <button
                      type="button"
                      className={
                        'exhibit-field' +
                        (picked.includes('skim') ? ' selected' : '') +
                        (linked && picked.includes('skim') ? ' linked is-flagged' : '')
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
            <p className="paper-source-foot">Signed by Atty. Clarissa Del Rosario (C.D.R.)</p>
          </div>
        </figure>
      </div>
    </section>
  )
}
