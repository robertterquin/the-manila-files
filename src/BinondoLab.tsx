import { AlertCircle, ArrowRight, Check, FlaskConical, Lock } from 'lucide-react'
import { binondoLabReport } from './case/binondoCast'
import { binondoSolved, type BinondoState } from './case/binondo'

export function BinondoLab({
  file,
  reducedGore,
  onOpenSync,
}: {
  file: BinondoState
  reducedGore: boolean
  onOpenSync?: () => void
}) {
  if (!binondoSolved(file, 'alleySync')) {
    return (
      <section className="lab-locked" aria-label="Binondo forensic lab">
        <div className="lab-locked-head">
          <FlaskConical size={22} />
          <div>
            <div className="label">Medico-legal division · Pending</div>
            <h3>Dr. Ana Soriano’s report (Case 02)</h3>
          </div>
          <Lock size={18} />
        </div>
        <p>
          Synchronize the Estero loading alley and counting-room back corridor clocks in Chapter 3
          to unlock Dr. Soriano’s trauma evaluation for Ernie Tan.
        </p>
      </section>
    )
  }
  return (
    <section className="lab-report" aria-label="Dr. Ana Soriano Case 02 medico-legal report">
      <div className="lab-header">
        <figure className="lab-portrait">
          <img src={binondoLabReport.photo} alt="Dr. Ana Soriano at the medico-legal desk" />
          <figcaption>
            <strong>{binondoLabReport.examiner}</strong>
            <span>Medical examiner</span>
          </figcaption>
        </figure>
        <div className="lab-summary">
          <div className="label">{binondoLabReport.title}</div>
          <h3>Stockroom trauma evaluation</h3>
          <dl className="lab-meta">
            <div>
              <dt>Subject</dt>
              <dd>{binondoLabReport.victim}</dd>
            </div>
            <div>
              <dt>Estimated window</dt>
              <dd>{binondoLabReport.timeWindow}</dd>
            </div>
          </dl>
          <blockquote>
            <b>Clinical finding{reducedGore ? ' (Reduced gore summary)' : ''}</b>
            {reducedGore ? binondoLabReport.summaryReduced : binondoLabReport.summaryStandard}
          </blockquote>
        </div>
      </div>
      <div className="lab-columns">
        <div className="lab-box">
          <h4>
            <Check size={16} /> What the report establishes
          </h4>
          <ul>
            {binondoLabReport.establishes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="lab-box lab-limit">
          <h4>
            <AlertCircle size={16} /> What medical evidence cannot establish
          </h4>
          <ul>
            {binondoLabReport.cannotEstablish.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      {onOpenSync && (
        <button type="button" className="quiet" onClick={onOpenSync}>
          Compare with aligned corridor timeline <ArrowRight size={16} />
        </button>
      )}
    </section>
  )
}
