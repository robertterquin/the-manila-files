import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, FileSearch, MessageSquare, NotebookPen } from 'lucide-react'
import { sound } from './audio'

export function AuditWorkbench({
  step1Label = 'Compare papers',
  step2Label,
  peekLabel = 'View papers',
  unverifiedPrompt = 'Question the witness below, or peek back at the documents anytime.',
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
  peekLabel?: string
  unverifiedPrompt?: string
  linked?: boolean
  linkedSummary?: string
  exhibits: (goToStep2: () => void) => ReactNode
  interview: ReactNode
  finding: ReactNode
  soundOn?: boolean
  sfxVolume?: number
}) {
  const [step, setStep] = useState<1 | 2>(1)
  const baseId = useId()
  const tab1Ref = useRef<HTMLButtonElement>(null)
  const tab2Ref = useRef<HTMLButtonElement>(null)
  const tab1Id = `${baseId}-tab-1`
  const tab2Id = `${baseId}-tab-2`
  const panel1Id = `${baseId}-panel-1`
  const panel2Id = `${baseId}-panel-2`

  function switchStep(next: 1 | 2) {
    if (next === step) return
    sound('paper', soundOn, sfxVolume * 0.55)
    setStep(next)
  }

  function onTabKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') {
      return
    }
    e.preventDefault()
    const next: 1 | 2 =
      e.key === 'Home' ? 1 : e.key === 'End' ? 2 : step === 1 ? 2 : 1
    switchStep(next)
    ;(next === 1 ? tab1Ref : tab2Ref).current?.focus()
  }

  return (
    <div className="audit-workbench">
      <div
        className="audit-stepper"
        role="tablist"
        aria-label="Evidence audit steps"
        onKeyDown={onTabKeyDown}
      >
        <button
          ref={tab1Ref}
          id={tab1Id}
          type="button"
          role="tab"
          tabIndex={step === 1 ? 0 : -1}
          aria-selected={step === 1}
          aria-controls={panel1Id}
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
          ref={tab2Ref}
          id={tab2Id}
          type="button"
          role="tab"
          tabIndex={step === 2 ? 0 : -1}
          aria-selected={step === 2}
          aria-controls={panel2Id}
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

      <div
        id={panel1Id}
        className="audit-pane"
        role="tabpanel"
        aria-labelledby={tab1Id}
        hidden={step !== 1}
      >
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

      <div
        id={panel2Id}
        className="audit-pane"
        role="tabpanel"
        aria-labelledby={tab2Id}
        hidden={step !== 2}
      >
        <div className={'audit-peek-bar' + (linked ? ' is-verified' : '')}>
          <span>
            {linked && linkedSummary ? (
              <>
                <strong>Step 1 verified:</strong> {linkedSummary}
              </>
            ) : (
              <>
                <strong>Step 2:</strong> {unverifiedPrompt}
              </>
            )}
          </span>
          <div className="audit-peek-actions">
            <button
              type="button"
              className="audit-peek-btn is-notes"
              onClick={() => window.dispatchEvent(new Event('manila:open-notes'))}
            >
              <NotebookPen size={13} /> Check notes
            </button>
            <button
              type="button"
              className="audit-peek-btn"
              onClick={() => switchStep(1)}
            >
              <ArrowLeft size={13} /> {peekLabel}
            </button>
          </div>
        </div>
        {interview}
        <section className="audit-finding-card" aria-label="Case finding">
          {finding}
        </section>
      </div>
    </div>
  )
}
