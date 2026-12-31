import { useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'

export function InvoiceAuditEvidence() {
  return (
    <section className="paper-layout" aria-label="Duplicate J-184 invoice comparison">
      <figure className="paper-exhibit">
        <figcaption>Quiapo slip (Nestor’s notebook)</figcaption>
        <div className="case-paper">
          <header>
            <strong>Tan &amp; Sons Auto Supply</strong>
            <span>Job J-184 · Fleet Q-09 (Quiapo)</span>
          </header>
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
        </div>
      </figure>
      <figure className="paper-exhibit">
        <figcaption>Binondo counter spike · Copy A</figcaption>
        <div className="case-paper">
          <header>
            <strong>Tan &amp; Sons Auto Supply</strong>
            <span>Job J-184 · Fleet B-14 (Binondo)</span>
          </header>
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
        </div>
      </figure>
      <figure className="paper-exhibit">
        <figcaption>Binondo stockroom dispatch log</figcaption>
        <div className="case-paper">
          <header>
            <strong>Stockroom release</strong>
            <span>Reference J-184</span>
          </header>
          <dl>
            <div>
              <dt>Units released</dt>
              <dd>1 set only</dd>
            </div>
            <div>
              <dt>Clerk</dt>
              <dd>Dante Sy</dd>
            </div>
            <div>
              <dt>Note</dt>
              <dd>Audit flagged by Ernie</dd>
            </div>
          </dl>
        </div>
      </figure>
    </section>
  )
}

export function TornStubEvidence({ tapControls = false }: { tapControls?: boolean }) {
  const [shift, setShift] = useState(2)
  const drag = useRef<{ x: number; start: number } | null>(null)
  const aligned = shift === 0
  const clamp = (n: number) => Math.max(-3, Math.min(3, n))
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
              onClick={() => setShift((s) => clamp(s - 1))}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              className="crease-status"
              onClick={() => setShift(0)}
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
              onClick={() => setShift((s) => clamp(s + 1))}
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

export function TwinLedgerEvidence() {
  return (
    <section className="paper-layout charges-layout" aria-label="Twin ledger comparison">
      <figure className="paper-exhibit">
        <figcaption>Shop receiving ledger (Dante Sy)</figcaption>
        <div className="case-paper">
          <header>
            <strong>Verified parts delivered</strong>
            <span>January 2025 · Batch J-184</span>
          </header>
          <dl>
            <div>
              <dt>Genuine brake sets</dt>
              <dd>8 sets · ₱9,600.00</dd>
            </div>
            <div>
              <dt>Verified by</dt>
              <dd>Dante Sy / Ernie Tan</dd>
            </div>
          </dl>
        </div>
      </figure>
      <figure className="paper-exhibit">
        <figcaption>Fleet disbursement ledger (Counting room)</figcaption>
        <div className="case-paper">
          <header>
            <strong>Fleet parts payouts</strong>
            <span>Signed by Marco Chua (M.C.)</span>
          </header>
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
                <td>Phantom duplicate J-184 slips</td>
                <td>₱18,400.00</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <th>Posted total</th>
                <td>₱28,000.00</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </figure>
    </section>
  )
}
