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

export function SealAuditEvidence({
  onLinkedChange,
  onContinue,
  continueLabel = 'Next: Question Nora',
}: AuditProps = {}) {
  const [picked, setPicked] = useState<string[]>([])
  const togglePick = (id: string) => {
    sound('paper', true, 0.55)
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))
  }
  const linked =
    (picked.includes('genuine') && picked.includes('phantom')) ||
    (picked.includes('inventory') && (picked.includes('genuine') || picked.includes('phantom')))

  const onLinkedRef = useRef(onLinkedChange)
  useEffect(() => {
    onLinkedRef.current = onLinkedChange
  }, [onLinkedChange])
  useEffect(() => {
    onLinkedRef.current?.(linked)
  }, [linked])

  return (
    <section className="audit-desk-stack" aria-label="Franchise permit F-412 seal comparison">
      <div className={'link-banner audit-top-prompt' + (linked ? ' is-linked' : '')} aria-live="polite">
        <div className="audit-top-prompt-copy">
          <Link2 size={15} />
          <span>
            {linked
              ? 'Unauthorized seal linked · Permit F-412 carries die #09 even though the counter was only issued die #04.'
              : 'Step 1: Tap both dry-seal die numbers below (or the Counter Seal Register) to flag the unauthorized emboss.'}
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
                <span className="paper-role-eyebrow is-authentic">Authentic renewal</span>
                <h4>Manila Licensing Bureau</h4>
              </div>
              <span className="paper-role-pill is-authentic">Die #04</span>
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
              <span>Dry-seal die #04 · Counter issued</span>
              {linked && picked.includes('genuine') && (
                <span className="stamp-state-tag is-verified">
                  <Check size={11} aria-hidden="true" /> Verified
                </span>
              )}
            </button>
            <dl>
              <div>
                <dt>Route</dt>
                <dd>Quiapo–España</dd>
              </div>
              <div>
                <dt>Fee</dt>
                <dd>₱3,000.00</dd>
              </div>
              <div>
                <dt>Treasury</dt>
                <dd>Remitted · Verified</dd>
              </div>
            </dl>
            <p className="paper-source-foot">Genuine counter renewal (Die #04)</p>
          </div>
        </figure>

        <figure className="paper-exhibit">
          <div className="case-paper is-suspect-paper">
            <div className="paper-card-top">
              <div>
                <span className="paper-role-eyebrow is-suspect">Recovered permit</span>
                <h4>Manila Licensing Bureau</h4>
              </div>
              <span className="paper-role-pill is-suspect">F-412</span>
            </div>
            <button
              type="button"
              className={
                'exhibit-field audit-stamp-btn' +
                (picked.includes('phantom') ? ' selected' : '') +
                (linked && picked.includes('phantom') ? ' linked is-flagged' : '')
              }
              aria-pressed={picked.includes('phantom')}
              onClick={() => togglePick('phantom')}
            >
              <span>Dry-seal die #09 · Phantom F-412</span>
              {linked && picked.includes('phantom') && (
                <span className="stamp-state-tag is-flagged">
                  <AlertTriangle size={11} aria-hidden="true" /> Forged
                </span>
              )}
            </button>
            <dl>
              <div>
                <dt>Garage link</dt>
                <dd>J-184 billing network</dd>
              </div>
              <div>
                <dt>Collected</dt>
                <dd>₱48,000.00</dd>
              </div>
              <div>
                <dt>Treasury</dt>
                <dd>Unlisted · Unauthorized die</dd>
              </div>
            </dl>
            <p className="paper-source-foot">Phantom franchise F-412 · Permits counter</p>
          </div>
        </figure>
      </div>

      <aside className="paper-intel-bar" aria-label="Counter seal register">
        <div className="paper-intel-head">
          <span className="paper-intel-badge">
            <ShieldAlert size={13} aria-hidden="true" /> Counter Seal Register
          </span>
          <span className="paper-intel-meta">
            Intramuros Annex · Custodian: Nora Bautista · Flagged by: Arturo Velasco
          </span>
        </div>
        <button
          type="button"
          className={
            'exhibit-field' +
            (picked.includes('inventory') ? ' selected' : '') +
            (linked && picked.includes('inventory') ? ' linked is-alert-match' : '')
          }
          aria-pressed={picked.includes('inventory')}
          onClick={() => togglePick('inventory')}
        >
          <span>Authorized dies: 1 die issued (#04 only)</span>
          {linked && picked.includes('inventory') && (
            <span className="stamp-state-tag is-alert">
              <AlertTriangle size={11} aria-hidden="true" /> Match
            </span>
          )}
        </button>
      </aside>
    </section>
  )
}

export function TornPermitEvidence({ tapControls = false }: { tapControls?: boolean }) {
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
    <section className="paper-layout" aria-label="Torn proof strip P-908 alignment">
      <figure className="paper-exhibit">
        <figcaption>
          Torn proof strip P-908 (Back printshop) {aligned ? '· Tear aligned' : '· Misaligned along tear'}
        </figcaption>
        <div className={'receipt-slip creased-slip' + (aligned ? ' is-aligned' : '')}>
          <header>
            <strong>Intramuros Back Printshop</strong>
            <span>Blue proof strip · Ref P-908</span>
            <span>25 January 2025</span>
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
              <span>Approval code</span>
              <b>R.N. · Die #09</b>
            </div>
            <dl>
              <div>
                <dt>Linked folders</dt>
                <dd>F-412, F-413, F-414</dd>
              </div>
              <div>
                <dt>Vault access</dt>
                <dd>Keycard V-02</dd>
              </div>
            </dl>
            <small>Intramuros basement vault · Override</small>
          </div>
          <div className="crease-tools" role="group" aria-label="Align torn proof strip">
            <button
              type="button"
              className="crease-btn"
              aria-label="Shift lower strip left"
              disabled={shift <= -3}
              onClick={() => moveShift(shift - 1)}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              className="crease-status"
              onClick={() => moveShift(0)}
              aria-label={aligned ? 'Proof strip aligned' : 'Align torn strip'}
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
              aria-label="Shift lower strip right"
              disabled={shift >= 3}
              onClick={() => moveShift(shift + 1)}
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </figure>
      <figure className="paper-exhibit">
        <figcaption>Basement vault keycard roster</figcaption>
        <div className="case-paper">
          <header>
            <strong>Archival vault keycards</strong>
            <span>Issued sets · Intramuros</span>
          </header>
          <dl>
            <div>
              <dt>V-01</dt>
              <dd>Arturo Velasco (Archivist)</dd>
            </div>
            <div>
              <dt>V-02 (Override)</dt>
              <dd>Atty. Rafael Navarro</dd>
            </div>
            <div>
              <dt>V-03 (Sealed)</dt>
              <dd>Guardhouse emergency pouch</dd>
            </div>
          </dl>
        </div>
      </figure>
    </section>
  )
}

export function DualRegistryEvidence({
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
    picked.includes('treasury') && (picked.includes('phantom') || picked.includes('total'))

  const onLinkedRef = useRef(onLinkedChange)
  useEffect(() => {
    onLinkedRef.current = onLinkedChange
  }, [onLinkedChange])
  useEffect(() => {
    onLinkedRef.current?.(linked)
  }, [linked])

  return (
    <section className="audit-desk-stack" aria-label="Dual franchise registry comparison">
      <div className={'link-banner audit-top-prompt' + (linked ? ' is-linked' : '')} aria-live="polite">
        <div className="audit-top-prompt-copy">
          <Link2 size={15} />
          <span>
            {linked
              ? 'Discrepancy linked · ₱18,000 remitted to treasury vs. ₱163,000 collected (₱145,000 skim signed R.N.).'
              : 'Step 1: Tap ₱18,000.00 on Elena’s treasury schedule and ₱145,000.00 or ₱163,000.00 on Navarro’s ledger to link the skim.'}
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
                <span className="paper-role-eyebrow is-authentic">Treasury schedule</span>
                <h4>City Treasury verified receipts</h4>
              </div>
              <span className="paper-role-pill is-authentic">Verified</span>
            </div>
            <dl>
              <div>
                <dt>Genuine renewals</dt>
                <dd>
                  <button
                    type="button"
                    className={
                      'exhibit-field' +
                      (picked.includes('treasury') ? ' selected' : '') +
                      (linked && picked.includes('treasury') ? ' linked' : '')
                    }
                    aria-pressed={picked.includes('treasury')}
                    onClick={() => togglePick('treasury')}
                  >
                    6 renewals · ₱18,000.00
                  </button>
                </dd>
              </div>
              <div>
                <dt>Audited by</dt>
                <dd>Elena Villanueva / Arturo Velasco</dd>
              </div>
            </dl>
            <p className="paper-source-foot">January 2025 · Franchise renewals</p>
          </div>
        </figure>

        <figure className="paper-exhibit">
          <div className="case-paper is-suspect-paper">
            <div className="paper-card-top">
              <div>
                <span className="paper-role-eyebrow is-suspect">Chambers ledger</span>
                <h4>Franchise fee collections</h4>
              </div>
              <span className="paper-role-pill is-suspect">Signed R.N.</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Entry</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Genuine renewals</td>
                  <td>₱18,000.00</td>
                </tr>
                <tr>
                  <td>Phantom F-412–F-414</td>
                  <td>
                    <button
                      type="button"
                      className={
                        'exhibit-field' +
                        (picked.includes('phantom') ? ' selected' : '') +
                        (linked && picked.includes('phantom') ? ' linked is-flagged' : '')
                      }
                      aria-pressed={picked.includes('phantom')}
                      onClick={() => togglePick('phantom')}
                    >
                      ₱145,000.00
                    </button>
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <th>Posted total</th>
                  <td>
                    <button
                      type="button"
                      className={
                        'exhibit-field' +
                        (picked.includes('total') ? ' selected' : '') +
                        (linked && picked.includes('total') ? ' linked is-flagged' : '')
                      }
                      aria-pressed={picked.includes('total')}
                      onClick={() => togglePick('total')}
                    >
                      ₱163,000.00
                    </button>
                  </td>
                </tr>
              </tfoot>
            </table>
            <p className="paper-source-foot">Signed by Atty. Rafael Navarro (R.N.)</p>
          </div>
        </figure>
      </div>
    </section>
  )
}
