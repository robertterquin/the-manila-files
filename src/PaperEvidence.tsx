type Receipt = { source: string; serial: string }
const receipts: Receipt[] = [
  { source: 'Recovered from driver’s cab', serial: '013764' },
  { source: 'Stall duplicate A', serial: '013764' },
  { source: 'Stall duplicate B', serial: '013746' },
]

function ReceiptSlip({ source, serial }: Receipt) {
  return (
    <figure className="paper-exhibit">
      <figcaption>{source}</figcaption>
      <div className="receipt-slip">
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

export function ReceiptEvidence() {
  return (
    <section className="paper-layout" aria-label="Recovered receipt and comparison slips">
      {receipts.map((receipt) => (
        <ReceiptSlip key={receipt.source} {...receipt} />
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
