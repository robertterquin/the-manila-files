import { useState } from 'react'
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  LayoutGrid,
  Lightbulb,
  Lock,
  NotebookPen,
  Sparkles,
} from 'lucide-react'
import { sound } from './audio'

export type BoardMode = 'story' | 'full'
export const boardModeKey = 'manila-board-mode'

export function useBoardMode(): [BoardMode, (next: BoardMode) => void] {
  const [mode, setModeState] = useState<BoardMode>(() => {
    try {
      return window.localStorage.getItem(boardModeKey) === 'full' ? 'full' : 'story'
    } catch {
      return 'story'
    }
  })

  function setMode(next: BoardMode) {
    setModeState(next)
    try {
      window.localStorage.setItem(boardModeKey, next)
    } catch {
      // Ignore storage quota or privacy-mode errors.
    }
  }

  return [mode, setMode]
}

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
          aria-current={step.active ? 'step' : undefined}
          className={
            'story-step' +
            (step.done ? ' is-done' : step.active ? ' is-active' : ' is-upcoming')
          }
        >
          <span className="story-dot" aria-hidden="true">
            {step.done ? <Check size={12} /> : step.active ? step.chapter : <Lock size={11} />}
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
  title?: string
  location?: string
  photo?: string
  recap?: string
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

export function StoryFocusCard({
  lead,
  onOpenFullBoard,
  fullBoardHint = 'All scenes, Evidence, Lab, Suspects & Bonus',
}: {
  lead: NextLeadAction
  onOpenFullBoard: () => void
  fullBoardHint?: string
}) {
  return (
    <div className="story-focus-wrap">
      <section className="story-focus-card" aria-label="Current case step">
        <div className="story-focus-body">
          <div className="story-focus-head">
            <div>
              {lead.location && <small className="story-focus-loc">{lead.location}</small>}
              {lead.title && <h3>{lead.title}</h3>}
            </div>
            <span className="story-focus-badge rubber-stamp is-district">
              <Sparkles size={11} aria-hidden="true" /> {lead.badge}
            </span>
          </div>
          <div className="story-focus-recap">
            <img src="./art/lia.webp" alt="Detective Lia Dizon" className="story-focus-avatar" />
            <div>
              <strong>What we know so far</strong>
              <p>{lead.recap ?? lead.summary}</p>
              {lead.recap && lead.recap !== lead.summary && (
                <p className="story-focus-task">{lead.summary}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            className="primary story-focus-cta"
            onClick={() => {
              sound('paper', true, 0.45)
              lead.onAction()
            }}
          >
            <span>{lead.cta}</span>
            <ArrowRight size={17} />
          </button>
        </div>
        <figure className="story-focus-media photo-print">
          <span className="tape-strip" aria-hidden="true" />
          <img src={lead.photo ?? './art/lia.webp'} alt="" />
          <figcaption className="story-print-caption">
            <span>EXH · ACTIVE LEAD</span>
            <span>{lead.location ?? 'Manila Precinct'}</span>
          </figcaption>
        </figure>
      </section>

      <button
        type="button"
        className="board-mode-toggle"
        aria-expanded="false"
        onClick={() => {
          sound('paper', true, 0.45)
          onOpenFullBoard()
        }}
      >
        <LayoutGrid size={15} />
        <span>
          <strong>Open full case board</strong>
          <small>{fullBoardHint}</small>
        </span>
        <ChevronDown size={16} />
      </button>
    </div>
  )
}

export function FullBoardBar({ onReturnStory }: { onReturnStory: () => void }) {
  return (
    <div className="full-board-bar">
      <span>Showing full detective board (all scenes, tabs &amp; bonus stages)</span>
      <button
        type="button"
        className="full-board-back"
        onClick={() => {
          sound('paper', true, 0.45)
          onReturnStory()
        }}
      >
        <ChevronUp size={14} />
        Simple Story View
      </button>
    </div>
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
      <div className="guided-notes-row">
        <button
          type="button"
          className="guided-notes-btn"
          onClick={() => window.dispatchEvent(new Event('manila:open-notes'))}
        >
          <NotebookPen size={14} /> Check notes &amp; verified clues
        </button>
      </div>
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
