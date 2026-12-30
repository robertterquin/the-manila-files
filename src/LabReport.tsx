import { ArrowRight, Check, FlaskConical, Lock, AlertCircle } from 'lucide-react'
import { labReport } from './case/cast'
import { isSolved, type FileState } from './case/investigation'

export function LabReport({
  file,
  reducedGore,
  onOpenSync,
}: {
  file: FileState
  reducedGore: boolean
  onOpenSync?: () => void
}) {
  const unlocked = isSolved(file, 'sync')
  if (!unlocked) {
    return (
      <section className="lab-locked" aria-label="Forensic lab">
        <div className="lab-locked-head">
          <FlaskConical size={22} />
          <div>
            <div className="label">Medico-legal division · Pending</div>
            <h3>Dr. Ana Soriano’s report</h3>
          </div>
          <Lock size={18} />
        </div>
        <p>
          Dr. Soriano’s medico-legal evaluation pairs directly with the synchronized garage and
          street recordings. Reconcile the two camera clocks in Chapter 3 to open the report and
          compare both findings side by side.
        </p>
      </section>
    )
  }
  return (
    <section className="lab-report" aria-label="Dr. Ana Soriano medico-legal report">
      <div className="lab-header">
        <figure className="lab-portrait">
          <img src={labReport.photo} alt="Dr. Ana Soriano at the medico-legal desk" />
          <figcaption>
            <strong>{labReport.examiner}</strong>
            <span>Medical examiner</span>
          </figcaption>
        </figure>
        <div className="lab-summary">
          <div className="label">{labReport.title}</div>
          <h3>Post-mortem trauma evaluation</h3>
          <dl className="lab-meta">
            <div>
              <dt>Subject</dt>
              <dd>{labReport.victim}</dd>
            </div>
            <div>
              <dt>Estimated window</dt>
              <dd>{labReport.timeWindow}</dd>
            </div>
          </dl>
          <blockquote>
            <b>Clinical finding{reducedGore ? ' (Reduced gore summary)' : ''}</b>
            {reducedGore ? labReport.summaryReduced : labReport.summaryStandard}
          </blockquote>
        </div>
      </div>
      <div className="lab-columns">
        <div className="lab-box">
          <h4>
            <Check size={16} /> What the report establishes
          </h4>
          <ul>
            {labReport.establishes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="lab-box lab-limit">
          <h4>
            <AlertCircle size={16} /> What medical evidence cannot establish
          </h4>
          <ul>
            {labReport.cannotEstablish.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      {onOpenSync && (
        <button className="quiet" onClick={onOpenSync}>
          Compare with aligned camera timeline <ArrowRight size={16} />
        </button>
      )}
    </section>
  )
}
