import { AlertCircle, ArrowRight, Check, FlaskConical, Lock } from 'lucide-react'
import { tondoLabReport } from './case/tondoCast'
import { tondoSolved, type TondoState } from './case/tondo'

export function TondoLab({
  file,
  reducedGore,
  onOpenSync,
}: {
  file: TondoState
  reducedGore: boolean
  onOpenSync?: () => void
}) {
  if (!tondoSolved(file, 'berthSync')) {
    return (
      <section className="lab-locked" aria-label="Tondo Pier 14 forensic lab">
        <div className="lab-locked-head">
          <FlaskConical size={22} />
          <div>
            <div className="label">Medico-legal division · Pending</div>
            <h3>Dr. Ana Soriano’s report (Case 04)</h3>
          </div>
          <Lock size={18} />
        </div>
        <p>
          Synchronize the container apron and Berth 4 catwalk clocks in Chapter 3 to unlock Dr.
          Soriano’s trauma evaluation for Capt. Danilo Magsaysay.
        </p>
      </section>
    )
  }
  return (
    <section className="lab-report" aria-label="Dr. Ana Soriano Case 04 medico-legal report">
      <div className="lab-header">
        <figure className="lab-portrait">
          <img src={tondoLabReport.photo} alt="Dr. Ana Soriano at the medico-legal desk" />
          <figcaption>
            <strong>{tondoLabReport.examiner}</strong>
            <span>Medical examiner</span>
          </figcaption>
        </figure>
        <div className="lab-summary">
          <div className="label">{tondoLabReport.title}</div>
          <h3>Berth 4 apron trauma evaluation</h3>
          <dl className="lab-meta">
            <div>
              <dt>Subject</dt>
              <dd>{tondoLabReport.victim}</dd>
            </div>
            <div>
              <dt>Estimated window</dt>
              <dd>{tondoLabReport.timeWindow}</dd>
            </div>
          </dl>
          <blockquote>
            <b>Clinical finding{reducedGore ? ' (Reduced gore summary)' : ''}</b>
            {reducedGore ? tondoLabReport.summaryReduced : tondoLabReport.summaryStandard}
          </blockquote>
        </div>
      </div>
      <div className="lab-columns">
        <div className="lab-box">
          <h4>
            <Check size={16} /> What the report establishes
          </h4>
          <ul>
            {tondoLabReport.establishes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="lab-box lab-limit">
          <h4>
            <AlertCircle size={16} /> What medical evidence cannot establish
          </h4>
          <ul>
            {tondoLabReport.cannotEstablish.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      {onOpenSync && (
        <button type="button" className="quiet" onClick={onOpenSync}>
          Compare with aligned Berth 4 timeline <ArrowRight size={16} />
        </button>
      )}
    </section>
  )
}
