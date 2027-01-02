import { useState } from 'react'
import { ChargeEvidence, ReceiptEvidence } from './PaperEvidence'
import { AuditWorkbench } from './AuditWorkbench'
import { TessInterview } from './TessInterview'
import { MigsInterview } from './MigsInterview'
import { GarageInterviews } from './GarageInterviews'
import { CameraReview } from './CameraReview'
import { LabReport } from './LabReport'
import { EvidenceJournalView, SuspectsBoardView } from './CaseBoardViews'
import { aligned } from './case/camera'
import {
  ArrowRight,
  Check,
  FileText,
  FlaskConical,
  FolderOpen,
  Lock,
  Star,
  Users,
} from 'lucide-react'
import {
  type FileState,
  type ActionId,
  actionIds,
  actionScene,
  available,
  bonusAvailable,
  bonusScoreFor,
  canAccuse,
  earnedStars,
  isSolved,
  markLabReviewed,
  openAction,
  openBonus,
  openLead,
  reopenForReview,
  rudyDone,
  scoreFor,
  setEpilogueStep,
  solveAction,
  stars,
  visit,
  accuse,
} from './case/investigation'
import { bonusIds, bonusMastery, bonusMeta, maxMasteryStars } from './case/bonus'
import { diagnoseAccusation, suspects } from './case/cast'
import {
  quiapoAccuseGroups,
  quiapoActionGuides,
  quiapoNextLead,
  quiapoStorySteps,
} from './case/guided'
import {
  FullBoardBar,
  GuidedFindings,
  LiaHintToggle,
  NextLeadHero,
  StoryFocusCard,
  StoryProgressStrip,
  useBoardMode,
} from './GuidedBoard'
import { mastery } from './case/search'
import { photos, sceneNames, scenes } from './case/terminal'

const actions: Record<
  ActionId,
  {
    title: string
    question: string
    options: [string, string][]
    feedback: string
  }
> = {
  receipt: {
    title: 'Match the receipt',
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
    question: 'Which correction aligns both shared events?',
    options: [
      ['plus4', 'Add four minutes to the garage clock'],
      ['zero', 'Make no correction'],
      ['minus4', 'Subtract four minutes from the garage clock'],
    ],
    feedback: 'The garage clock is ahead at both shared events.',
  },
}

type HubTab = 'scenes' | 'evidence' | 'lab' | 'suspects'

type Props = {
  file: FileState
  write: (file: FileState) => void
  translation: boolean
  reducedGore?: boolean
  tapControls?: boolean
  still?: boolean
  soundOn?: boolean
  sfxVolume?: number
  onOpenCase2?: () => void
  paused: boolean
}
export function InvestigationDesk({
  file: f,
  write,
  translation,
  reducedGore = false,
  tapControls = false,
  still = false,
  soundOn = true,
  sfxVolume = 0.8,
  onOpenCase2,
  paused,
}: Props) {
  const [wrong, setWrong] = useState(false)
  const [offset, setOffset] = useState(0)
  const [suspect, setSuspect] = useState('')
  const [findings, setFindings] = useState<string[]>([])
  const [chargesLinked, setChargesLinked] = useState(false)
  const [streetMarked, setStreetMarked] = useState(false)
  const [tab, setTab] = useState<HubTab>('scenes')
  const [boardMode, setBoardMode] = useBoardMode()
  const hub = () => write({ ...f, stage: 'hub' })

  if (f.stage === 'action' && f.action) {
    const a = actions[f.action]
    const findingBlock = (
      <>
        <LiaHintToggle
          key={f.action}
          plainGoal={quiapoActionGuides[f.action].plainGoal}
          hint={quiapoActionGuides[f.action].hint}
        />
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
      </>
    )
    const isTwoStep = f.action === 'charges' || f.action === 'street'
    return (
      <article className="desk exhibit-desk">
        <div className="body">
          <div className="label">Case 01 / Evidence review</div>
          <h2>{a.title}</h2>
          {f.action === 'receipt' && <ReceiptEvidence tapControls={tapControls} />}
          {f.action === 'charges' && (
            <AuditWorkbench
              key="charges"
              step1Label="Compare repair records"
              step2Label="Question staff & answer"
              linked={chargesLinked}
              linkedSummary="Single ₱1,200 brake job J-184 was double-billed as ₱2,400 under Cora’s signature."
              soundOn={soundOn}
              sfxVolume={sfxVolume}
              exhibits={(goStep2) => (
                <ChargeEvidence onLinkedChange={setChargesLinked} onContinue={goStep2} />
              )}
              interview={
                <GarageInterviews file={f} write={write} translation={translation} still={still} />
              }
              finding={findingBlock}
            />
          )}
          {f.action === 'tess' && (
            <TessInterview file={f} write={write} translation={translation} still={still} />
          )}
          {f.action === 'street' && (
            <AuditWorkbench
              key="street"
              step1Label="Mark 2 CCTV frames"
              step2Label="Question Migs & answer"
              peekLabel="View CCTV"
              unverifiedPrompt="Question Migs below, or peek back at the CCTV frames anytime."
              linked={streetMarked}
              linkedSummary="TVN 642 left at 12:08 AM and Migs returned it on foot at 12:19 AM."
              soundOn={soundOn}
              sfxVolume={sfxVolume}
              exhibits={(goStep2) => (
                <CameraReview
                  key="street"
                  mode="street"
                  paused={paused}
                  offset={offset}
                  onOffset={(next) => {
                    setOffset(next)
                    setWrong(false)
                  }}
                  onMarkedComplete={setStreetMarked}
                  onContinue={goStep2}
                />
              )}
              interview={
                <MigsInterview file={f} write={write} translation={translation} still={still} />
              }
              finding={findingBlock}
            />
          )}
          {f.action === 'sync' && (
            <>
              <CameraReview
                key="sync"
                mode="sync"
                paused={paused}
                offset={offset}
                onOffset={(next) => {
                  setOffset(next)
                  setWrong(false)
                }}
              />
              {aligned(offset) && (
                <div className="lab-unlock-note">
                  <FlaskConical size={18} />
                  <div>
                    <strong>Synchronized timeline ready · Dr. Ana Soriano’s report unlocked</strong>
                    <span>
                      Verify the clock alignment below to log the timeline and inspect the full
                      medico-legal report in the Lab tab.
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
          {!isTwoStep && findingBlock}
          <button className="quiet" onClick={hub}>
            Return to case board
          </button>
        </div>
      </article>
    )
  }

  if (f.stage === 'accuse') {
    const feedback = wrong ? diagnoseAccusation(suspect, findings) : null
    return (
      <article className="desk compact accuse-desk">
        <div className="body">
          <div className="label">Case 01 / Final assessment</div>
          <h2>Submit your findings</h2>
          <p>
            Identify the person responsible from all five suspects and choose exactly three findings
            supported by the evidence.
          </p>
          {suspects.map((s) => (
            <button
              key={s.id}
              aria-label={s.shortName}
              className="choice row suspect-choice"
              aria-pressed={suspect === s.id}
              onClick={() => {
                setSuspect(s.id)
                setWrong(false)
              }}
            >
              <span className="suspect-row">
                <img src={s.photo} alt="" />
                <span className="suspect-name">
                  <strong>{s.name}</strong>
                  <small>{s.role}</small>
                </span>
              </span>
              {suspect === s.id && <Check />}
            </button>
          ))}
          <GuidedFindings
            groups={quiapoAccuseGroups}
            findings={findings}
            onToggle={(id, checked) => {
              setWrong(false)
              setFindings((old) => (checked ? [...old, id] : old.filter((v) => v !== id)))
            }}
          />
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
          {feedback && (
            <div className="lia-followup" role="status">
              <div className="lia-followup-head">
                <img src="./art/lia.webp" alt="Detective Lia Dizon" />
                <div>
                  <b>Det. Lia Dizon · Follow-up</b>
                  <p className="lia-status">
                    The assessment is not supported by all three findings.
                  </p>
                </div>
              </div>
              <blockquote>
                “{feedback.liaTaglish}”
                {translation && <em>{feedback.liaEnglish}</em>}
              </blockquote>
              <button
                type="button"
                className="choice row"
                onClick={() => write(reopenForReview(f, feedback.reopenAction))}
              >
                <span>{feedback.reopenLabel} (free)</span>
                <ArrowRight size={16} />
              </button>
            </div>
          )}
          <button className="quiet" onClick={hub}>
            Review evidence
          </button>
        </div>
      </article>
    )
  }

  if (f.stage === 'ending') {
    const epilogueStep = f.epilogueStep ?? 0
    return (
      <article className="desk ending-desk">
        <figure className="ending-scene">
          <img
            src="./art/ending.webp"
            alt="Drivers quietly collect Nestor’s notebook at the jeepney terminal at sunrise"
          />
          <span className="closed-stamp" aria-hidden="true">
            CASE CLOSED
          </span>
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
            The case file identifies Cora Lim and the duplicate J-184 repair deductions. Migs
            Rivera’s unauthorized fare is recorded as a separate administrative matter. The findings
            are forwarded for legal proceedings.
          </p>
          <section className="closure-findings" aria-label="Filed findings">
            <h3>Filed findings</h3>
            <ul>
              <li>
                <Check size={16} /> Migs Rivera’s 12:19 AM departure separated from the later
                passage encounter.
              </li>
              <li>
                <Check size={16} /> Camera clocks reconciled (−4 min), Dr. Soriano’s lab report
                paired, and Cora Lim’s passage entry recorded.
              </li>
              <li>
                <Check size={16} /> Duplicate J-184 repair deduction traced to Cora’s signed
                reconciliation.
              </li>
            </ul>
          </section>
          <section className="epilogue-card" aria-label="After the arrest follow-up">
            <div className="label">After the arrest · Follow-up</div>
            {epilogueStep === 0 && (
              <>
                <p>
                  Aling Tess kept Nestor’s deduction notebook safe behind the counter. Meet her at
                  the curb to return it to his fellow drivers.
                </p>
                <button
                  type="button"
                  className="choice row"
                  onClick={() => write(setEpilogueStep(f, 1))}
                >
                  <span>Help Aling Tess return Nestor’s notebook</span>
                  <ArrowRight size={16} />
                </button>
              </>
            )}
            {epilogueStep >= 1 && (
              <div className="epilogue-beat">
                <img src="./art/tess.webp" alt="Aling Tess at the carinderia" />
                <div>
                  <blockquote>
                    <b>Aling Tess</b>“Salamat, Detective. Hindi na matatakot magsalita ang ibang
                    driver sa ruta.”
                    {translation && (
                      <em>
                        Thank you, Detective. The other drivers on the route won’t be afraid to
                        speak up now.
                      </em>
                    )}
                  </blockquote>
                  {epilogueStep === 1 && (
                    <button
                      type="button"
                      className="choice row"
                      onClick={() => write(setEpilogueStep(f, 2))}
                    >
                      <span>Inspect the loose receipt inside Nestor’s notebook</span>
                      <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              </div>
            )}
            {epilogueStep >= 2 && (
              <div className="next-case-lead">
                <div className="label">Follow-up lead · Case 02 (Binondo)</div>
                <p>
                  Tucked in the back cover is a repair copy from another operator across the river—
                  stamped with the exact same job number <strong>J-184</strong>. The duplicate
                  deduction scheme reaches beyond this garage.
                </p>
                {onOpenCase2 && (
                  <button type="button" className="primary mt-3" onClick={onOpenCase2}>
                    Continue to Case 02: Binondo <ArrowRight size={16} />
                  </button>
                )}
              </div>
            )}
          </section>
          <button className="primary" onClick={hub}>
            Review case file <ArrowRight />
          </button>
        </div>
      </article>
    )
  }

  const nextLead = quiapoNextLead(f)
  const labUnlocked = isSolved(f, 'sync')

  function runNextLead() {
    if (nextLead.kind === 'lead') write(openLead(f))
    else if (nextLead.kind === 'search' && nextLead.scene) write(visit(f, nextLead.scene))
    else if (nextLead.kind === 'action' && nextLead.action) write(openAction(f, nextLead.action))
    else if (nextLead.kind === 'accuse') write({ ...f, stage: 'accuse' })
    else if (nextLead.kind === 'ending') write({ ...f, stage: 'ending' })
  }

  return (
    <article className="desk case-board">
      <div className="body">
        <div className="board-header">
          <div>
            <div className="label">
              Case 01 / {f.closed ? 'Closed' : 'Quiapo'} · Mastery {earnedStars(f)} /{' '}
              {maxMasteryStars} ★
            </div>
            <h2>Investigation board</h2>
          </div>
          {boardMode === 'full' && (
            <nav className="case-tabs" role="tablist" aria-label="Case file sections">
              {(
                [
                  ['scenes', 'Case file', FolderOpen],
                  ['evidence', 'Evidence', FileText],
                  ['lab', 'Lab', FlaskConical],
                  ['suspects', 'Suspects', Users],
                ] as const
              ).map(([id, label, Icon]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  className={'case-tab' + (tab === id ? ' active' : '')}
                  onClick={() => {
                    setTab(id)
                    if (id === 'lab' && labUnlocked && !f.labReviewed) write(markLabReviewed(f))
                  }}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                  {id === 'lab' && labUnlocked && !f.labReviewed && <i className="tab-dot" />}
                </button>
              ))}
            </nav>
          )}
        </div>

        {boardMode === 'story' ? (
          <div key="story" className="tab-panel">
            <StoryProgressStrip steps={quiapoStorySteps(f)} />
            <StoryFocusCard
              lead={{
                ...nextLead,
                onAction: runNextLead,
              }}
              onOpenFullBoard={() => setBoardMode('full')}
            />
          </div>
        ) : (
          <>
            <FullBoardBar onReturnStory={() => setBoardMode('story')} />
            {tab === 'scenes' && (
              <div key="scenes" className="tab-panel">
                <StoryProgressStrip steps={quiapoStorySteps(f)} />
                <NextLeadHero
                  lead={{
                    badge: nextLead.badge,
                    summary: nextLead.summary,
                    cta: nextLead.cta,
                    onAction: runNextLead,
                  }}
                />
            <div className="chapter-grid">
              {scenes.map((scene, i) => {
                const locked = !available(f, scene),
                  completed = scoreFor(f, scene) > 0
                const relevant = actionIds.filter((id) => actionScene[id] === scene)
                const state = locked ? 'is-locked' : completed ? 'is-cleared' : 'is-active'
                return (
                  <section
                    className={'location-card ' + state}
                    key={scene}
                    style={{ animationDelay: i * 45 + 'ms' }}
                  >
                    <div className="card-media">
                      <img src={photos[scene]} alt="" loading="lazy" />
                      <span className={'card-badge ' + state} aria-hidden="true">
                        {locked ? 'Locked' : completed ? 'Cleared' : 'New lead'}
                      </span>
                    </div>
                    <div className="location-info">
                      <div className="row">
                        <div className="label">Chapter {Math.floor(i / 2) + 1}</div>
                        <span className="mini-stars" aria-label={mastery(scoreFor(f, scene)) + ' of 5 stars'}>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              size={12}
                              className={mastery(scoreFor(f, scene)) >= n ? 'lit' : ''}
                            />
                          ))}
                        </span>
                      </div>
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
            <section className="bonus-section" aria-label="Optional bonus challenges">
              <div className="label">Optional bonus challenges · Extra mastery stars</div>
              <div className="bonus-grid">
                {bonusIds.map((id, idx) => {
                  const meta = bonusMeta[id]
                  const unlocked = bonusAvailable(f, id)
                  const bScore = bonusScoreFor(f, id)
                  const bStars = bonusMastery(bScore)
                  const bState = !unlocked ? 'is-locked' : bScore > 0 ? 'is-cleared' : 'is-active'
                  return (
                    <article
                      className={'bonus-card ' + bState}
                      key={id}
                      style={{ animationDelay: idx * 55 + 'ms' }}
                    >
                      <div className="card-media">
                        <img src={meta.photo} alt="" loading="lazy" />
                        <span className={'card-badge ' + bState} aria-hidden="true">
                          {!unlocked ? 'Locked' : bScore > 0 ? 'Cleared' : 'Bonus ready'}
                        </span>
                      </div>
                      <div className="location-info">
                        <div className="row">
                          <span className="label">
                            Ch. {meta.chapter} · Stage {meta.stageNumber}
                          </span>
                          <span className="mini-stars" aria-label={bStars + ' of 5 stars'}>
                            {[1, 2, 3, 4, 5].map((n) => (
                              <Star key={n} size={12} className={bStars >= n ? 'lit' : ''} />
                            ))}
                          </span>
                        </div>
                        <h3>{meta.title}</h3>
                        <p className="bonus-sub">{meta.subtitle}</p>
                        <button
                          type="button"
                          className="choice row"
                          disabled={!unlocked}
                          onClick={() => write(openBonus(f, id))}
                        >
                          {!unlocked
                            ? 'Clear both chapter scenes'
                            : bScore > 0
                              ? 'Replay bonus'
                              : 'Play bonus'}
                          {!unlocked ? (
                            <Lock size={16} />
                          ) : bScore > 0 ? (
                            <Check size={16} />
                          ) : (
                            <ArrowRight size={16} />
                          )}
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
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
        )}

        {tab === 'evidence' && (
          <div key="evidence" className="tab-panel">
            <EvidenceJournalView file={f} write={write} />
          </div>
        )}

        {tab === 'lab' && (
          <div key="lab" className="tab-panel">
            <LabReport
              file={f}
              reducedGore={reducedGore}
              onOpenSync={
                f.paid?.includes('sync') ? () => write(reopenForReview(f, 'sync')) : undefined
              }
            />
          </div>
        )}

        {tab === 'suspects' && (
          <div key="suspects" className="tab-panel">
            <SuspectsBoardView file={f} />
          </div>
        )}
          </>
        )}
      </div>
    </article>
  )
}
