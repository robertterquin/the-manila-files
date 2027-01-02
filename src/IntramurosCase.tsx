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
  accuseIntramuros,
  diagnoseIntramurosAccusation,
  intramurosActionIds,
  intramurosActionScene,
  intramurosAvailable,
  intramurosBonus,
  intramurosBonusAvailable,
  intramurosBonusScoreFor,
  intramurosCanAccuse,
  intramurosEarnedStars,
  intramurosPhotos,
  intramurosSceneNames,
  intramurosScenes,
  intramurosScoreFor,
  intramurosSolved,
  intramurosStars,
  intramurosTotal,
  openIntramurosAction,
  openIntramurosBonus,
  recordIntramurosBonusScore,
  solveIntramurosAction,
  visitIntramuros,
  type IntramurosActionId,
  type IntramurosScene,
  type IntramurosState,
} from './case/intramuros'
import { bonusIds, bonusMastery } from './case/bonus'
import { intramurosBonusMeta, recordsDifferences } from './case/intramurosBonus'
import { challengeMeta, evaluateRoundChallenges, recordChallengeRun } from './case/career'
import { intramurosJournal, intramurosSuspects } from './case/intramurosCast'
import {
  intramurosAccuseGroups,
  intramurosActionGuides,
  intramurosNextLead,
  intramurosStorySteps,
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
  intramurosCenter,
  intramurosHitTest,
  intramurosRoundQueue,
  intramurosSceneItems,
  intramurosTargets,
  type IntramurosTarget,
} from './case/intramurosScenes'
import { mastery } from './case/search'
import { BonusDifferences } from './BonusDifferences'
import { BonusReconstruction } from './BonusReconstruction'
import { BonusTimeAttack } from './BonusTimeAttack'
import { DualRegistryEvidence, SealAuditEvidence, TornPermitEvidence } from './IntramurosExhibits'
import {
  ChambersInterviews,
  NoraInterview,
  RosaInterview,
  TomasInterview,
} from './IntramurosInterviews'
import { IntramurosCamera, intramurosAligned } from './IntramurosCamera'
import { IntramurosLab } from './IntramurosLab'
import { IntramurosTimeline } from './CaseTimeline'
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

const intramurosKeyClues: Record<IntramurosScene, string> = {
  records:
    'Key evidence: Franchise permit folder F-412 stamped with unauthorized die #09 & dry-seal press',
  press: 'Key evidence: Torn blue printshop proof strip P-908 & spare brass emboss die #09',
  kapehan: 'Key evidence: 1:10 AM barako coffee ticket K-214 & witness Aling Rosa',
  courtyard: 'Key evidence: Stone courtyard CCTV feed & scooter delivery timeline',
  chambers: 'Key evidence: Licensing chambers collection ledger (₱163,000) & treasury schedule',
  vault: 'Key evidence: Override keycard V-02 reader log & basement vault CCTV monitor',
}

const intramurosActions: Record<
  IntramurosActionId,
  {
    title: string
    question: string
    options: [string, string][]
    feedback: string
  }
> = {
  seal: {
    title: 'Audit permit F-412 & interview Nora',
    question: 'What irregularity links Intramuros permit F-412 to the J-184 billing ring?',
    options: [
      ['counter-die04', 'Franchise F-412 was stamped with the counter’s genuine die #04'],
      [
        'phantom-seal',
        'Franchise F-412 carries unauthorized brass die #09 instead of the counter’s die #04',
      ],
      ['expired-ink', 'Only a faded rubber date stamp needed renewal'],
    ],
    feedback: 'Compare the genuine die #04 renewal against phantom franchise F-412 and Nora’s seal inventory.',
  },
  strip: {
    title: 'Align torn proof strip P-908',
    question: 'What does the restored blue proof strip establish?',
    options: [
      ['nora-order', 'Nora Bautista ordered die #09 for her counter'],
      [
        'rn-die09',
        'Counterfeit die #09 orders were approved by “R.N.” and tied to vault keycard V-02',
      ],
      ['blank-only', 'The proof strip only covered routine blank stationary'],
    ],
    feedback: 'Align the tear on proof strip P-908 and compare the approval code against the keycard roster.',
  },
  rosa: {
    title: 'Interview Aling Rosa',
    question: 'What observations from Aling Rosa frame the courtyard timeline?',
    options: [
      ['closed-early', 'The wall-side kapehan closed before midnight'],
      [
        'barako-sedan',
        'Arturo bought barako at 1:10 AM (K-214), a denim-jacketed printer wheeled cartons in, and a dark sedan idled at 1:35 AM',
      ],
      ['exact-second', 'She timed the basement vault entry to the exact second'],
    ],
    feedback: 'Review ticket K-214 (1:10 AM) alongside Rosa’s observations about the denim jacket and 1:35 AM sedan.',
  },
  courtyardCam: {
    title: 'Review courtyard CCTV & interview Tomas',
    question: 'What do the courtyard stills and Tomas’s statement establish?',
    options: [
      ['tomas-stayed', 'Tomas waited inside the vault corridor past 1:45 AM'],
      [
        'tomas-left',
        'Tomas delivered booklets at 1:22 AM and rode out at 1:29 AM while Arturo waited for a second-floor official',
      ],
      ['no-scooter', 'No delivery entered the stone courtyard after midnight'],
    ],
    feedback: 'Verify Tomas’s 1:29 AM scooter exit frame and who Arturo told him was coming at 1:35 AM.',
  },
  registry: {
    title: 'Reconcile dual registries & interview staff',
    question: 'What explains Mang Arturo’s Ombudsman folder and the missing registry?',
    options: [
      ['elena-error', 'Elena Villanueva miscounted six genuine renewals'],
      [
        'rafael-skimmed',
        'Atty. Rafael Navarro (R.N.) skimmed ₱145,000 across phantom clearances F-412–F-414',
      ],
      ['balanced', 'Both treasury and chambers registries balanced at ₱18,000'],
    ],
    feedback: 'Compare Elena’s ₱18,000 treasury remittance against the ₱163,000 collection ledger signed R.N.',
  },
  vaultSync: {
    title: 'Align courtyard & basement vault clocks',
    question: 'Which correction aligns both shared events across the courtyard and vault cameras?',
    options: [
      ['minus5', 'Subtract five minutes from the vault clock'],
      ['plus5', 'Add five minutes to the vault clock'],
    ],
    feedback: 'The basement vault clock runs five minutes slow on both Rain patrol and Stray dog.',
  },
}

type HubTab = 'scenes' | 'evidence' | 'lab' | 'suspects'

export function IntramurosCase({
  file: f,
  write,
  prefs,
  togglePref,
  onOpenCase4,
  paused = false,
}: {
  file: IntramurosState
  write: (f: IntramurosState) => void
  prefs: SettingsState
  togglePref?: (k: BooleanSetting) => void
  onOpenCase4?: () => void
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
    'intramuros',
    [
      {
        id: 'i-ch2',
        unlocked: intramurosSolved(f, 'seal') && intramurosSolved(f, 'strip'),
        tag: 'Chapter 2 unlocked',
        title: 'The Courtyard Witness',
        subtitle: 'Follow proof strip P-908 to Aling Rosa’s kapehan and the stone courtyard.',
        kind: 'chapter',
      },
      {
        id: 'i-ch3',
        unlocked: intramurosSolved(f, 'rosa') && intramurosSolved(f, 'courtyardCam'),
        tag: 'Chapter 3 unlocked',
        title: 'Vault Keycard V-02',
        subtitle: 'Tomas Reyes is cleared — inspect the licensing chambers and archival vault.',
        kind: 'chapter',
      },
      {
        id: 'i-lab',
        unlocked: intramurosSolved(f, 'vaultSync'),
        tag: 'Lab Report ML-25-0126',
        title: 'Forensic Findings Ready',
        subtitle: 'Dr. Ana Soriano’s report and +5 min vault clock sync are complete.',
        kind: 'lab',
      },
      {
        id: 'i-accuse',
        unlocked: intramurosCanAccuse(f),
        tag: 'Final Assessment Ready',
        title: 'Name the Intramuros Culprit',
        subtitle: 'All Intramuros chapters are verified — submit your case assessment.',
        kind: 'finale',
      },
    ],
    { soundOn: prefs.sound, sfxVolume: prefs.sfxVolume, still: prefs.still },
  )

  useEffect(() => {
    if (f.stage === 'results' && f.round.queue.length === 0) {
      recordChallengeRun('intramuros', f.scene, f.round)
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
            originalPhoto: './art/records.webp',
            alteredPhoto: './art/recordsdiff.webp',
            originalLabel: 'Original counter',
            alteredLabel: 'Altered view',
            sceneAlt: 'of the Intramuros permits counter',
            completionCopy:
              'All six permits counter differences logged. Mastery progress saved to Case 03.',
            spots: recordsDifferences,
            totalScore: intramurosBonusScoreFor(f, 'differences'),
            onRecordScore: (pts) => write(recordIntramurosBonusScore(f, 'differences', pts)),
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
            photo: './art/kapehan.webp',
            completionCopy: 'Wall-side kapehan photograph restored. Mastery progress saved to Case 03.',
            totalScore: intramurosBonusScoreFor(f, 'reconstruction'),
            onRecordScore: (pts) => write(recordIntramurosBonusScore(f, 'reconstruction', pts)),
          }}
        />
      )
    return (
      <BonusTimeAttack
        prefs={prefs}
        paused={paused}
        onBack={hub}
        config={{
          photo: './art/vault.webp',
          alt: 'Intramuros basement vault rapid search scene',
          heading: 'Basement vault rapid search',
          intro:
            'Search the Intramuros basement vault at 2,500 points per find. Choose the 45-second speed challenge or the untimed relaxed alternative.',
          completionCopy: 'Mastery score banked to Case 03.',
          items: intramurosSceneItems('vault'),
          labelOf: (id, local) => intramurosTargets[id as IntramurosTarget][local ? 1 : 0],
          centerOf: (id) => intramurosCenter(id as IntramurosTarget),
          hitTest: intramurosHitTest,
          totalScore: intramurosBonusScoreFor(f, 'timeAttack'),
          onRecordScore: (pts) => write(recordIntramurosBonusScore(f, 'timeAttack', pts)),
        }}
      />
    )
  }

  if (f.stage === 'brief') {
    return (
      <article className="desk opening-desk">
        <div className="photo">
          <img src="./art/lia.webp" alt="Detective Lia Dizon briefing Case 03 in Intramuros" />
          <span className="place">
            <MapPin size={15} /> Intramuros · 06:10 AM · Case 03
          </span>
        </div>
        <div className="body">
          <div className="label">Case 03 &nbsp; / &nbsp; Selyo ng Lungsod</div>
          <h2>City Seal</h2>
          <p>
            The municipal fleet clearance found inside Ernie Tan’s ledger leads straight behind the
            walled city’s licensing annex in <strong>Intramuros</strong>. Senior Archivist{' '}
            <strong>Mang Arturo Velasco</strong> was found dead beside the basement vault after
            pulling phantom franchise folders <strong>F-412</strong> through <strong>F-414</strong>{' '}
            for a dawn Ombudsman handoff.
          </p>
          <blockquote>
            <b>Det. Lia Dizon</b>“Det. {f.name}, dito pala galing ang selyong nagbubukas sa mga
            phantom garage sa Quiapo at Binondo. Suriin muna natin ang permits counter.”
            {prefs.translation && (
              <em>
                This is where the official seal authorizing phantom garages across Quiapo and
                Binondo came from. Let’s start at the permits counter.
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
            Search the permits counter <ArrowRight />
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
    const points = intramurosTotal(r)
    const tally = intramurosBonus(r)
    const score = intramurosScoreFor(f, f.scene)
    const gained = mastery(score) - mastery(score - points)
    const nextLead = intramurosNextLead(f)
    const canJumpDirect =
      (nextLead.kind === 'action' && nextLead.action) ||
      (nextLead.kind === 'search' && nextLead.scene && nextLead.scene !== f.scene) ||
      nextLead.kind === 'accuse'
    const runNextFromResults = () => {
      const fromHub: IntramurosState = { ...f, stage: 'hub' }
      if (nextLead.kind === 'action' && nextLead.action) {
        write(openIntramurosAction(fromHub, nextLead.action))
      } else if (nextLead.kind === 'search' && nextLead.scene) {
        write(
          visitIntramuros(
            fromHub,
            nextLead.scene,
            intramurosRoundQueue(nextLead.scene, intramurosScoreFor(f, nextLead.scene) > 0),
          ),
        )
      } else if (nextLead.kind === 'accuse') {
        write({ ...f, stage: 'accuse' })
      } else {
        hub()
      }
    }
    return (
      <article className="desk compact">
        <div className="body">
          <div className="label">Case 03 &nbsp; / &nbsp; Selyo ng Lungsod</div>
          <h2>Scene searched</h2>
          <MasteryStars count={mastery(score)} />
          <AnimatedPoints value={points} instant={prefs.still} />
          <p className="!my-2 text-sm">
            Objects {r.points.toLocaleString('en-US')} · Speed {tally.speed} · Accuracy{' '}
            {tally.accuracy} · Hints {tally.unused}
          </p>
          <div className="found-clue">{intramurosKeyClues[f.scene]}</div>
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
            {intramurosSceneNames[f.scene]} evidence logged in Case 03.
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
            onClick={() => write(visitIntramuros(f, f.scene, intramurosRoundQueue(f.scene, true)))}
          >
            <RefreshCw /> Replay search
          </button>
        </div>
      </article>
    )
  }

  if (f.stage === 'action' && f.action) {
    const a = intramurosActions[f.action]
    const findingBlock = (
      <>
        <LiaHintToggle
          key={f.action}
          plainGoal={intramurosActionGuides[f.action].plainGoal}
          hint={intramurosActionGuides[f.action].hint}
        />
        <p>{a.question}</p>
        {f.action === 'vaultSync' ? (
          <button
            className="primary"
            onClick={() => {
              if (!intramurosAligned(offset)) {
                setWrong(true)
                return
              }
              write(solveIntramurosAction(f, 'plus5'))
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
                const next = solveIntramurosAction(f, id)
                setWrong(next === f)
                if (next !== f) write(next)
              }}
            >
              {label}
              <ArrowRight size={16} />
            </button>
          ))
        )}
        <p
          className="fine"
          role={f.action === 'vaultSync' ? undefined : 'status'}
          aria-live="polite"
        >
          {wrong ? a.feedback : 'Retries and reviews are free.'}
        </p>
      </>
    )
    const isTwoStep = f.action === 'seal' || f.action === 'registry' || f.action === 'courtyardCam'
    return (
      <article className="desk exhibit-desk">
        <div className="body">
          <div className="label">Case 03 / Evidence review</div>
          <h2>{a.title}</h2>
          {f.action === 'seal' && (
            <AuditWorkbench
              key="seal"
              step1Label="Compare permit seals"
              step2Label="Question Nora & answer"
              linked={!!auditLinked.seal}
              linkedSummary="Franchise F-412 carries unauthorized die #09 instead of counter die #04."
              soundOn={prefs.sound}
              sfxVolume={prefs.sfxVolume}
              exhibits={(goStep2) => (
                <SealAuditEvidence
                  onLinkedChange={(v) =>
                    setAuditLinked((cur) => (cur.seal === v ? cur : { ...cur, seal: v }))
                  }
                  onContinue={goStep2}
                />
              )}
              interview={
                <NoraInterview
                  file={f}
                  write={write}
                  translation={prefs.translation}
                  still={prefs.still}
                />
              }
              finding={findingBlock}
            />
          )}
          {f.action === 'registry' && (
            <AuditWorkbench
              key="registry"
              step1Label="Compare registries"
              step2Label="Question staff & answer"
              linked={!!auditLinked.registry}
              linkedSummary="₱18,000 treasury remittance vs. ₱163,000 chambers ledger (₱145,000 skim)."
              soundOn={prefs.sound}
              sfxVolume={prefs.sfxVolume}
              exhibits={(goStep2) => (
                <DualRegistryEvidence
                  onLinkedChange={(v) =>
                    setAuditLinked((cur) => (cur.registry === v ? cur : { ...cur, registry: v }))
                  }
                  onContinue={goStep2}
                />
              )}
              interview={
                <ChambersInterviews
                  file={f}
                  write={write}
                  translation={prefs.translation}
                  still={prefs.still}
                />
              }
              finding={findingBlock}
            />
          )}
          {f.action === 'strip' && <TornPermitEvidence tapControls={prefs.tapControls} />}
          {f.action === 'rosa' && (
            <RosaInterview
              file={f}
              write={write}
              translation={prefs.translation}
              still={prefs.still}
            />
          )}
          {f.action === 'courtyardCam' && (
            <AuditWorkbench
              key="courtyardCam"
              step1Label="Mark 2 CCTV frames"
              step2Label="Question Tomas & answer"
              peekLabel="View CCTV"
              unverifiedPrompt="Question Tomas below, or peek back at the CCTV frames anytime."
              linked={!!auditLinked.courtyardCam}
              linkedSummary="Tomas dropped off booklets at 1:22 AM and rode out on his scooter at 1:29 AM."
              soundOn={prefs.sound}
              sfxVolume={prefs.sfxVolume}
              exhibits={(goStep2) => (
                <IntramurosCamera
                  key="courtyard"
                  mode="courtyard"
                  paused={paused}
                  offset={offset}
                  onOffset={(next) => {
                    setOffset(next)
                    setWrong(false)
                  }}
                  onMarkedComplete={(v) =>
                    setAuditLinked((cur) =>
                      cur.courtyardCam === v ? cur : { ...cur, courtyardCam: v },
                    )
                  }
                  onContinue={goStep2}
                />
              )}
              interview={
                <TomasInterview
                  file={f}
                  write={write}
                  translation={prefs.translation}
                  still={prefs.still}
                />
              }
              finding={findingBlock}
            />
          )}
          {f.action === 'vaultSync' && (
            <>
              <IntramurosCamera
                key="vaultSync"
                mode="vaultSync"
                paused={paused}
                offset={offset}
                onOffset={(next) => {
                  setOffset(next)
                  setWrong(false)
                }}
              />
              {intramurosAligned(offset) && (
                <div className="lab-unlock-note">
                  <FlaskConical size={18} />
                  <div>
                    <strong>Intramuros timeline synced · Dr. Soriano’s ML-25-0126 unlocked</strong>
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
    const feedback = wrong ? diagnoseIntramurosAccusation(suspect, findings) : null
    return (
      <article className="desk compact">
        <div className="body">
          <div className="label">Case 03 / Final assessment</div>
          <h2>Submit Intramuros findings</h2>
          <p>
            Identify the person responsible from all five suspects and choose exactly three findings
            supported by the evidence.
          </p>
          {intramurosSuspects.map((s) => (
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
            groups={intramurosAccuseGroups}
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
              const next = accuseIntramuros(f, suspect, findings)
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
            src="./art/intramurosend.webp"
            alt="Golden morning sunlight across the stone walls and cobblestones of Intramuros"
          />
          <span className="closed-stamp" aria-hidden="true">
            CASE CLOSED
          </span>
          <figcaption>Intramuros · After the investigation</figcaption>
        </figure>
        <div className="body">
          <div className="label">Case 03 / Closed</div>
          <h2>Selyo ng Lungsod</h2>
          <blockquote>
            <b>Det. Lia Dizon</b>“Tatlong distrito, isang pirma—hanggang loob ng Intramuros umabot
            ang sindikato, Det. {f.name}.”
            {prefs.translation && (
              <em>
                Three districts, one signature—the syndicate reached all the way inside Intramuros.
              </em>
            )}
          </blockquote>
          <p>
            The file identifies Deputy Licensing Chief Atty. Rafael Navarro for the ₱145,000 phantom
            franchise skim under die #09 and Mang Arturo Velasco’s basement vault death. Printshop
            operator Tomas Reyes is cleared by the 1:29 AM courtyard exit footage.
          </p>
          <section className="closure-findings" aria-label="Filed findings">
            <h3>Filed findings</h3>
            <ul>
              <li>
                <Check size={16} /> Tomas Reyes’s 1:29 AM scooter exit separated from the 1:38 AM
                basement vault entry.
              </li>
              <li>
                <Check size={16} /> Courtyard &amp; vault clocks reconciled (+5 min) and paired with
                Dr. Soriano’s report ML-25-0126.
              </li>
              <li>
                <Check size={16} /> ₱145,000 dual registry skim and counterfeit die #09 traced
                directly to Atty. Rafael Navarro (R.N.).
              </li>
            </ul>
          </section>
          <section className="epilogue-card" aria-label="Case 03 epilogue">
            <div className="label">After the arrest · Follow-up</div>
            {f.epilogueStep === 0 && (
              <button
                type="button"
                className="choice row"
                onClick={() => write({ ...f, epilogueStep: 1 })}
              >
                <span>Hand the restored Ombudsman folder to Elena Villanueva</span>
                <ArrowRight size={16} />
              </button>
            )}
            {f.epilogueStep >= 1 && (
              <div className="epilogue-beat">
                <img src="./art/elena.webp" alt="Elena Villanueva in Intramuros" />
                <div>
                  <blockquote>
                    <b>Elena Villanueva</b>“Hindi mawawalan ng saysay ang tatlumpung taon ni Mang
                    Arturo. Makakarating na sa Ombudsman ang lahat.”
                    {prefs.translation && (
                      <em>
                        Mang Arturo’s thirty years won’t go to waste. Every page is finally reaching
                        the Ombudsman.
                      </em>
                    )}
                  </blockquote>
                  {f.epilogueStep === 1 && (
                    <button
                      type="button"
                      className="choice row"
                      onClick={() => write({ ...f, epilogueStep: 2 })}
                    >
                      <span>Inspect the waterfront manifest clipped behind Navarro’s ledger</span>
                      <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              </div>
            )}
            {f.epilogueStep >= 2 && (
              <div className="next-case-lead">
                <div className="label">Follow-up lead · Case 04 (Tondo — Finale)</div>
                <p>
                  Folded behind Navarro’s chambers ledger is a customs release for surplus chassis
                  and forged fleet plates routed through <strong>Pier 14, Tondo</strong>—the final
                  link behind Quiapo, Binondo, and Intramuros.
                </p>
                {onOpenCase4 && (
                  <button
                    type="button"
                    className="primary mt-3"
                    onClick={onOpenCase4}
                  >
                    Continue to Case 04: Tondo <ArrowRight size={16} />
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

  const nextLead = intramurosNextLead(f)
  const labUnlocked = intramurosSolved(f, 'vaultSync')

  function runNextLead() {
    if (nextLead.kind === 'search' && nextLead.scene) {
      const done = intramurosScoreFor(f, nextLead.scene) > 0
      write(visitIntramuros(f, nextLead.scene, intramurosRoundQueue(nextLead.scene, done)))
    } else if (nextLead.kind === 'action' && nextLead.action) {
      write(openIntramurosAction(f, nextLead.action))
    } else if (nextLead.kind === 'accuse') {
      write({ ...f, stage: 'accuse' })
    } else if (nextLead.kind === 'ending') {
      write({ ...f, stage: 'ending' })
    }
  }
  const entries = intramurosJournal.filter((e) => e.unlocked(f))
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
              Case 03 / {f.closed ? 'Closed' : 'Intramuros'} · Mastery {intramurosEarnedStars(f)} /
              45 ★
            </div>
            <h2>Investigation board</h2>
          </div>
          {boardMode === 'full' && (
            <nav className="case-tabs" role="tablist" aria-label="Case 03 file sections">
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
            <StoryProgressStrip steps={intramurosStorySteps(f)} />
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
                <StoryProgressStrip steps={intramurosStorySteps(f)} />
                <NextLeadHero
                  lead={{
                    badge: nextLead.badge,
                    summary: nextLead.summary,
                    cta: nextLead.cta,
                    onAction: runNextLead,
                  }}
                />
            <div className="chapter-grid">
              {intramurosScenes.map((scene, i) => {
                const locked = !intramurosAvailable(f, scene)
                const completed = intramurosScoreFor(f, scene) > 0
                const relevant = intramurosActionIds.filter(
                  (id) => intramurosActionScene[id] === scene,
                )
                const state = locked ? 'is-locked' : completed ? 'is-cleared' : 'is-active'
                return (
                  <section
                    className={'location-card ' + state}
                    key={scene}
                    style={{ animationDelay: i * 45 + 'ms' }}
                  >
                    <div className="card-media">
                      <img src={intramurosPhotos[scene]} alt="" loading="lazy" />
                      <span className={'card-badge ' + state} aria-hidden="true">
                        {locked ? 'Locked' : completed ? 'Cleared' : 'New lead'}
                      </span>
                    </div>
                    <div className="location-info">
                      <div className="row">
                        <div className="label">Chapter {Math.floor(i / 2) + 1}</div>
                        <span
                          className="mini-stars"
                          aria-label={mastery(intramurosScoreFor(f, scene)) + ' of 5 stars'}
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              size={12}
                              className={mastery(intramurosScoreFor(f, scene)) >= n ? 'lit' : ''}
                            />
                          ))}
                        </span>
                      </div>
                      <h3>{intramurosSceneNames[scene]}</h3>
                      <button
                        className="choice row"
                        disabled={locked}
                        onClick={() =>
                          write(visitIntramuros(f, scene, intramurosRoundQueue(scene, completed)))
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
                          disabled={!completed || (!f.paid.includes(id) && intramurosStars(f) < 1)}
                          onClick={() => write(openIntramurosAction(f, id))}
                        >
                          {intramurosActions[id].title}
                          {intramurosSolved(f, id) ? (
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
            <section className="bonus-section" aria-label="Case 03 optional bonus challenges">
              <div className="label">Optional bonus challenges · Extra mastery stars</div>
              <div className="bonus-grid">
                {bonusIds.map((id, idx) => {
                  const meta = intramurosBonusMeta[id]
                  const unlocked = intramurosBonusAvailable(f, id)
                  const bScore = intramurosBonusScoreFor(f, id)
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
                          onClick={() => write(openIntramurosBonus(f, id))}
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
              disabled={!intramurosCanAccuse(f)}
              onClick={() => write({ ...f, stage: f.closed ? 'ending' : 'accuse' })}
            >
              {f.closed ? 'Review conclusion' : 'Submit final assessment'} <ArrowRight />
            </button>
            {!intramurosCanAccuse(f) && (
              <p className="fine">
                Complete the searches and evidence reviews to unlock the final assessment.
              </p>
            )}
          </div>
        )}

        {tab === 'evidence' && (
          <div key="evidence" className="tab-panel journal-view">
            <IntramurosTimeline
              file={f}
              onOpenAction={(action) => write({ ...f, stage: 'action', action })}
            />
            {pinnedEntries.length > 0 && (
              <div className="pinboard" aria-label="Pinned Intramuros findings">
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
                Search the permits counter and audit permit F-412 to log your first Intramuros
                findings.
              </p>
            ) : (
              <>
                <div className="filter-bar" role="group" aria-label="Filter Intramuros evidence">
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
            <IntramurosLab
              file={f}
              reducedGore={prefs.reducedGore}
              onOpenSync={
                f.paid.includes('vaultSync')
                  ? () => write({ ...f, stage: 'action', action: 'vaultSync' })
                  : undefined
              }
            />
          </div>
        )}

        {tab === 'suspects' && (
          <div key="suspects" className="tab-panel suspects-grid">
            {intramurosSuspects.map((s) => {
              const tag = suspectTags['c3-' + s.id]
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
                        onClick={() => toggleSuspectTag('c3-' + s.id, k)}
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
