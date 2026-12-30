import { useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'

type Receipt = { source: string; serial: string }
const duplicates: Receipt[] = [
  { source: 'Stall duplicate A', serial: '013764' },
  { source: 'Stall duplicate B', serial: '013746' },
]

function ReceiptSlip({ source, serial, highlight }: Receipt & { highlight?: boolean }) {
  return (
    <figure className="paper-exhibit">
      <figcaption>{source}</figcaption>
      <div className={'receipt-slip' + (highlight ? ' receipt-match' : '')}>
        <header>
          <strong>Paresan ni Tess</strong>
          <span>Quiapo, Manila · Sales slip</span>
          <span>18 January 2025</span>
        </header>
        <div className="slip-serial">
          <span>Serial no.</span>
          <b>{serial}</b>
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
  const drag = useRef<{ x: number; start: number } | null>(null)
  const aligned = shift === 0
  const clamp = (n: number) => Math.max(-3, Math.min(3, n))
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
              setShift(clamp(d.start + Math.round((e.clientX - d.x) / 14)))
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
              <b>013764</b>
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
              onClick={() => setShift((s) => clamp(s - 1))}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              className="crease-status"
              onClick={() => setShift(0)}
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
              onClick={() => setShift((s) => clamp(s + 1))}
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
        />
      ))}
    </section>
  )
}

export function ChargeEvidence() {
  return (
    <section className="paper-layout charges-layout" aria-label="Repair records">
      <figure className="paper-exhibit">
        <figcaption>Original job card</figcaption>
        <div className="case-paper">
          <header>
            <strong>Garage service record</strong>
            <span>Job J-184 · TVN 642</span>
          </header>
          <dl>
            <div>
              <dt>Work</dt>
              <dd>Brake service</dd>
            </div>
            <div>
              <dt>Approved</dt>
              <dd>₱1,200.00</dd>
            </div>
            <div>
              <dt>Authorized by</dt>
              <dd>Ben (initials)</dd>
            </div>
          </dl>
        </div>
      </figure>
      <figure className="paper-exhibit">
        <figcaption>Driver deduction ledger</figcaption>
        <div className="case-paper">
          <header>
            <strong>Driver deductions</strong>
            <span>Account: Nestor Reyes</span>
          </header>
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
                <td>₱2,400.00</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </figure>
      <figure className="paper-exhibit">
        <figcaption>Nestor’s retained copy (office file)</figcaption>
        <div className="case-paper">
          <header>
            <strong>Garage service record</strong>
            <span>Driver copy · J-184</span>
          </header>
          <dl>
            <div>
              <dt>Work</dt>
              <dd>Brake service</dd>
            </div>
            <div>
              <dt>Amount</dt>
              <dd>₱1,200.00</dd>
            </div>
            <div>
              <dt>Plate</dt>
              <dd>TVN 642</dd>
            </div>
          </dl>
        </div>
      </figure>
      <figure className="paper-exhibit">
        <figcaption>Signed reconciliation</figcaption>
        <div className="case-paper">
          <header>
            <strong>Posting authorization</strong>
            <span>Job J-184 · Driver deductions</span>
          </header>
          <dl>
            <div>
              <dt>Approved total</dt>
              <dd>₱2,400.00</dd>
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
        </div>
      </figure>
    </section>
  )
}
