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

export function InvoiceAuditEvidence({
  onLinkedChange,
  onContinue,
  continueLabel = 'Next: Question Victor',
}: AuditProps = {}) {
  const [picked, setPicked] = useState<string[]>([])
  const togglePick = (id: string) => {
    sound('paper', true, 0.55)
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))
  }
  const linked =
    (picked.includes('quiapo') && picked.includes('binondo')) ||
    (picked.includes('release') && (picked.includes('quiapo') || picked.includes('binondo')))

  const onLinkedRef = useRef(onLinkedChange)
  useEffect(() => {
    onLinkedRef.current = onLinkedChange
  }, [onLinkedChange])
  useEffect(() => {
    onLinkedRef.current?.(linked)
  }, [linked])

  return (
    <section className="audit-desk-stack" aria-label="Duplicate J-184 invoice comparison">
      <div className={'link-banner audit-top-prompt' + (linked ? ' is-linked' : '')} aria-live="polite">
        <div className="audit-top-prompt-copy">
          <Link2 size={15} />
          <span>
            {linked
              ? 'Duplicate linked · One released brake set billed to two separate fleets under J-184.'
              : 'Step 1: Tap both J-184 invoices below (or the Stockroom Release Log) to flag the duplicate billing.'}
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
                <span className="paper-role-eyebrow is-authentic">Original invoice</span>
                <h4>Tan &amp; Sons Auto Supply</h4>
              </div>
              <span className="paper-role-pill is-authentic">Fleet Q-09</span>
            </div>
            <button
              type="button"
              className={
                'exhibit-field audit-stamp-btn' +
                (picked.includes('quiapo') ? ' selected' : '') +
                (linked && picked.includes('quiapo') ? ' linked' : '')
              }
              aria-pressed={picked.includes('quiapo')}
              onClick={() => togglePick('quiapo')}
            >
              <span>Job J-184 · Fleet Q-09 (Quiapo)</span>
              {linked && picked.includes('quiapo') && (
                <span className="stamp-state-tag is-verified">
                  <Check size={11} aria-hidden="true" /> Original
                </span>
              )}
            </button>
            <dl>
              <div>
                <dt>Parts</dt>
                <dd>Brake shoe set ×1</dd>
              </div>
              <div>
                <dt>Billed</dt>
                <dd>₱1,200.00</dd>
              </div>
              <div>
                <dt>Date</dt>
                <dd>17 Jan 2025</dd>
              </div>
            </dl>
            <p className="paper-source-foot">Quiapo slip · Nestor’s notebook</p>
          </div>
        </figure>

        <figure className="paper-exhibit">
          <div className="case-paper is-suspect-paper">
            <div className="paper-card-top">
              <div>
                <span className="paper-role-eyebrow is-suspect">Duplicate billing</span>
                <h4>Tan &amp; Sons Auto Supply</h4>
              </div>
              <span className="paper-role-pill is-suspect">Fleet B-14</span>
            </div>
            <button
              type="button"
              className={
                'exhibit-field audit-stamp-btn' +
                (picked.includes('binondo') ? ' selected' : '') +
                (linked && picked.includes('binondo') ? ' linked is-flagged' : '')
              }
              aria-pressed={picked.includes('binondo')}
              onClick={() => togglePick('binondo')}
            >
              <span>Job J-184 · Fleet B-14 (Binondo)</span>
              {linked && picked.includes('binondo') && (
                <span className="stamp-state-tag is-flagged">
                  <AlertTriangle size={11} aria-hidden="true" /> Duplicate
                </span>
              )}
            </button>
            <dl>
              <div>
                <dt>Parts</dt>
                <dd>Brake shoe set ×1</dd>
              </div>
              <div>
                <dt>Billed</dt>
                <dd>₱1,200.00</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>Paid · Duplicate code</dd>
              </div>
            </dl>
            <p className="paper-source-foot">Binondo counter spike · Copy A</p>
          </div>
        </figure>
      </div>

      <aside className="paper-intel-bar" aria-label="Stockroom release log">
        <div className="paper-intel-head">
          <span className="paper-intel-badge">
            <ShieldAlert size={13} aria-hidden="true" /> Stockroom Release Log
          </span>
          <span className="paper-intel-meta">
            Reference J-184 · Clerk: Dante Sy · Audit flagged by Ernie
          </span>
        </div>
        <button
          type="button"
          className={
            'exhibit-field' +
            (picked.includes('release') ? ' selected' : '') +
            (linked && picked.includes('release') ? ' linked is-alert-match' : '')
          }
          aria-pressed={picked.includes('release')}
          onClick={() => togglePick('release')}
        >
          <span>Units physically released from stockroom: 1 set only</span>
          {linked && picked.includes('release') && (
            <span className="stamp-state-tag is-alert">
              <AlertTriangle size={11} aria-hidden="true" /> Match
            </span>
          )}
        </button>
      </aside>
    </section>
  )
}

export function TornStubEvidence({ tapControls = false }: { tapControls?: boolean }) {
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
    <section className="paper-layout" aria-label="Torn carbon stub B-409 alignment">
      <figure className="paper-exhibit">
        <figcaption>
          Torn stub B-409 (Rear stockroom) {aligned ? '· Tear aligned' : '· Misaligned along tear'}
        </figcaption>
        <div className={'receipt-slip creased-slip' + (aligned ? ' is-aligned' : '')}>
          <header>
            <strong>Estero Dock Delivery</strong>
            <span>Carbon stub · Ref B-409</span>
            <span>21 January 2025</span>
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
              <span>Pickup point</span>
              <b>Dock 3 · M.C.</b>
            </div>
            <dl>
              <div>
                <dt>Linked ref</dt>
                <dd>Job J-184 batch</dd>
              </div>
              <div>
                <dt>Authorized</dt>
                <dd>Initialed M.C.</dd>
              </div>
            </dl>
            <small>Estero loading alley · Key #3</small>
          </div>
          <div className="crease-tools" role="group" aria-label="Align torn carbon stub">
            <button
              type="button"
              className="crease-btn"
              aria-label="Shift lower stub left"
              disabled={shift <= -3}
              onClick={() => moveShift(shift - 1)}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              className="crease-status"
              onClick={() => moveShift(0)}
              aria-label={aligned ? 'Carbon stub aligned' : 'Align torn stub'}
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
              aria-label="Shift lower stub right"
              disabled={shift >= 3}
              onClick={() => moveShift(shift + 1)}
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </figure>
      <figure className="paper-exhibit">
        <figcaption>Stockroom key roster</figcaption>
        <div className="case-paper">
          <header>
            <strong>Rear alley door keys</strong>
            <span>Issued sets · Tan &amp; Sons</span>
          </header>
          <dl>
            <div>
              <dt>Key #1</dt>
              <dd>Victor Lim</dd>
            </div>
            <div>
              <dt>Key #2</dt>
              <dd>Ernie Tan</dd>
            </div>
            <div>
              <dt>Key #3 (Spare)</dt>
              <dd>Fleet counting room</dd>
            </div>
          </dl>
        </div>
      </figure>
    </section>
  )
}

export function TwinLedgerEvidence({
  onLinkedChange,
  onContinue,
  continueLabel = 'Next: Interview staff',
}: AuditProps = {}) {
  const [picked, setPicked] = useState<string[]>([])
  const togglePick = (id: string) => {
    sound('paper', true, 0.55)
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))
  }
  const linked = picked.includes('shop') && (picked.includes('phantom') || picked.includes('fleet'))

  const onLinkedRef = useRef(onLinkedChange)
  useEffect(() => {
    onLinkedRef.current = onLinkedChange
  }, [onLinkedChange])
  useEffect(() => {
    onLinkedRef.current?.(linked)
  }, [linked])

  return (
    <section className="audit-desk-stack" aria-label="Twin ledger comparison">
      <div className={'link-banner audit-top-prompt' + (linked ? ' is-linked' : '')} aria-live="polite">
        <div className="audit-top-prompt-copy">
          <Link2 size={15} />
          <span>
            {linked
              ? 'Contradiction linked · ₱9,600 verified stock inflated to ₱28,000 payout (₱18,400 skim by M.C.).'
              : 'Step 1: Tap ₱9,600.00 on Dante’s receiving ledger and ₱18,400.00 or ₱28,000.00 on Marco’s ledger to link the skim.'}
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
                <span className="paper-role-eyebrow is-authentic">Receiving ledger</span>
                <h4>Verified parts delivered</h4>
              </div>
              <span className="paper-role-pill is-authentic">Dante Sy</span>
            </div>
            <dl>
              <div>
                <dt>Genuine brake sets</dt>
                <dd>
                  <button
                    type="button"
                    className={
                      'exhibit-field' +
                      (picked.includes('shop') ? ' selected' : '') +
                      (linked && picked.includes('shop') ? ' linked' : '')
                    }
                    aria-pressed={picked.includes('shop')}
                    onClick={() => togglePick('shop')}
                  >
                    8 sets · ₱9,600.00
                  </button>
                </dd>
              </div>
              <div>
                <dt>Verified by</dt>
                <dd>Dante Sy / Ernie Tan</dd>
              </div>
            </dl>
            <p className="paper-source-foot">January 2025 · Batch J-184</p>
          </div>
        </figure>

        <figure className="paper-exhibit">
          <div className="case-paper is-suspect-paper">
            <div className="paper-card-top">
              <div>
                <span className="paper-role-eyebrow is-suspect">Disbursement ledger</span>
                <h4>Fleet parts payouts</h4>
              </div>
              <span className="paper-role-pill is-suspect">Signed M.C.</span>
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
                  <td>Genuine J-184 batch</td>
                  <td>₱9,600.00</td>
                </tr>
                <tr>
                  <td>Phantom duplicate slips</td>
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
                      ₱18,400.00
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
                        (picked.includes('fleet') ? ' selected' : '') +
                        (linked && picked.includes('fleet') ? ' linked is-flagged' : '')
                      }
                      aria-pressed={picked.includes('fleet')}
                      onClick={() => togglePick('fleet')}
                    >
                      ₱28,000.00
                    </button>
                  </td>
                </tr>
              </tfoot>
            </table>
            <p className="paper-source-foot">Signed by Marco Chua (M.C.) · Counting room</p>
          </div>
        </figure>
      </div>
    </section>
  )
}
