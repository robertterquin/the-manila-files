import { AlertCircle, ArrowRight, Check, FlaskConical, Lock } from 'lucide-react'
import { intramurosLabReport } from './case/intramurosCast'
import { intramurosSolved, type IntramurosState } from './case/intramuros'

export function IntramurosLab({
  file,
  reducedGore,
  onOpenSync,
}: {
  file: IntramurosState
  reducedGore: boolean
  onOpenSync?: () => void
}) {
  if (!intramurosSolved(file, 'vaultSync')) {
    return (
      <section className="lab-locked" aria-label="Intramuros forensic lab">
        <div className="lab-locked-head">
          <FlaskConical size={22} />
          <div>
            <div className="label">Medico-legal division · Pending</div>
            <h3>Dr. Ana Soriano’s report (Case 03)</h3>
          </div>
          <Lock size={18} />
        </div>
        <p>
          Synchronize the stone courtyard and basement vault clocks in Chapter 3 to unlock Dr.
          Soriano’s trauma evaluation for Arturo Velasco.
        </p>
      </section>
    )
  }
  return (
    <section className="lab-report" aria-label="Dr. Ana Soriano Case 03 medico-legal report">
      <div className="lab-header">
        <figure className="lab-portrait">
          <img src={intramurosLabReport.photo} alt="Dr. Ana Soriano at the medico-legal desk" />
          <figcaption>
            <strong>{intramurosLabReport.examiner}</strong>
            <span>Medical examiner</span>
          </figcaption>
        </figure>
        <div className="lab-summary">
          <div className="label">{intramurosLabReport.title}</div>
          <h3>Basement vault trauma evaluation</h3>
          <dl className="lab-meta">
            <div>
              <dt>Subject</dt>
              <dd>{intramurosLabReport.victim}</dd>
            </div>
            <div>
              <dt>Estimated window</dt>
              <dd>{intramurosLabReport.timeWindow}</dd>
            </div>
          </dl>
          <blockquote>
            <b>Clinical finding{reducedGore ? ' (Reduced gore summary)' : ''}</b>
            {reducedGore ? intramurosLabReport.summaryReduced : intramurosLabReport.summaryStandard}
          </blockquote>
        </div>
      </div>
      <div className="lab-columns">
        <div className="lab-box">
          <h4>
            <Check size={16} /> What the report establishes
          </h4>
          <ul>
            {intramurosLabReport.establishes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="lab-box lab-limit">
          <h4>
            <AlertCircle size={16} /> What medical evidence cannot establish
          </h4>
          <ul>
            {intramurosLabReport.cannotEstablish.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      {onOpenSync && (
        <button type="button" className="quiet" onClick={onOpenSync}>
          Compare with aligned vault timeline <ArrowRight size={16} />
        </button>
      )}
    </section>
  )
}
