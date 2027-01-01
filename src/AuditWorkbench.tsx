import { useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, FileSearch, MessageSquare } from 'lucide-react'
import { sound } from './audio'

export function AuditWorkbench({
  step1Label = 'Compare papers',
  step2Label,
  linked = false,
  linkedSummary,
  exhibits,
  interview,
  finding,
  soundOn = true,
  sfxVolume = 0.8,
}: {
  step1Label?: string
  step2Label: string
  linked?: boolean
  linkedSummary?: string
  exhibits: (goToStep2: () => void) => ReactNode
  interview: ReactNode
  finding: ReactNode
  soundOn?: boolean
  sfxVolume?: number
}) {
  const [step, setStep] = useState<1 | 2>(1)

  function switchStep(next: 1 | 2) {
    if (next === step) return
    sound('paper', soundOn, sfxVolume * 0.55)
    setStep(next)
  }

  return (
    <div className="audit-workbench">
      <div className="audit-stepper" role="tablist" aria-label="Evidence audit steps">
        <button
          type="button"
          role="tab"
          aria-selected={step === 1}
          className={'audit-step-btn' + (step === 1 ? ' is-active' : '') + (linked ? ' is-done' : '')}
          onClick={() => switchStep(1)}
        >
          <span className="audit-step-num" aria-hidden="true">
            {linked ? <Check size={12} /> : '1'}
          </span>
          <FileSearch size={14} aria-hidden="true" />
          <span>{step1Label}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={step === 2}
          className={'audit-step-btn' + (step === 2 ? ' is-active' : '')}
          onClick={() => switchStep(2)}
        >
          <span className="audit-step-num" aria-hidden="true">
            2
          </span>
          <MessageSquare size={14} aria-hidden="true" />
          <span>{step2Label}</span>
        </button>
      </div>

      {step === 1 ? (
        <div className="audit-pane" role="tabpanel" aria-label={step1Label}>
          {exhibits(() => switchStep(2))}
          {!linked && (
            <div className="audit-step-foot">
              <button
                type="button"
                className="audit-skip-btn"
                onClick={() => switchStep(2)}
              >
                Continue to Step 2: {step2Label} <ArrowRight size={15} />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="audit-pane" role="tabpanel" aria-label={step2Label}>
          <div className={'audit-peek-bar' + (linked ? ' is-verified' : '')}>
            <span>
              {linked && linkedSummary ? (
                <>
                  <strong>Step 1 verified:</strong> {linkedSummary}
                </>
              ) : (
                <>
                  <strong>Step 2:</strong> Question the witness below, or peek back at the documents anytime.
                </>
              )}
            </span>
            <button
              type="button"
              className="audit-peek-btn"
              onClick={() => switchStep(1)}
            >
              <ArrowLeft size={13} /> View papers
            </button>
          </div>
          {interview}
          <section className="audit-finding-card" aria-label="Case finding">
            {finding}
          </section>
        </div>
      )}
    </div>
  )
}
