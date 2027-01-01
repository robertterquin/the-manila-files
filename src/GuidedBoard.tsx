import { useState } from 'react'
import { ArrowRight, Check, HelpCircle, Lightbulb, Sparkles } from 'lucide-react'
import { sound } from './audio'

export type StoryStep = {
  id: string
  chapter: string
  title: string
  done: boolean
  active: boolean
}

export function StoryProgressStrip({ steps }: { steps: readonly StoryStep[] }) {
  return (
    <ol className="story-strip" aria-label="Case story progress">
      {steps.map((step) => (
        <li
          key={step.id}
          className={
            'story-step' +
            (step.done ? ' is-done' : step.active ? ' is-active' : ' is-upcoming')
          }
        >
          <span className="story-dot" aria-hidden="true">
            {step.done ? <Check size={12} /> : step.chapter}
          </span>
          <span className="story-copy">
            <small>{step.done ? 'Done' : step.active ? 'Now' : 'Next'}</small>
            <strong>{step.title}</strong>
          </span>
        </li>
      ))}
    </ol>
  )
}

export type NextLeadAction = {
  badge: string
  summary: string
  cta: string
  onAction: () => void
}

export function NextLeadHero({ lead }: { lead: NextLeadAction }) {
  return (
    <section className="next-lead-hero" aria-label="Recommended next step">
      <img src="./art/lia.webp" alt="Detective Lia Dizon" className="next-lead-avatar" />
      <div className="next-lead-body">
        <span className="next-lead-tag">
          <Sparkles size={12} /> {lead.badge}
        </span>
        <p>{lead.summary}</p>
      </div>
      <button type="button" className="primary next-lead-cta" onClick={lead.onAction}>
        {lead.cta} <ArrowRight size={16} />
      </button>
    </section>
  )
}

export function LiaHintToggle({
  hint,
  plainGoal,
}: {
  hint: string
  plainGoal?: string
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className="lia-hint-box">
      {plainGoal && (
        <p className="plain-goal">
          <Lightbulb size={15} />
          <span>{plainGoal}</span>
        </p>
      )}
      <button
        type="button"
        className={'lia-hint-btn' + (open ? ' is-open' : '')}
        aria-expanded={open}
        onClick={() => {
          sound('paper', true, 0.45)
          setOpen((v) => !v)
        }}
      >
        <HelpCircle size={15} />
        <span>{open ? 'Hide Det. Lia’s hint' : 'Stuck? Ask Det. Lia for a hint'}</span>
      </button>
      {open && (
        <div className="lia-hint-card" role="note" aria-label="Detective Lia hint">
          <img src="./art/lia.webp" alt="" />
          <div>
            <strong>Det. Lia · Plain hint (free)</strong>
            <p>{hint}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export type AccuseFindingGroup = {
  step: string
  title: string
  prompt: string
  options: readonly [string, string][]
}

export function GuidedFindings({
  groups,
  findings,
  onToggle,
}: {
  groups: readonly AccuseFindingGroup[]
  findings: readonly string[]
  onToggle: (id: string, checked: boolean) => void
}) {
  const completedSteps = groups.filter((g) =>
    g.options.some(([id]) => findings.includes(id)),
  ).length

  return (
    <fieldset className="findings guided-findings">
      <legend>
        Build your case ({findings.length}/3 evidence points · {completedSteps}/3 steps checked)
      </legend>
      <div className="guided-groups">
        {groups.map((group) => {
          const groupCount = group.options.filter(([id]) => findings.includes(id)).length
          return (
            <div
              key={group.step}
              className={
                'guided-group' +
                (groupCount === 1 ? ' is-ready' : groupCount > 1 ? ' is-warn' : '')
              }
            >
              <header className="guided-group-head">
                <span className="guided-step-badge">{group.step}</span>
                <div>
                  <strong>{group.title}</strong>
                  <small>{group.prompt}</small>
                </div>
                {groupCount === 1 && (
                  <span className="guided-step-ok" aria-hidden="true">
                    <Check size={13} />
                  </span>
                )}
              </header>
              <div className="guided-options">
                {group.options.map(([id, label]) => (
                  <label
                    key={id}
                    className={findings.includes(id) ? 'is-checked' : undefined}
                  >
                    <input
                      type="checkbox"
                      checked={findings.includes(id)}
                      onChange={(e) => onToggle(id, e.target.checked)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </fieldset>
  )
}
