import { useState } from 'react'
import { ChargeEvidence, ReceiptEvidence } from './PaperEvidence'
import { TessInterview } from './TessInterview'
import { CameraReview } from './CameraReview'
import { aligned } from './case/camera'
import { ArrowRight, Check, Lock, Star } from 'lucide-react'
import {
  type FileState,
  type ActionId,
  actionIds,
  actionScene,
  available,
  canAccuse,
  isSolved,
  openAction,
  openLead,
  rudyDone,
  scoreFor,
  solveAction,
  stars,
  visit,
  accuse,
} from './case/investigation'
import { photos, sceneNames, scenes } from './case/terminal'

const actions: Record<
  ActionId,
  {
    title: string
    records: [string, string][]
    question: string
    options: [string, string][]
    feedback: string
  }
> = {
  receipt: {
    title: 'Match the receipt',
    records: [
      ['Recovered from the cab', 'Pink slip · 013764 · Pares + drink · ₱80'],
      ['Paresan ni Tess · duplicate', '013764 · Pares + drink · ₱80'],
      ['Other duplicate', '013746 · Pares + drink · ₱80'],
    ],
    question: 'What links the recovered slip to the stall?',
    options: [
      ['price', 'The price alone'],
      ['serial', 'Matching serial number and order'],
      ['time', 'An exact departure time printed on the slip'],
    ],
    feedback: 'Read the serial numbers. The receipt has no departure time.',
  },
  tess: {
    title: 'Interview Tess',
    records: [],
    question: 'Which detail can be checked against the recording to identify the diner?',
    options: [
      ['clock', 'Tess remembers the exact minute'],
      ['broth', 'Nestor’s order and request for extra broth'],
      ['companion', 'A passenger was with him'],
    ],
    feedback: 'Tess remembers the order and extra broth, but not an exact minute.',
  },
  street: {
    title: 'Compare street and counter records',
    records: [
      [
        'Rudy · follow-up',
        '“Si Migs ang kumuha ng private fare. Ayokong madamay kami.” — Migs took the private fare. I didn’t want us to get in trouble.',
      ],
    ],
    question: 'What does the comparison establish?',
    options: [
      ['nestor', 'Nestor drove the fare'],
      ['migs', 'Migs drove the fare and left before the later encounter'],
      ['rudy', 'The log alone identifies Rudy as driver'],
    ],
    feedback: 'Compare both channels at 12:08 and the handover at 12:19.',
  },
  charges: {
    title: 'Reconcile the repair charges',
    records: [
      ['Original job J-184 · Ben’s initials', 'One brake service · ₱1,200 · TVN 642'],
      ['Driver’s deductions ledger', 'J-184 · ₱1,200; J-184 · ₱1,200'],
      [
        'Retained slip from Nestor’s driver file',
        'J-184 · one service · ₱1,200. Recovered from his filed copy in the office.',
      ],
      ['Signed reconciliation · Cora', 'J-184 · ₱2,400 deducted · approved for posting.'],
      ['Luz · operator', 'Aware Nestor disputed the total. Ben authorized one service.'],
    ],
    question: 'What discrepancy explains the dispute?',
    options: [
      ['two', 'Two separate repairs were authorized'],
      ['duplicate', 'One job was charged twice in the signed reconciliation'],
      ['none', 'The deduction equals the original job'],
    ],
    feedback: 'Compare the job number, single original charge and posted total.',
  },
  sync: {
    title: 'Align the camera clocks',
    records: [],
    question: 'Which correction aligns both shared events?',
    options: [
      ['plus4', 'Add four minutes to the garage clock'],
      ['zero', 'Make no correction'],
      ['minus4', 'Subtract four minutes from the garage clock'],
    ],
    feedback: 'The garage clock is ahead at both shared events.',
  },
}

type Props = {
  file: FileState
  write: (file: FileState) => void
  translation: boolean
  paused: boolean
}
export function InvestigationDesk({ file: f, write, translation, paused }: Props) {
  const [wrong, setWrong] = useState(false)
  const [offset, setOffset] = useState(0)
  const [suspect, setSuspect] = useState('')
  const [findings, setFindings] = useState<string[]>([])
  const hub = () => write({ ...f, stage: 'hub' })
  if (f.stage === 'action' && f.action) {
    const a = actions[f.action]
    return (
      <article
        className={
          f.action === 'receipt' ||
          f.action === 'charges' ||
          f.action === 'tess' ||
          f.action === 'street' ||
          f.action === 'sync'
            ? 'desk exhibit-desk'
            : 'desk compact'
        }
      >
        <div className="body">
          <div className="label">Case 01 / Evidence review</div>
          <h2>{a.title}</h2>
          {f.action === 'receipt' && <ReceiptEvidence />}
          {f.action === 'charges' && <ChargeEvidence />}
          {f.action === 'tess' && <TessInterview translation={translation} />}
          {(f.action === 'street' || f.action === 'sync') && (
            <CameraReview mode={f.action} paused={paused} offset={offset} onOffset={setOffset} />
          )}
          {(f.action === 'receipt' || f.action === 'tess'
            ? []
            : f.action === 'charges'
              ? a.records.slice(-1)
              : a.records
          ).map(([title, value]) => (
            <blockquote key={title}>
              <b>{title}</b>
              {value}
            </blockquote>
          ))}
          <p>{a.question}</p>
          {f.action === 'sync' ? (
            <button
              className="primary"
              onClick={() => {
                if (!aligned(offset)) {
                  setWrong(true)
                  return
                }
                write(solveAction(f, 'minus4'))
              }}
            >
              Verify clock alignment <ArrowRight size={16} />
            </button>
          ) : (
            a.options.map(([id, label]) => (
              <button
                key={id}
                className="choice row"
                onClick={() => {
                  const next = solveAction(f, id)
                  setWrong(next === f)
                  if (next !== f) write(next)
                }}
              >
                {label}
                <ArrowRight size={16} />
              </button>
            ))
          )}
          <p className="fine" role={f.action === 'sync' ? undefined : 'status'} aria-live="polite">
            {wrong ? a.feedback : 'Retries and reviews are free.'}
          </p>
          <button className="quiet" onClick={hub}>
            Return to case board
          </button>
        </div>
      </article>
    )
  }
  if (f.stage === 'accuse')
    return (
      <article className="desk compact">
        <div className="body">
          <div className="label">Case 01 / Final assessment</div>
          <h2>Submit your findings</h2>
          <p>
            Identify the person responsible and choose exactly three findings supported by the
            evidence.
          </p>
          {(
            [
              ['Migs', 'Relief driver'],
              ['Cora', 'Garage cashier'],
              ['Ben', 'Foreman'],
              ['Luz', 'Operator'],
            ] as const
          ).map(([name, role]) => (
            <button
              key={name}
              aria-label={name}
              className="choice row"
              aria-pressed={suspect === name.toLowerCase()}
              onClick={() => setSuspect(name.toLowerCase())}
            >
              <span className="suspect-name">
                <strong>{name}</strong>
                <small>{role}</small>
              </span>
              {suspect === name.toLowerCase() && <Check />}
            </button>
          ))}
          <fieldset className="findings">
            <legend>Supporting findings ({findings.length}/3 selected)</legend>
            {(
              [
                ['fare', 'Migs left after the unauthorized fare'],
                ['log', 'The dispatch log alone names the driver'],
                ['identity', 'Both camera events align; passage review identifies the same person'],
                ['repairs', 'Two separate repairs appear on the original job card'],
                ['motive', 'The signed reconciliation charged one job twice'],
                ['clock', 'The garage clock already agrees with the street clock'],
              ] as const
            ).map(([id, label]) => (
              <label key={id}>
                <input
                  type="checkbox"
                  checked={findings.includes(id)}
                  onChange={(e) =>
                    setFindings((old) =>
                      e.target.checked ? [...old, id] : old.filter((v) => v !== id),
                    )
                  }
                />
                {label}
              </label>
            ))}
          </fieldset>
          <button
            className="primary"
            disabled={!suspect}
            onClick={() => {
              const next = accuse(f, suspect, findings)
              setWrong(next === f)
              if (next !== f) write(next)
            }}
          >
            Submit assessment <ArrowRight />
          </button>
          {wrong && (
            <p role="status">
              The assessment is not supported by all three findings. Review the exit, passage
              identification and reconciliation before trying again.
            </p>
          )}
          <button className="quiet" onClick={hub}>
            Review evidence
          </button>
        </div>
      </article>
    )
  if (f.stage === 'ending')
    return (
      <article className="desk ending-desk">
        <figure className="ending-scene">
          <img
            src="./art/ending.webp"
            alt="Drivers quietly collect Nestor’s notebook at the jeepney terminal at sunrise"
          />
          <figcaption>Quiapo · After the investigation</figcaption>
        </figure>
        <div className="body">
          <div className="label">Case 01 / Closed</div>
          <h2>Huling Biyahe</h2>
          <blockquote>
            <b>Det. Lia Dizon</b>“May sagot na ang pamilya ni Nestor.”
            {translation && <em>Nestor’s family finally has an answer.</em>}
          </blockquote>
          <p>
            The case file identifies Cora and the duplicate repair deductions. The unauthorized fare
            is a separate matter. The findings are forwarded for further legal proceedings.
          </p>
          <section className="closure-findings" aria-label="Filed findings">
            <h3>Filed findings</h3>
            <ul>
              <li>
                <Check size={16} /> Migs’s departure separated from the later encounter.
              </li>
              <li>
                <Check size={16} /> Camera clocks reconciled and the analyst's identity finding
                recorded.
              </li>
              <li>
                <Check size={16} /> Duplicate repair charge traced to the signed reconciliation.
              </li>
            </ul>
          </section>
          <blockquote>
            <b>Follow-up lead</b>
            As the drivers collect Nestor’s notebook, Lia notices another operator has used the same
            job number. A lead for another case.
          </blockquote>
          <button className="primary" onClick={hub}>
            Review case file <ArrowRight />
          </button>
        </div>
      </article>
    )
  return (
    <article className="desk case-board">
      <div className="body">
        <div className="label">Case 01 / {f.closed ? 'Closed' : 'Quiapo'}</div>
        <h2>Investigation board</h2>
        <div className="chapter-grid">
          {scenes.map((scene, i) => {
            const locked = !available(f, scene),
              completed = scoreFor(f, scene) > 0
            const relevant = actionIds.filter((id) => actionScene[id] === scene)
            return (
              <section className="location-card" key={scene}>
                <img src={photos[scene]} alt="" loading="lazy" />
                <div className="location-info">
                  <div className="label">Chapter {Math.floor(i / 2) + 1}</div>
                  <h3>{sceneNames[scene]}</h3>
                  <button
                    className="choice row"
                    disabled={locked}
                    onClick={() => write(visit(f, scene))}
                  >
                    {locked ? 'Locked' : completed ? 'Replay search' : 'Search scene'}
                    {locked ? (
                      <Lock size={16} />
                    ) : completed ? (
                      <Check size={16} />
                    ) : (
                      <ArrowRight size={16} />
                    )}
                  </button>
                  {scene === 'terminal' && (
                    <button
                      className="choice row"
                      disabled={!completed || (!f.unlocked && stars(f) < 1)}
                      onClick={() => write(openLead(f))}
                    >
                      {rudyDone(f) ? 'Review Rudy' : 'Check dispatch record'}
                      {f.unlocked ? (
                        <Check size={16} />
                      ) : (
                        <span>
                          1 <Star size={15} />
                        </span>
                      )}
                    </button>
                  )}
                  {relevant.map((id) => (
                    <button
                      className="choice row"
                      key={id}
                      disabled={!completed || (!f.paid?.includes(id) && stars(f) < 1)}
                      onClick={() => write(openAction(f, id))}
                    >
                      {actions[id].title}
                      {isSolved(f, id) ? (
                        <Check size={16} />
                      ) : f.paid?.includes(id) ? (
                        <ArrowRight size={16} />
                      ) : (
                        <span>
                          1 <Star size={15} />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
        <button
          className="primary"
          disabled={!canAccuse(f)}
          onClick={() => write({ ...f, stage: f.closed ? 'ending' : 'accuse' })}
        >
          {f.closed ? 'Review conclusion' : 'Submit final assessment'} <ArrowRight />
        </button>
        {!canAccuse(f) && (
          <p className="fine">
            Complete the searches and evidence reviews to unlock the final assessment.
          </p>
        )}
      </div>
    </article>
  )
}
