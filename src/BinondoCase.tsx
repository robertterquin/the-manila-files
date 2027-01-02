import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Award,
  Check,
  FileText,
  FlaskConical,
  FolderOpen,
  Lock,
  MapPin,
  Pin,
  PinOff,
  RefreshCw,
  Star,
  Users,
} from 'lucide-react'
import type { BooleanSetting, SettingsState } from './App'
import {
  accuseBinondo,
  binondoActionIds,
  binondoActionScene,
  binondoAvailable,
  binondoBonus,
  binondoBonusAvailable,
  binondoBonusScoreFor,
  binondoCanAccuse,
  binondoEarnedStars,
  binondoPhotos,
  binondoSceneNames,
  binondoScenes,
  binondoScoreFor,
  binondoSolved,
  binondoStars,
  binondoTotal,
  diagnoseBinondoAccusation,
  openBinondoAction,
  openBinondoBonus,
  recordBinondoBonusScore,
  solveBinondoAction,
  visitBinondo,
  type BinondoActionId,
  type BinondoScene,
  type BinondoState,
} from './case/binondo'
import { bonusIds, bonusMastery } from './case/bonus'
import { binondoBonusMeta, storefrontDifferences } from './case/binondoBonus'
import { challengeMeta, evaluateRoundChallenges, recordChallengeRun } from './case/career'
import { binondoJournal, binondoSuspects } from './case/binondoCast'
import {
  binondoAccuseGroups,
  binondoActionGuides,
  binondoNextLead,
  binondoStorySteps,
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
import {
  binondoCenter,
  binondoHitTest,
  binondoRoundQueue,
  binondoSceneItems,
  binondoTargets,
  type BinondoTarget,
} from './case/binondoScenes'
import { mastery } from './case/search'
import { BonusDifferences } from './BonusDifferences'
import { BonusReconstruction } from './BonusReconstruction'
import { BonusTimeAttack } from './BonusTimeAttack'
import { InvoiceAuditEvidence, TornStubEvidence, TwinLedgerEvidence } from './BinondoExhibits'
import { AnnexInterviews, JunInterview, SallyInterview, VictorInterview } from './BinondoInterviews'
import { BinondoCamera, binondoAligned } from './BinondoCamera'
import { BinondoLab } from './BinondoLab'
import { BinondoTimeline } from './CaseTimeline'
import { AnimatedPoints, MasteryStars } from './ResultsTally'
import { ChapterBanner, useMilestoneBanner } from './ChapterBanner'
import { AuditWorkbench } from './AuditWorkbench'
import {
  loadSuspectTags,
  saveSuspectTags,
  SuspectStamp,
  suspectTagMeta,
  type EvidenceFilter,
  type SuspectTag,
} from './CaseBoardViews'
import { sound } from './audio'

const binondoKeyClues: Record<BinondoScene, string> = {
  storefront: 'Key evidence: Counter receipt spike with duplicate J-184 invoice & accounting ledger',
  stockroom: 'Key evidence: Torn pink carbon stub B-409 & heavy brass padlock',
  teahouse: 'Key evidence: 12:45 AM panciteria order pad & witness Ate Sally',
  alley: 'Key evidence: Alley CCTV camera feed & brass spare-key hook #3',
  annex: 'Key evidence: Master parts ledger & bank deposit slips',
  counting: 'Key evidence: Spare keys envelope #3 & back-corridor CCTV monitor',
}

const binondoActions: Record<
  BinondoActionId,
  {
    title: string
    question: string
    options: [string, string][]
    feedback: string
  }
> = {
  audit: {
    title: 'Audit J-184 & interview Victor',
    question: 'What irregularity connects Binondo’s counter spike to Quiapo’s J-184 slip?',
    options: [
      ['two-sets', 'Two separate brake sets left the stockroom'],
      ['duplicate-invoice', 'One released brake set was invoiced twice across two fleet accounts'],
      ['tax-only', 'Only a dated tax sticker was missing'],
    ],
    feedback: 'Compare Dante’s single stockroom release against the two J-184 invoices.',
  },
  stub: {
    title: 'Align torn carbon stub B-409',
    question: 'What does the restored stub establish?',
    options: [
      ['victor-only', 'Only Victor Lim could open Dock 3'],
      ['dock3-mc', 'Estero Dock 3 batch J-184 was initialed “M.C.” and tied to spare key #3'],
      ['no-link', 'The stub belongs to an unrelated carinderia'],
    ],
    feedback: 'Align the tear on B-409 and check the pickup point and initials.',
  },
  sally: {
    title: 'Interview Ate Sally',
    question: 'What detail from Ate Sally helps check the alley camera?',
    options: [
      ['exact-sec', 'She recorded the exact second the assailant left'],
      ['khaki-vest', 'Ernie bought mami at 12:45 AM and a man in a khaki vest waited by the alley gate'],
      ['closed', 'The panciteria was closed before midnight'],
    ],
    feedback: 'Note the 12:45 AM mami ticket and the khaki vest Sally saw outside.',
  },
  delivery: {
    title: 'Review alley CCTV & interview Jun',
    question: 'What does the alley camera and Jun’s statement establish?',
    options: [
      ['jun-stayed', 'Jun stayed inside the stockroom until 1:25 AM'],
      ['jun-left', 'Jun left the alley at 1:08 AM; Ernie expected a fleet accountant at 1:15 AM'],
      ['no-van', 'No delivery van entered the alley that night'],
    ],
    feedback: 'Check Jun’s 1:08 AM departure and who Ernie said was coming at 1:15 AM.',
  },
  books: {
    title: 'Reconcile twin ledgers & interview staff',
    question: 'What explains Ernie’s audit and missing ledger?',
    options: [
      ['dante-stole', 'Dante Sy hid eight brake sets in the warehouse'],
      ['marco-skimmed', 'Marco Chua (M.C.) skimmed ₱18,400 via phantom duplicate J-184 disbursements'],
      ['balanced', 'Both ledgers balanced to ₱9,600'],
    ],
    feedback: 'Compare Dante’s ₱9,600 genuine releases against the ₱28,000 disbursement posting.',
  },
  alleySync: {
    title: 'Align Estero & corridor clocks',
    question: 'Which correction aligns both shared events across both cameras?',
    options: [
      ['plus6', 'Add six minutes to the corridor clock'],
      ['minus6', 'Subtract six minutes from the corridor clock'],
    ],
    feedback: 'The back-corridor clock runs six minutes ahead on both Trash cart and Tricycle pass.',
  },
}

type HubTab = 'scenes' | 'evidence' | 'lab' | 'suspects'

export function BinondoCase({
  file: f,
  write,
  prefs,
  togglePref,
  onOpenCase3,
  paused = false,
}: {
  file: BinondoState
  write: (f: BinondoState) => void
  prefs: SettingsState
  togglePref?: (k: BooleanSetting) => void
  onOpenCase3?: () => void
  paused?: boolean
}) {
  const [tab, setTab] = useState<HubTab>('scenes')
  const [boardMode, setBoardMode] = useBoardMode()
  const [filter, setFilter] = useState<EvidenceFilter>('all')
  const [suspectTags, setSuspectTags] = useState<Record<string, SuspectTag>>(loadSuspectTags)
  const [wrong, setWrong] = useState(false)
  const [offset, setOffset] = useState(0)
  const [suspect, setSuspect] = useState('')
  const [findings, setFindings] = useState<string[]>([])
  const [auditLinked, setAuditLinked] = useState<Record<string, boolean>>({})
  const hub = () => write({ ...f, stage: 'hub' })
  const { milestone, dismissMilestone } = useMilestoneBanner(
    'binondo',
    [
      {
        id: 'b-ch2',
        unlocked: binondoSolved(f, 'audit') && binondoSolved(f, 'stub'),
        tag: 'Chapter 2 unlocked',
        title: 'Estero Trail',
        subtitle: 'Trace the Dock 3 stub to Ate Sally’s corner panciteria and loading alley.',
        kind: 'chapter',
      },
      {
        id: 'b-ch3',
        unlocked: binondoSolved(f, 'sally') && binondoSolved(f, 'delivery'),
        tag: 'Chapter 3 unlocked',
        title: 'The Twin Ledgers',
        subtitle: 'Jun Bautista is cleared — search the fleet annex and counting room.',
        kind: 'chapter',
      },
      {
        id: 'b-lab',
        unlocked: binondoSolved(f, 'alleySync'),
        tag: 'Lab Report ML-25-0122',
        title: 'Forensic Findings Ready',
        subtitle: 'Dr. Ana Soriano’s report and −6 min corridor clock sync are complete.',
        kind: 'lab',
      },
      {
        id: 'b-accuse',
        unlocked: binondoCanAccuse(f),
        tag: 'Final Assessment Ready',
        title: 'Name the Binondo Culprit',
        subtitle: 'All Binondo chapters are verified — submit your case assessment.',
        kind: 'finale',
      },
    ],
    { soundOn: prefs.sound, sfxVolume: prefs.sfxVolume, still: prefs.still },
  )
  useEffect(() => {
    if (f.stage === 'results' && f.round.queue.length === 0) {
      recordChallengeRun('binondo', f.scene, f.round)
    }
  }, [f.stage, f.scene, f.round])

  if (f.stage === 'bonus' && f.bonusStage) {
    if (f.bonusStage === 'differences')
      return (
        <BonusDifferences
          prefs={prefs}
          paused={paused}
          onBack={hub}
          config={{
            originalPhoto: './art/storefront.webp',
            alteredPhoto: './art/storefrontdiff.webp',
            originalLabel: 'Original counter',
            alteredLabel: 'Altered view',
            sceneAlt: 'of the Tan & Sons auto supply counter',
            completionCopy:
              'All six auto-supply counter differences logged. Mastery progress saved to Case 02.',
            spots: storefrontDifferences,
            totalScore: binondoBonusScoreFor(f, 'differences'),
            onRecordScore: (pts) => write(recordBinondoBonusScore(f, 'differences', pts)),
          }}
        />
      )
    if (f.bonusStage === 'reconstruction')
      return (
        <BonusReconstruction
          prefs={prefs}
          paused={paused}
          onBack={hub}
          config={{
            photo: './art/teahouse.webp',
            completionCopy: 'Panciteria photograph restored. Mastery progress saved to Case 02.',
            totalScore: binondoBonusScoreFor(f, 'reconstruction'),
            onRecordScore: (pts) => write(recordBinondoBonusScore(f, 'reconstruction', pts)),
          }}
        />
      )
    return (
      <BonusTimeAttack
        prefs={prefs}
        paused={paused}
        onBack={hub}
        config={{
          photo: './art/counting.webp',
          alt: 'Binondo counting room rapid search scene',
          heading: 'Counting room rapid search',
          intro:
            'Search the Binondo counting room at 2,500 points per find. Choose the 45-second speed challenge or the untimed relaxed alternative.',
          completionCopy: 'Mastery score banked to Case 02.',
          items: binondoSceneItems('counting'),
          labelOf: (id, local) => binondoTargets[id as BinondoTarget][local ? 1 : 0],
          centerOf: (id) => binondoCenter(id as BinondoTarget),
          hitTest: binondoHitTest,
          totalScore: binondoBonusScoreFor(f, 'timeAttack'),
          onRecordScore: (pts) => write(recordBinondoBonusScore(f, 'timeAttack', pts)),
        }}
      />
    )
  }

  if (f.stage === 'brief') {
    return (
      <article className="desk opening-desk">
        <div className="photo">
          <img src="./art/lia.webp" alt="Detective Lia Dizon briefing Case 02 in Binondo" />
          <span className="place">
            <MapPin size={15} /> Binondo · 05:50 AM · Case 02
          </span>
        </div>
        <div className="body">
          <div className="label">Case 02 &nbsp; / &nbsp; Kambal na Tala</div>
          <h2>Twin Ledger</h2>
          <p>
            The reused <strong>J-184</strong> repair slip from Nestor’s notebook leads across the
            Pasig River to Tan &amp; Sons Auto Supply in Binondo. Bookkeeper Ernie Tan was found
            dead in the rear stockroom before dawn while auditing duplicate fleet invoices.
          </p>
          <blockquote>
            <b>Det. Lia Dizon</b>“Det. {f.name}, parehong numerong J-184 ang hinahabol ni Mang
            Ernie bago siya pinatay. Unahin natin ang counter nila.”
            {prefs.translation && (
              <em>
                Ernie was chasing the exact same J-184 number before he was killed. Let’s start at
                the auto-supply counter.
              </em>
            )}
          </blockquote>
          {togglePref && (
            <button
              type="button"
              role="switch"
              aria-checked={prefs.reducedGore}
              className="switch row comfort-switch"
              onClick={() => togglePref('reducedGore')}
            >
              <span>
                Reduced gore mode
                <small className="comfort-sub">
                  Softens medical report phrasing while keeping every clue searchable.
                </small>
              </span>
              <i />
            </button>
          )}
          <button className="primary" onClick={() => write({ ...f, stage: 'search' })}>
            Search the counter <ArrowRight />
          </button>
          <button className="quiet" onClick={() => write({ ...f, stage: 'search' })}>
            Skip opening &amp; begin
          </button>
        </div>
      </article>
    )
  }

  if (f.stage === 'results') {
    const r = f.round
    const points = binondoTotal(r)
    const tally = binondoBonus(r)
    const score = binondoScoreFor(f, f.scene)
    const gained = mastery(score) - mastery(score - points)
    const nextLead = binondoNextLead(f)
    const canJumpDirect =
      (nextLead.kind === 'action' && nextLead.action) ||
      (nextLead.kind === 'search' && nextLead.scene && nextLead.scene !== f.scene) ||
      nextLead.kind === 'accuse'
    const runNextFromResults = () => {
      const fromHub: BinondoState = { ...f, stage: 'hub' }
      if (nextLead.kind === 'action' && nextLead.action) {
        write(openBinondoAction(fromHub, nextLead.action))
      } else if (nextLead.kind === 'search' && nextLead.scene) {
        write(visitBinondo(fromHub, nextLead.scene, binondoRoundQueue(nextLead.scene, binondoScoreFor(f, nextLead.scene) > 0)))
      } else if (nextLead.kind === 'accuse') {
        write({ ...f, stage: 'accuse' })
      } else {
        hub()
      }
    }
    return (
      <article className="desk compact">
        <div className="body">
          <div className="label">Case 02 &nbsp; / &nbsp; Kambal na Tala</div>
          <h2>Scene searched</h2>
          <MasteryStars count={mastery(score)} />
          <AnimatedPoints value={points} instant={prefs.still} />
          <p className="!my-2 text-sm">
            Objects {r.points.toLocaleString('en-US')} · Speed {tally.speed} · Accuracy{' '}
            {tally.accuracy} · Hints {tally.unused}
          </p>
          <div className="found-clue">{binondoKeyClues[f.scene]}</div>
          {(() => {
            const ribbons = evaluateRoundChallenges(r)
            if (!ribbons.length) return null
            return (
              <div className="challenge-ribbons" aria-label="Replay challenge ribbons earned">
                {ribbons.map((id) => (
                  <span key={id} className="ribbon-pill" title={challengeMeta[id].rule}>
                    <Award size={13} /> {challengeMeta[id].label}
                  </span>
                ))}
              </div>
            )
          })()}
          <p>
            {gained ? gained + ' star' + (gained === 1 ? '' : 's') + ' earned. ' : ''}
            {binondoSceneNames[f.scene]} evidence logged in Case 02.
          </p>
          {canJumpDirect && (
            <button className="primary" onClick={runNextFromResults}>
              {nextLead.cta} <ArrowRight />
            </button>
          )}
          <button className={canJumpDirect ? 'quiet' : 'primary'} onClick={hub}>
            Investigation board <ArrowRight />
          </button>
          <button
            className="quiet"
            onClick={() => write(visitBinondo(f, f.scene, binondoRoundQueue(f.scene, true)))}
          >
            <RefreshCw /> Replay search
          </button>
        </div>
      </article>
    )
  }

  if (f.stage === 'action' && f.action) {
    const a = binondoActions[f.action]
    const findingBlock = (
      <>
        <LiaHintToggle
          key={f.action}
          plainGoal={binondoActionGuides[f.action].plainGoal}
          hint={binondoActionGuides[f.action].hint}
        />
        <p>{a.question}</p>
        {f.action === 'alleySync' ? (
          <button
            className="primary"
            onClick={() => {
              if (!binondoAligned(offset)) {
                setWrong(true)
                return
              }
              write(solveBinondoAction(f, 'minus6'))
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
                const next = solveBinondoAction(f, id)
                setWrong(next === f)
                if (next !== f) write(next)
              }}
            >
              {label}
              <ArrowRight size={16} />
            </button>
          ))
        )}
        <p className="fine" role={f.action === 'alleySync' ? undefined : 'status'} aria-live="polite">
          {wrong ? a.feedback : 'Retries and reviews are free.'}
        </p>
      </>
    )
    const isTwoStep = f.action === 'audit' || f.action === 'books' || f.action === 'delivery'
    return (
      <article className="desk exhibit-desk">
        <div className="body">
          <div className="label">Case 02 / Evidence review</div>
          <h2>{a.title}</h2>
          {f.action === 'audit' && (
            <AuditWorkbench
              key="audit"
              step1Label="Compare J-184 invoices"
              step2Label="Question Victor & answer"
              linked={!!auditLinked.audit}
              linkedSummary="One released brake set was billed twice under J-184 (Q-09 and B-14)."
              soundOn={prefs.sound}
              sfxVolume={prefs.sfxVolume}
              exhibits={(goStep2) => (
                <InvoiceAuditEvidence
                  onLinkedChange={(v) =>
                    setAuditLinked((cur) => (cur.audit === v ? cur : { ...cur, audit: v }))
                  }
                  onContinue={goStep2}
                />
              )}
              interview={
                <VictorInterview
                  file={f}
                  write={write}
                  translation={prefs.translation}
                  still={prefs.still}
                />
              }
              finding={findingBlock}
            />
          )}
          {f.action === 'books' && (
            <AuditWorkbench
              key="books"
              step1Label="Compare twin ledgers"
              step2Label="Question staff & answer"
              linked={!!auditLinked.books}
              linkedSummary="₱9,600 verified delivery inflated to ₱28,000 fleet payout (₱18,400 skim)."
              soundOn={prefs.sound}
              sfxVolume={prefs.sfxVolume}
              exhibits={(goStep2) => (
                <TwinLedgerEvidence
                  onLinkedChange={(v) =>
                    setAuditLinked((cur) => (cur.books === v ? cur : { ...cur, books: v }))
                  }
                  onContinue={goStep2}
                />
              )}
              interview={
                <AnnexInterviews
                  file={f}
                  write={write}
                  translation={prefs.translation}
                  still={prefs.still}
                />
              }
              finding={findingBlock}
            />
          )}
          {f.action === 'stub' && <TornStubEvidence tapControls={prefs.tapControls} />}
          {f.action === 'sally' && (
            <SallyInterview
              file={f}
              write={write}
              translation={prefs.translation}
              still={prefs.still}
            />
          )}
          {f.action === 'delivery' && (
            <AuditWorkbench
              key="delivery"
              step1Label="Mark 2 CCTV frames"
              step2Label="Question Jun & answer"
              peekLabel="View CCTV"
              unverifiedPrompt="Question courier Jun below, or peek back at the CCTV frames anytime."
              linked={!!auditLinked.delivery}
              linkedSummary="Jun unloaded at 1:02 AM and drove out of the estero alley at 1:08 AM."
              soundOn={prefs.sound}
              sfxVolume={prefs.sfxVolume}
              exhibits={(goStep2) => (
                <BinondoCamera
                  key="delivery"
                  mode="delivery"
                  paused={paused}
                  offset={offset}
                  onOffset={(next) => {
                    setOffset(next)
                    setWrong(false)
                  }}
                  onMarkedComplete={(v) =>
                    setAuditLinked((cur) => (cur.delivery === v ? cur : { ...cur, delivery: v }))
                  }
                  onContinue={goStep2}
                />
              )}
              interview={
                <JunInterview
                  file={f}
                  write={write}
                  translation={prefs.translation}
                  still={prefs.still}
                />
              }
              finding={findingBlock}
            />
          )}
          {f.action === 'alleySync' && (
            <>
              <BinondoCamera
                key="alleySync"
                mode="alleySync"
                paused={paused}
                offset={offset}
                onOffset={(next) => {
                  setOffset(next)
                  setWrong(false)
                }}
              />
              {binondoAligned(offset) && (
                <div className="lab-unlock-note">
                  <FlaskConical size={18} />
                  <div>
                    <strong>Binondo timeline synced · Dr. Soriano’s ML-25-0122 unlocked</strong>
                    <span>Verify clock alignment below to inspect the full Lab report.</span>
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
    const feedback = wrong ? diagnoseBinondoAccusation(suspect, findings) : null
    return (
      <article className="desk compact">
        <div className="body">
          <div className="label">Case 02 / Final assessment</div>
          <h2>Submit Binondo findings</h2>
          <p>
            Identify the person responsible from all five suspects and choose exactly three findings
            supported by the evidence.
          </p>
          {binondoSuspects.map((s) => (
            <button
              key={s.id}
              aria-label={s.shortName}
              className="choice row"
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
            groups={binondoAccuseGroups}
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
              const next = accuseBinondo(f, suspect, findings)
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
                  <p className="lia-status">The assessment is not supported by all three findings.</p>
                </div>
              </div>
              <blockquote>
                “{feedback.liaTaglish}”
                {prefs.translation && <em>{feedback.liaEnglish}</em>}
              </blockquote>
              <button
                type="button"
                className="choice row"
                onClick={() => write({ ...f, stage: 'action', action: feedback.reopenAction })}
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
    return (
      <article className="desk ending-desk">
        <figure className="ending-scene">
          <img
            src="./art/binondoend.webp"
            alt="Morning sunrise over Tan and Sons Auto Supply in Binondo"
          />
          <span className="closed-stamp" aria-hidden="true">
            CASE CLOSED
          </span>
          <figcaption>Binondo · After the investigation</figcaption>
        </figure>
        <div className="body">
          <div className="label">Case 02 / Closed</div>
          <h2>Kambal na Tala</h2>
          <blockquote>
            <b>Det. Lia Dizon</b>“Isang network pala ang Quiapo at Binondo, Det. {f.name}.”
            {prefs.translation && (
              <em>Quiapo and Binondo were part of the same billing network all along.</em>
            )}
          </blockquote>
          <p>
            The file identifies Marco Chua for the duplicate J-184 disbursement skim and Ernie Tan’s
            stockroom death. Courier Jun Bautista is cleared by the 1:08 AM alley footage.
          </p>
          <section className="closure-findings" aria-label="Filed findings">
            <h3>Filed findings</h3>
            <ul>
              <li>
                <Check size={16} /> Jun Bautista’s 1:08 AM departure separated from the 1:15 AM
                stockroom entry.
              </li>
              <li>
                <Check size={16} /> Estero &amp; back-corridor clocks reconciled (−6 min) and paired
                with Dr. Soriano’s report ML-25-0122.
              </li>
              <li>
                <Check size={16} /> ₱18,400 phantom J-184 ledger skim traced directly to Marco Chua
                (M.C.).
              </li>
            </ul>
          </section>
          <section className="epilogue-card" aria-label="Case 02 epilogue">
            <div className="label">After the arrest · Follow-up</div>
            {f.epilogueStep === 0 && (
              <button
                type="button"
                className="choice row"
                onClick={() => write({ ...f, epilogueStep: 1 })}
              >
                <span>Return Ernie’s audited ledger with Ate Sally</span>
                <ArrowRight size={16} />
              </button>
            )}
            {f.epilogueStep >= 1 && (
              <div className="epilogue-beat">
                <img src="./art/sally.webp" alt="Ate Sally at the Binondo panciteria" />
                <div>
                  <blockquote>
                    <b>Ate Sally</b>“Hindi nasayang ang pagpupuyat ni Mang Ernie. Naibalik ang totoo.”
                    {prefs.translation && (
                      <em>Ernie’s late nights weren’t in vain. The truth came back to light.</em>
                    )}
                  </blockquote>
                  {f.epilogueStep === 1 && (
                    <button
                      type="button"
                      className="choice row"
                      onClick={() => write({ ...f, epilogueStep: 2 })}
                    >
                      <span>Inspect the municipal seal clipped inside Ernie’s ledger</span>
                      <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              </div>
            )}
            {f.epilogueStep >= 2 && (
              <div className="next-case-lead">
                <div className="label">Follow-up lead · Case 03 (Intramuros)</div>
                <p>
                  Clipped behind the J-184 disbursement sheet is a municipal fleet clearance stamped
                  inside <strong>Intramuros</strong>—pointing to an office authorizing phantom
                  garages across Manila.
                </p>
                {onOpenCase3 && (
                  <button type="button" className="primary mt-3" onClick={onOpenCase3}>
                    Continue to Case 03: Intramuros <ArrowRight size={16} />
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

  const nextLead = binondoNextLead(f)
  const labUnlocked = binondoSolved(f, 'alleySync')

  function runNextLead() {
    if (nextLead.kind === 'search' && nextLead.scene) {
      const done = binondoScoreFor(f, nextLead.scene) > 0
      write(visitBinondo(f, nextLead.scene, binondoRoundQueue(nextLead.scene, done)))
    } else if (nextLead.kind === 'action' && nextLead.action) {
      write(openBinondoAction(f, nextLead.action))
    } else if (nextLead.kind === 'accuse') {
      write({ ...f, stage: 'accuse' })
    } else if (nextLead.kind === 'ending') {
      write({ ...f, stage: 'ending' })
    }
  }
  const entries = binondoJournal.filter((e) => e.unlocked(f))
  const pinnedEntries = entries.filter((e) => f.pinned.includes(e.id))
  const shownEntries =
    filter === 'all'
      ? entries
      : filter === 'pinned'
        ? pinnedEntries
        : entries.filter((e) => e.kind === filter)
  const toggleSuspectTag = (id: string, next: SuspectTag) => {
    sound('paper', true, 0.55)
    setSuspectTags((cur) => {
      const updated = { ...cur }
      if (updated[id] === next) delete updated[id]
      else updated[id] = next
      saveSuspectTags(updated)
      return updated
    })
  }

  return (
    <>
      <ChapterBanner milestone={milestone} onDismiss={dismissMilestone} />
      <article className="desk case-board">
      <div className="body">
        <div className="board-header">
          <div>
            <div className="label">
              Case 02 / {f.closed ? 'Closed' : 'Binondo'} · Mastery {binondoEarnedStars(f)} / 45 ★
            </div>
            <h2>Investigation board</h2>
          </div>
          {boardMode === 'full' && (
            <nav className="case-tabs" role="tablist" aria-label="Case 02 file sections">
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
                    if (id === 'lab' && labUnlocked && !f.labReviewed)
                      write({ ...f, labReviewed: true })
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
            <StoryProgressStrip steps={binondoStorySteps(f)} />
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
                <StoryProgressStrip steps={binondoStorySteps(f)} />
                <NextLeadHero
                  lead={{
                    badge: nextLead.badge,
                    summary: nextLead.summary,
                    cta: nextLead.cta,
                    onAction: runNextLead,
                  }}
                />
            <div className="chapter-grid">
              {binondoScenes.map((scene, i) => {
                const locked = !binondoAvailable(f, scene)
                const completed = binondoScoreFor(f, scene) > 0
                const relevant = binondoActionIds.filter((id) => binondoActionScene[id] === scene)
                const state = locked ? 'is-locked' : completed ? 'is-cleared' : 'is-active'
                return (
                  <section
                    className={'location-card ' + state}
                    key={scene}
                    style={{ animationDelay: i * 45 + 'ms' }}
                  >
                    <div className="card-media">
                      <img src={binondoPhotos[scene]} alt="" loading="lazy" />
                      <span className={'card-badge ' + state} aria-hidden="true">
                        {locked ? 'Locked' : completed ? 'Cleared' : 'New lead'}
                      </span>
                    </div>
                    <div className="location-info">
                      <div className="row">
                        <div className="label">Chapter {Math.floor(i / 2) + 1}</div>
                        <span
                          className="mini-stars"
                          aria-label={mastery(binondoScoreFor(f, scene)) + ' of 5 stars'}
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              size={12}
                              className={mastery(binondoScoreFor(f, scene)) >= n ? 'lit' : ''}
                            />
                          ))}
                        </span>
                      </div>
                      <h3>{binondoSceneNames[scene]}</h3>
                      <button
                        className="choice row"
                        disabled={locked}
                        onClick={() =>
                          write(visitBinondo(f, scene, binondoRoundQueue(scene, completed)))
                        }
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
                      {relevant.map((id) => (
                        <button
                          className="choice row"
                          key={id}
                          disabled={!completed || (!f.paid.includes(id) && binondoStars(f) < 1)}
                          onClick={() => write(openBinondoAction(f, id))}
                        >
                          {binondoActions[id].title}
                          {binondoSolved(f, id) ? (
                            <Check size={16} />
                          ) : f.paid.includes(id) ? (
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
            <section className="bonus-section" aria-label="Case 02 optional bonus challenges">
              <div className="label">Optional bonus challenges · Extra mastery stars</div>
              <div className="bonus-grid">
                {bonusIds.map((id, idx) => {
                  const meta = binondoBonusMeta[id]
                  const unlocked = binondoBonusAvailable(f, id)
                  const bScore = binondoBonusScoreFor(f, id)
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
                          onClick={() => write(openBinondoBonus(f, id))}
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
              disabled={!binondoCanAccuse(f)}
              onClick={() => write({ ...f, stage: f.closed ? 'ending' : 'accuse' })}
            >
              {f.closed ? 'Review conclusion' : 'Submit final assessment'} <ArrowRight />
            </button>
            {!binondoCanAccuse(f) && (
              <p className="fine">
                Complete the searches and evidence reviews to unlock the final assessment.
              </p>
            )}
          </div>
        )}

        {tab === 'evidence' && (
          <div key="evidence" className="tab-panel journal-view">
            <BinondoTimeline
              file={f}
              onOpenAction={(action) => write({ ...f, stage: 'action', action })}
            />
            {pinnedEntries.length > 0 && (
              <div className="pinboard" aria-label="Pinned Binondo findings">
                <div className="label">Pinned claims ({pinnedEntries.length})</div>
                <ul>
                  {pinnedEntries.map((entry) => (
                    <li key={entry.id}>
                      <strong>{entry.speaker}</strong> — {entry.text}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {entries.length === 0 ? (
              <p className="fine">
                Search the auto supply counter and audit invoice J-184 to log your first Binondo
                findings.
              </p>
            ) : (
              <>
                <div className="filter-bar" role="group" aria-label="Filter Binondo evidence">
                  {(
                    [
                      ['all', `All (${entries.length})`],
                      ['pinned', `Pinned (${pinnedEntries.length})`],
                      ['record', `Records (${entries.filter((e) => e.kind === 'record').length})`],
                      [
                        'observation',
                        `Observations (${entries.filter((e) => e.kind === 'observation').length})`,
                      ],
                      [
                        'inference',
                        `Inferences (${entries.filter((e) => e.kind === 'inference').length})`,
                      ],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      className={'filter-chip' + (filter === id ? ' active' : '')}
                      aria-pressed={filter === id}
                      onClick={() => setFilter(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {shownEntries.length === 0 ? (
                  <p className="fine">No logged entries match this filter yet.</p>
                ) : (
                  <div className="journal-list">
                    {shownEntries.map((entry) => {
                      const isPinned = f.pinned.includes(entry.id)
                      return (
                        <article
                          key={entry.id}
                          className={'journal-card' + (isPinned ? ' pinned' : '')}
                        >
                          <header className="row">
                            <div className="journal-tags">
                              <span className={'kind-badge kind-' + entry.kind}>{entry.kind}</span>
                              <small className="label">Chapter {entry.chapter}</small>
                            </div>
                            <button
                              type="button"
                              className="pin-btn"
                              aria-pressed={isPinned}
                              aria-label={isPinned ? 'Unpin ' + entry.speaker : 'Pin ' + entry.speaker}
                              onClick={() => {
                                sound('paper', true, 0.5)
                                write({
                                  ...f,
                                  pinned: isPinned
                                    ? f.pinned.filter((x) => x !== entry.id)
                                    : [...f.pinned, entry.id],
                                })
                              }}
                            >
                              {isPinned ? <PinOff size={15} /> : <Pin size={15} />}
                              {isPinned ? 'Pinned' : 'Pin'}
                            </button>
                          </header>
                          <h3>{entry.speaker}</h3>
                          <p>{entry.text}</p>
                        </article>
                      )
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {tab === 'lab' && (
          <div key="lab" className="tab-panel">
            <BinondoLab
              file={f}
              reducedGore={prefs.reducedGore}
              onOpenSync={
                f.paid.includes('alleySync')
                  ? () => write({ ...f, stage: 'action', action: 'alleySync' })
                  : undefined
              }
            />
          </div>
        )}

        {tab === 'suspects' && (
          <div key="suspects" className="tab-panel suspects-grid">
            {binondoSuspects.map((s) => {
              const tag = suspectTags['c2-' + s.id]
              return (
                <article key={s.id} className={'suspect-card' + (tag ? ' tag-' + tag : '')}>
                  <div className="suspect-head">
                    <img src={s.photo} alt={s.name + ', ' + s.role} loading="lazy" />
                    <div>
                      <h3>{s.name}</h3>
                      <span className="label">{s.role}</span>
                    </div>
                    {tag && <SuspectStamp tag={tag} />}
                  </div>
                  <p className="suspect-reason">{s.motiveOrReason}</p>
                  <dl className="suspect-facts">
                    <div>
                      <dt>Statement</dt>
                      <dd>{s.statement(f)}</dd>
                    </div>
                    <div>
                      <dt>Linked evidence</dt>
                      <dd>{s.evidenceLink(f)}</dd>
                    </div>
                    <div>
                      <dt>Timeline check</dt>
                      <dd>{s.timelineGap(f)}</dd>
                    </div>
                  </dl>
                  <div
                    className="suspect-tag-bar"
                    role="group"
                    aria-label={'Mark status for ' + s.name}
                  >
                    {suspectTagMeta.map(([k, label]) => (
                      <button
                        key={k}
                        type="button"
                        className={'stag-btn' + (tag === k ? ' active stag-' + k : '')}
                        aria-pressed={tag === k}
                        onClick={() => toggleSuspectTag('c2-' + s.id, k)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </article>
              )
            })}
          </div>
        )}
          </>
        )}
      </div>
    </article>
    </>
  )
}
