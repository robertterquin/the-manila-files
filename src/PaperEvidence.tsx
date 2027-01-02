import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, ChevronLeft, ChevronRight, Link2, Sparkles } from 'lucide-react'
import { sound } from './audio'

type Receipt = { source: string; serial: string }
const duplicates: Receipt[] = [
  { source: 'Stall duplicate A', serial: '013764' },
  { source: 'Stall duplicate B', serial: '013746' },
]

function ReceiptSlip({
  source,
  serial,
  highlight,
  selected,
  linked,
  onPick,
}: Receipt & {
  highlight?: boolean
  selected?: boolean
  linked?: boolean
  onPick: () => void
}) {
  return (
    <figure className="paper-exhibit">
      <figcaption>{source}</figcaption>
      <div className={'receipt-slip' + (highlight || linked ? ' receipt-match' : '')}>
        <header>
          <strong>Paresan ni Tess</strong>
          <span>Quiapo, Manila · Sales slip</span>
          <span>18 January 2025</span>
        </header>
        <div className="slip-serial">
          <span>Serial no.</span>
          <button
            type="button"
            className={'exhibit-field' + (selected ? ' selected' : '') + (linked ? ' linked' : '')}
            aria-pressed={selected}
            onClick={onPick}
          >
            <b>{serial}</b>
          </button>
        </div>
        <dl>
          <div>
            <dt>Pares + drink</dt>
            <dd>₱80.00</dd>
          </div>
          <div>
            <dt>Total paid</dt>
            <dd>₱80.00</dd>
          </div>
        </dl>
        <small>Paid · Cash</small>
      </div>
    </figure>
  )
}

export function ReceiptEvidence({ tapControls = false }: { tapControls?: boolean }) {
  const [shift, setShift] = useState(-2)
  const [picked, setPicked] = useState<string[]>([])
  const drag = useRef<{ x: number; start: number } | null>(null)
  const aligned = shift === 0
  const clamp = (n: number) => Math.max(-3, Math.min(3, n))
  const moveShift = (nextRaw: number) => {
    const next = clamp(nextRaw)
    if (next === shift) return
    sound(next === 0 ? 'star' : 'paper', true, 0.5)
    setShift(next)
  }
  const togglePick = (id: string) => {
    sound('paper', true, 0.55)
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))
  }
  const linked = picked.includes('cab') && picked.includes('Stall duplicate A')
  const mismatch = picked.includes('cab') && picked.includes('Stall duplicate B') && !linked
  return (
    <section className="paper-layout" aria-label="Recovered receipt and comparison slips">
      <figure className="paper-exhibit">
        <figcaption>
          Recovered from driver’s cab {aligned ? '· Crease aligned' : '· Folded along crease'}
        </figcaption>
        <div className={'receipt-slip creased-slip' + (aligned ? ' is-aligned' : '')}>
          <header>
            <strong>Paresan ni Tess</strong>
            <span>Quiapo, Manila · Sales slip</span>
            <span>18 January 2025</span>
          </header>
          <div
            className="crease-line"
            aria-hidden="true"
            title={aligned ? 'Crease aligned' : 'Creased fold'}
          />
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
              <span>Serial no.</span>
              <button
                type="button"
                className={
                  'exhibit-field' +
                  (picked.includes('cab') ? ' selected' : '') +
                  (linked ? ' linked' : '')
                }
                aria-pressed={picked.includes('cab')}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => togglePick('cab')}
              >
                <b>013764</b>
              </button>
            </div>
            <dl>
              <div>
                <dt>Pares + drink</dt>
                <dd>₱80.00</dd>
              </div>
              <div>
                <dt>Total paid</dt>
                <dd>₱80.00</dd>
              </div>
            </dl>
            <small>Paid · Cash</small>
          </div>
          <div className="crease-tools" role="group" aria-label="Align receipt crease">
            <button
              type="button"
              className="crease-btn"
              aria-label="Shift lower receipt left"
              disabled={shift <= -3}
              onClick={() => moveShift(shift - 1)}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              className="crease-status"
              onClick={() => moveShift(0)}
              aria-label={aligned ? 'Receipt crease aligned' : 'Snap crease into alignment'}
            >
              {aligned ? (
                <>
                  <Check size={14} /> Aligned
                </>
              ) : (
                <>
                  <Sparkles size={14} /> Align crease
                </>
              )}
            </button>
            <button
              type="button"
              className="crease-btn"
              aria-label="Shift lower receipt right"
              disabled={shift >= 3}
              onClick={() => moveShift(shift + 1)}
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </figure>
      {duplicates.map((receipt) => (
        <ReceiptSlip
          key={receipt.source}
          {...receipt}
          highlight={aligned && receipt.serial === '013764'}
          selected={picked.includes(receipt.source)}
          linked={linked && receipt.source === 'Stall duplicate A'}
          onPick={() => togglePick(receipt.source)}
        />
      ))}
      <div className={'link-banner' + (linked ? ' is-linked' : '')} aria-live="polite">
        <Link2 size={15} />
        <span>
          {linked
            ? 'Match linked · Cab slip & Stall duplicate A share identical serial #013764.'
            : mismatch
              ? 'Digits transposed (64 vs 46) — tap the serial on Stall duplicate A to compare.'
              : 'Tap serial numbers across two slips to highlight and link the match.'}
        </span>
      </div>
    </section>
  )
}

export function ChargeEvidence({
  onLinkedChange,
  onContinue,
  continueLabel = 'Next: Question staff',
}: {
  onLinkedChange?: (linked: boolean) => void
  onContinue?: () => void
  continueLabel?: string
} = {}) {
  const [picked, setPicked] = useState<string[]>([])
  const togglePick = (id: string) => {
    sound('paper', true, 0.55)
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))
  }
  const linked =
    (picked.includes('job') || picked.includes('copy')) &&
    (picked.includes('ledger') || picked.includes('recon'))

  const onLinkedRef = useRef(onLinkedChange)
  useEffect(() => {
    onLinkedRef.current = onLinkedChange
  }, [onLinkedChange])
  useEffect(() => {
    onLinkedRef.current?.(linked)
  }, [linked])

  return (
    <section className="audit-desk-stack" aria-label="Repair records">
      <div className={'link-banner audit-top-prompt' + (linked ? ' is-linked' : '')} aria-live="polite">
        <div className="audit-top-prompt-copy">
          <Link2 size={15} />
          <span>
            {linked
              ? 'Contradiction linked · Single ₱1,200 job card posted twice as ₱2,400 under Cora’s signature.'
              : 'Step 1: Tap a ₱1,200.00 approved job figure and a ₱2,400.00 posted total below to flag the double charge.'}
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
                <span className="paper-role-eyebrow is-authentic">Original job card</span>
                <h4>Garage service record</h4>
              </div>
              <span className="paper-role-pill is-authentic">Job J-184</span>
            </div>
            <dl>
              <div>
                <dt>Work</dt>
                <dd>Brake service</dd>
              </div>
              <div>
                <dt>Approved</dt>
                <dd>
                  <button
                    type="button"
                    className={
                      'exhibit-field' +
                      (picked.includes('job') ? ' selected' : '') +
                      (linked && picked.includes('job') ? ' linked' : '')
                    }
                    aria-pressed={picked.includes('job')}
                    onClick={() => togglePick('job')}
                  >
                    ₱1,200.00
                  </button>
                </dd>
              </div>
              <div>
                <dt>Authorized by</dt>
                <dd>Ben (initials)</dd>
              </div>
            </dl>
            <p className="paper-source-foot">Job J-184 · Plate TVN 642</p>
          </div>
        </figure>

        <figure className="paper-exhibit">
          <div className="case-paper is-suspect-paper">
            <div className="paper-card-top">
              <div>
                <span className="paper-role-eyebrow is-suspect">Driver deduction ledger</span>
                <h4>Driver deductions</h4>
              </div>
              <span className="paper-role-pill is-suspect">Double-billed</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Deduction</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>J-184</td>
                  <td>₱1,200.00</td>
                </tr>
                <tr>
                  <td>J-184</td>
                  <td>₱1,200.00</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <th>Total</th>
                  <td>
                    <button
                      type="button"
                      className={
                        'exhibit-field' +
                        (picked.includes('ledger') ? ' selected' : '') +
                        (linked && picked.includes('ledger') ? ' linked is-flagged' : '')
                      }
                      aria-pressed={picked.includes('ledger')}
                      onClick={() => togglePick('ledger')}
                    >
                      ₱2,400.00
                    </button>
                  </td>
                </tr>
              </tfoot>
            </table>
            <p className="paper-source-foot">Account: Nestor Reyes</p>
          </div>
        </figure>

        <figure className="paper-exhibit">
          <div className="case-paper">
            <div className="paper-card-top">
              <div>
                <span className="paper-role-eyebrow is-authentic">Retained copy</span>
                <h4>Garage service record</h4>
              </div>
              <span className="paper-role-pill is-authentic">Driver copy</span>
            </div>
            <dl>
              <div>
                <dt>Work</dt>
                <dd>Brake service</dd>
              </div>
              <div>
                <dt>Amount</dt>
                <dd>
                  <button
                    type="button"
                    className={
                      'exhibit-field' +
                      (picked.includes('copy') ? ' selected' : '') +
                      (linked && picked.includes('copy') ? ' linked' : '')
                    }
                    aria-pressed={picked.includes('copy')}
                    onClick={() => togglePick('copy')}
                  >
                    ₱1,200.00
                  </button>
                </dd>
              </div>
              <div>
                <dt>Plate</dt>
                <dd>TVN 642</dd>
              </div>
            </dl>
            <p className="paper-source-foot">Nestor’s retained copy · Office file</p>
          </div>
        </figure>

        <figure className="paper-exhibit">
          <div className="case-paper is-suspect-paper">
            <div className="paper-card-top">
              <div>
                <span className="paper-role-eyebrow is-suspect">Signed reconciliation</span>
                <h4>Posting authorization</h4>
              </div>
              <span className="paper-role-pill is-suspect">Signed: Cora</span>
            </div>
            <dl>
              <div>
                <dt>Approved total</dt>
                <dd>
                  <button
                    type="button"
                    className={
                      'exhibit-field' +
                      (picked.includes('recon') ? ' selected' : '') +
                      (linked && picked.includes('recon') ? ' linked is-flagged' : '')
                    }
                    aria-pressed={picked.includes('recon')}
                    onClick={() => togglePick('recon')}
                  >
                    ₱2,400.00
                  </button>
                </dd>
              </div>
              <div>
                <dt>Signed by</dt>
                <dd>Cora</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>Approved for posting</dd>
              </div>
            </dl>
            <p className="paper-source-foot">Job J-184 · Driver deductions</p>
          </div>
        </figure>
      </div>
    </section>
  )
}
