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
  accuseTondo,
  diagnoseTondoAccusation,
  openTondoAction,
  openTondoBonus,
  recordTondoBonusScore,
  solveTondoAction,
  tondoActionIds,
  tondoActionScene,
  tondoAvailable,
  tondoBonus,
  tondoBonusAvailable,
  tondoBonusScoreFor,
  tondoCanAccuse,
  tondoEarnedStars,
  tondoPhotos,
  tondoSceneNames,
  tondoScenes,
  tondoScoreFor,
  tondoSolved,
  tondoStars,
  tondoTotal,
  visitTondo,
  type TondoActionId,
  type TondoScene,
  type TondoState,
} from './case/tondo'
import { bonusIds, bonusMastery } from './case/bonus'
import { piergateDifferences, tondoBonusMeta } from './case/tondoBonus'
import { challengeMeta, evaluateRoundChallenges, recordChallengeRun } from './case/career'
import { tondoJournal, tondoSuspects } from './case/tondoCast'
import {
  tondoAccuseGroups,
  tondoActionGuides,
  tondoNextLead,
  tondoStorySteps,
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
  tondoCenter,
  tondoHitTest,
  tondoRoundQueue,
  tondoSceneItems,
  tondoTargets,
  type TondoTarget,
} from './case/tondoScenes'
import { mastery } from './case/search'
import { BonusDifferences } from './BonusDifferences'
import { BonusReconstruction } from './BonusReconstruction'
import { BonusTimeAttack } from './BonusTimeAttack'
import { DualManifestEvidence, TornSealEvidence, WaybillAuditEvidence } from './TondoExhibits'
import {
  BongInterview,
  BrokerageInterviews,
  CardoInterview,
  CecilInterview,
} from './TondoInterviews'
import { TondoCamera, tondoAligned } from './TondoCamera'
import { TondoLab } from './TondoLab'
import { TondoTimeline } from './CaseTimeline'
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

const tondoKeyClues: Record<TondoScene, string> = {
  piergate:
    'Key evidence: Flatbed NCB-814 waybill W-714 carrying counterfeit Intramuros Die #09 & vehicle logbook',
  warehouse: 'Key evidence: Heavy 36-inch bolt cutter & torn red container seal tag C-414',
  carenderia: 'Key evidence: 1:55 AM pink coffee order pad & pier-side witness Aling Cecil',
  dockyard: 'Key evidence: Pier 14 container apron forklift log & Harbor Star searchlight CCTV',
  brokerage:
    'Key evidence: Dual customs manifests M-414 (₱480,000) vs. M-414-R (₱160,000) signed C.D.R.',
  berth: 'Key evidence: Override RFID keycard P-01 log & Berth 4 control room CCTV monitors',
}

const tondoActions: Record<
  TondoActionId,
  {
    title: string
    question: string
    options: [string, string][]
    feedback: string
  }
> = {
  waybill: {
    title: 'Audit waybill W-714 & interview Cardo',
    question: 'How did flatbed NCB-814 slip unmanifested chassis past Pier 14 Gatehouse?',
    options: [
      ['valid-ppa', 'Waybill W-714 carried a genuine Manila Port Authority Seal #14'],
      [
        'forged-sticker',
        'Waybill W-714 reused counterfeit Intramuros Die #09 to bypass gate inspection',
      ],
      ['night-closed', 'Gate 14 remained closed to all cargo trucks after midnight'],
    ],
    feedback:
      'Compare the genuine PPA Seal #14 gate pass against NCB-814’s waybill W-714 and the Precinct Inter-District Alert.',
  },
  seals: {
    title: 'Align torn seal tag C-414',
    question: 'What does the restored Bay 7 red customs seal tag establish?',
    options: [
      ['cardo-card', 'Mang Cardo held Berth 4 override badge P-01'],
      [
        'cdr-p01',
        'Container CH-414 was released under initials “C.D.R.” and linked to Berth 4 override RFID P-01',
      ],
      ['scrap-only', 'The seal tag only documented empty wooden pallets'],
    ],
    feedback:
      'Align the jagged tear on red seal tag C-414 and compare the release initials against the Berth 4 RFID roster.',
  },
  cecil: {
    title: 'Interview Aling Cecil',
    question: 'What observations from Aling Cecil anchor the Pier 14 timeline?',
    options: [
      ['closed-rain', 'The pier carenderia closed before 1:00 AM due to rain'],
      [
        'coffee-radio',
        'Capt. Danny clutched red seal tag C-414 at 1:55 AM and radioed Berth 4 to hold MV Lakambini',
      ],
      ['exact-minute', 'She timed the Berth 4 confrontation to the exact second'],
    ],
    feedback:
      'Review the 1:55 AM pink order pad alongside Cecil’s observations about red seal tag C-414 and the brokerage stairs.',
  },
  apronCam: {
    title: 'Review apron CCTV & interview Bong',
    question: 'What do the apron frames and Bong Pascual’s statement establish?',
    options: [
      ['bong-stayed', 'Bong stayed beside container CH-414 past 2:15 AM'],
      [
        'bong-cleared',
        'Bong hauled crate CH-414 at 2:04 AM and returned empty-handed to the repair shed by 2:10 AM',
      ],
      ['no-forklift', 'No forklift crossed the Pier 14 apron after 2:00 AM'],
    ],
    feedback:
      'Check Bong’s 2:10 AM return frame on apron CCTV and what Capt. Danny did when crate CH-414 arrived.',
  },
  manifest: {
    title: 'Reconcile dual manifests & interview staff',
    question: 'What explains Capt. Danny’s berth hold and the Season 01 smuggling chain?',
    options: [
      ['gerry-typo', 'Gerry Ocampo miscalculated routine scrap-iron tonnage'],
      [
        'clarissa-smuggled',
        'Atty. Clarissa Del Rosario (C.D.R.) swapped M-414 (₱480,000 chassis) for M-414-R (₱160,000 scrap) hiding ₱320,000 linked to J-184, B-409, and F-412',
      ],
      ['arturo-forged', 'Capt. Arturo Valenzuela forged the customs valuation from the bridge'],
    ],
    feedback:
      'Compare Gerry’s ₱480,000 manifest M-414 against the ₱160,000 scrap filing M-414-R signed C.D.R.',
  },
  berthSync: {
    title: 'Align apron & Berth 4 clocks',
    question: 'Which correction aligns both shared harbor events across the apron and Berth 4 feeds?',
    options: [
      ['minus7', 'Subtract seven minutes from the Berth 4 clock'],
      ['plus7', 'Add seven minutes to the Berth 4 clock'],
    ],
    feedback:
      'The Berth 4 clock runs seven minutes slow on both Tugboat searchlight and Gantry crane transit.',
  },
}

type HubTab = 'scenes' | 'evidence' | 'lab' | 'suspects'

export function TondoCase({
  file: f,
  write,
  prefs,
  togglePref,
  onOpenSyndicate,
  paused = false,
}: {
  file: TondoState
  write: (f: TondoState) => void
  prefs: SettingsState
  togglePref?: (k: BooleanSetting) => void
  onOpenSyndicate?: () => void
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
    'tondo',
    [
      {
        id: 't-ch2',
        unlocked: tondoSolved(f, 'waybill') && tondoSolved(f, 'seals'),
        tag: 'Chapter 2 unlocked',
        title: 'The Pier Apron',
        subtitle: 'Follow red seal C-414 to Aling Cecil’s carenderia and the container apron.',
        kind: 'chapter',
      },
      {
        id: 't-ch3',
        unlocked: tondoSolved(f, 'cecil') && tondoSolved(f, 'apronCam'),
        tag: 'Chapter 3 unlocked',
        title: 'Berth 4 Override',
        subtitle: 'Bong Pascual is cleared — inspect the brokerage office and Berth 4 control room.',
        kind: 'chapter',
      },
      {
        id: 't-lab',
        unlocked: tondoSolved(f, 'berthSync'),
        tag: 'Lab Report ML-25-0201',
        title: 'Forensic Findings Ready',
        subtitle: 'Dr. Ana Soriano’s final report and +7 min Berth 4 clock sync are complete.',
        kind: 'lab',
      },
      {
        id: 't-accuse',
        unlocked: tondoCanAccuse(f),
        tag: 'Season 01 Finale Ready',
        title: 'Dismantle the Manila Syndicate',
        subtitle: 'Every Pier 14 lead is verified — name the syndicate architect.',
        kind: 'finale',
      },
    ],
    { soundOn: prefs.sound, sfxVolume: prefs.sfxVolume, still: prefs.still },
  )

  useEffect(() => {
    if (f.stage === 'results' && f.round.queue.length === 0) {
      recordChallengeRun('tondo', f.scene, f.round)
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
            originalPhoto: './art/piergate.webp',
            alteredPhoto: './art/piergatediff.webp',
            originalLabel: 'Original gatehouse',
            alteredLabel: 'Altered view',
            sceneAlt: 'of the Pier 14 security gatehouse',
            completionCopy:
              'All five Pier 14 gatehouse differences logged. Mastery progress saved to Case 04.',
            spots: piergateDifferences,
            totalScore: tondoBonusScoreFor(f, 'differences'),
            onRecordScore: (pts) => write(recordTondoBonusScore(f, 'differences', pts)),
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
            photo: './art/carenderia.webp',
            completionCopy:
              'Pier-side carenderia photograph restored. Mastery progress saved to Case 04.',
            totalScore: tondoBonusScoreFor(f, 'reconstruction'),
            onRecordScore: (pts) => write(recordTondoBonusScore(f, 'reconstruction', pts)),
          }}
        />
      )
    return (
      <BonusTimeAttack
        prefs={prefs}
        paused={paused}
        onBack={hub}
        config={{
          photo: './art/berth.webp',
          alt: 'Pier 14 Berth 4 control room rapid search scene',
          heading: 'Berth 4 control room rapid search',
          intro:
            'Search the Berth 4 control room at 2,500 points per find. Choose the 45-second speed challenge or the untimed relaxed alternative.',
          completionCopy: 'Mastery score banked to Case 04.',
          items: tondoSceneItems('berth'),
          labelOf: (id, local) => tondoTargets[id as TondoTarget][local ? 1 : 0],
          centerOf: (id) => tondoCenter(id as TondoTarget),
          hitTest: tondoHitTest,
          totalScore: tondoBonusScoreFor(f, 'timeAttack'),
          onRecordScore: (pts) => write(recordTondoBonusScore(f, 'timeAttack', pts)),
        }}
      />
    )
  }

  if (f.stage === 'brief') {
    return (
      <article className="desk opening-desk">
        <div className="photo">
          <img src="./art/lia.webp" alt="Detective Lia Dizon briefing the Case 04 Finale in Tondo" />
          <span className="place">
            <MapPin size={15} /> Pier 14, Tondo · 04:15 AM · Season 01 Finale
          </span>
        </div>
        <div className="body">
          <div className="label">Case 04 &nbsp; / &nbsp; Huling Pantalan (Season 01 Finale)</div>
          <h2>Last Pier</h2>
          <p>
            The customs release hidden behind Atty. Navarro’s Intramuros ledger leads straight to{' '}
            <strong>Pier 14, Manila North Harbor</strong>. Veteran Port Inspector{' '}
            <strong>Capt. Danilo “Danny” Magsaysay</strong> was struck down on the wet Berth 4 apron
            after halting container <strong>CH-414</strong>—loaded with forged-plate jeepney chassis
            bound for <em>MV Lakambini</em> before the 2:30 AM ebb tide.
          </p>
          <blockquote>
            <b>Det. Lia Dizon</b>“Det. {f.name}, mula Quiapo, Binondo, at Intramuros—dito sa Pier 14
            nagtatapos ang buong sindikato. Simulan natin sa gatehouse.”
            {prefs.translation && (
              <em>
                From Quiapo, Binondo, and Intramuros—the entire syndicate ends right here at Pier
                14. Let’s start at the gatehouse.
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
            Search Pier 14 gatehouse <ArrowRight />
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
    const points = tondoTotal(r)
    const tally = tondoBonus(r)
    const score = tondoScoreFor(f, f.scene)
    const gained = mastery(score) - mastery(score - points)
    const nextLead = tondoNextLead(f)
    const canJumpDirect =
      (nextLead.kind === 'action' && nextLead.action) ||
      (nextLead.kind === 'search' && nextLead.scene && nextLead.scene !== f.scene) ||
      nextLead.kind === 'accuse'
    const runNextFromResults = () => {
      const fromHub: TondoState = { ...f, stage: 'hub' }
      if (nextLead.kind === 'action' && nextLead.action) {
        write(openTondoAction(fromHub, nextLead.action))
      } else if (nextLead.kind === 'search' && nextLead.scene) {
        write(
          visitTondo(
            fromHub,
            nextLead.scene,
            tondoRoundQueue(nextLead.scene, tondoScoreFor(f, nextLead.scene) > 0),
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
          <div className="label">Case 04 &nbsp; / &nbsp; Huling Pantalan</div>
          <h2>Scene searched</h2>
          <MasteryStars count={mastery(score)} />
          <AnimatedPoints value={points} instant={prefs.still} />
          <p className="!my-2 text-sm">
            Objects {r.points.toLocaleString('en-US')} · Speed {tally.speed} · Accuracy{' '}
            {tally.accuracy} · Hints {tally.unused}
          </p>
          <div className="found-clue">{tondoKeyClues[f.scene]}</div>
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
            {tondoSceneNames[f.scene]} evidence logged in Case 04.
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
            onClick={() => write(visitTondo(f, f.scene, tondoRoundQueue(f.scene, true)))}
          >
            <RefreshCw /> Replay search
          </button>
        </div>
      </article>
    )
  }

  if (f.stage === 'action' && f.action) {
    const a = tondoActions[f.action]
    const findingBlock = (
      <>
        <LiaHintToggle
          key={f.action}
          plainGoal={tondoActionGuides[f.action].plainGoal}
          hint={tondoActionGuides[f.action].hint}
        />
        <p>{a.question}</p>
        {f.action === 'berthSync' ? (
          <button
            className="primary"
            onClick={() => {
              if (!tondoAligned(offset)) {
                setWrong(true)
                return
              }
              write(solveTondoAction(f, 'plus7'))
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
                const next = solveTondoAction(f, id)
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
          role={f.action === 'berthSync' ? undefined : 'status'}
          aria-live="polite"
        >
          {wrong ? a.feedback : 'Retries and reviews are free.'}
        </p>
      </>
    )
    const isTwoStep = f.action === 'waybill' || f.action === 'manifest' || f.action === 'apronCam'
    return (
      <article className="desk exhibit-desk">
        <div className="body">
          <div className="label">Case 04 / Evidence review</div>
          <h2>{a.title}</h2>
          {f.action === 'waybill' && (
            <AuditWorkbench
              key="waybill"
              step1Label="Compare gate passes"
              step2Label="Question Cardo & answer"
              linked={!!auditLinked.waybill}
              linkedSummary="Waybill W-714 reused seized Intramuros Die #09."
              soundOn={prefs.sound}
              sfxVolume={prefs.sfxVolume}
              exhibits={(goStep2) => (
                <WaybillAuditEvidence
                  onLinkedChange={(v) =>
                    setAuditLinked((cur) => (cur.waybill === v ? cur : { ...cur, waybill: v }))
                  }
                  onContinue={goStep2}
                />
              )}
              interview={
                <CardoInterview
                  file={f}
                  write={write}
                  translation={prefs.translation}
                  still={prefs.still}
                />
              }
              finding={findingBlock}
            />
          )}
          {f.action === 'manifest' && (
            <AuditWorkbench
              key="manifest"
              step1Label="Compare manifests"
              step2Label="Question staff & answer"
              linked={!!auditLinked.manifest}
              linkedSummary="₱480,000 chassis manifest M-414 swapped for ₱160,000 scrap filing M-414-R."
              soundOn={prefs.sound}
              sfxVolume={prefs.sfxVolume}
              exhibits={(goStep2) => (
                <DualManifestEvidence
                  onLinkedChange={(v) =>
                    setAuditLinked((cur) => (cur.manifest === v ? cur : { ...cur, manifest: v }))
                  }
                  onContinue={goStep2}
                />
              )}
              interview={
                <BrokerageInterviews
                  file={f}
                  write={write}
                  translation={prefs.translation}
                  still={prefs.still}
                />
              }
              finding={findingBlock}
            />
          )}
          {f.action === 'seals' && <TornSealEvidence tapControls={prefs.tapControls} />}
          {f.action === 'cecil' && (
            <CecilInterview
              file={f}
              write={write}
              translation={prefs.translation}
              still={prefs.still}
            />
          )}
          {f.action === 'apronCam' && (
            <AuditWorkbench
              key="apronCam"
              step1Label="Mark 2 CCTV frames"
              step2Label="Question Bong & answer"
              peekLabel="View CCTV"
              unverifiedPrompt="Question foreman Bong below, or peek back at the CCTV frames anytime."
              linked={!!auditLinked.apronCam}
              linkedSummary="Bong hauled crate CH-414 at 2:04 AM and returned empty-handed by 2:10 AM."
              soundOn={prefs.sound}
              sfxVolume={prefs.sfxVolume}
              exhibits={(goStep2) => (
                <TondoCamera
                  key="apron"
                  mode="apron"
                  paused={paused}
                  offset={offset}
                  onOffset={(next) => {
                    setOffset(next)
                    setWrong(false)
                  }}
                  onMarkedComplete={(v) =>
                    setAuditLinked((cur) => (cur.apronCam === v ? cur : { ...cur, apronCam: v }))
                  }
                  onContinue={goStep2}
                />
              )}
              interview={
                <BongInterview
                  file={f}
                  write={write}
                  translation={prefs.translation}
                  still={prefs.still}
                />
              }
              finding={findingBlock}
            />
          )}
          {f.action === 'berthSync' && (
            <>
              <TondoCamera
                key="berthSync"
                mode="berthSync"
                paused={paused}
                offset={offset}
                onOffset={(next) => {
                  setOffset(next)
                  setWrong(false)
                }}
              />
              {tondoAligned(offset) && (
                <div className="lab-unlock-note">
                  <FlaskConical size={18} />
                  <div>
                    <strong>Pier 14 timeline synced · Dr. Soriano’s ML-25-0201 unlocked</strong>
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
    const feedback = wrong ? diagnoseTondoAccusation(suspect, findings) : null
    return (
      <article className="desk compact">
        <div className="body">
          <div className="label">Case 04 / Season 01 Final Assessment</div>
          <h2>Submit Pier 14 findings</h2>
          <p>
            Identify the architect responsible from all five suspects and choose exactly three
            findings supported by the Pier 14 evidence.
          </p>
          {tondoSuspects.map((s) => (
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
            groups={tondoAccuseGroups}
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
              const next = accuseTondo(f, suspect, findings)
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
            src="./art/tondoend.webp"
            alt="Golden sunrise breaking over Manila Bay and Pier 14 container cranes beside two steaming coffee cups and a twine-tied dossier"
          />
          <span className="closed-stamp" aria-hidden="true">
            SEASON 01 CLOSED
          </span>
          <figcaption>Pier 14, Manila Bay · Dawn after the syndicate fell</figcaption>
        </figure>
        <div className="body">
          <div className="label">Case 04 / Season 01 · After Dark Complete</div>
          <h2>Huling Pantalan</h2>
          <blockquote>
            <b>Det. Lia Dizon</b>“Apat na distrito, isang mahabang gabi—tapos na ang J-184
            sindikato, Det. {f.name}. Tara, kape muna sa may pantalan.”
            {prefs.translation && (
              <em>
                Four districts, one long night—the J-184 syndicate is finished. Come on, let’s grab
                coffee by the pier.
              </em>
            )}
          </blockquote>
          <p>
            The final Season 01 dossier charges Atty. Clarissa Del Rosario as the customs brokerage
            architect behind the Manila fleet smuggling ring—uniting Cora Lim’s Quiapo deductions,
            Marco Chua’s Binondo twin ledgers, and Atty. Rafael Navarro’s Intramuros Die #09 permits
            with Capt. Danilo Magsaysay’s death at Berth 4. Forklift foreman Bong Pascual and Capt.
            Arturo Valenzuela are fully cleared by synchronized harbor records.
          </p>
          <section className="closure-findings" aria-label="Filed findings">
            <h3>Filed Season 01 findings</h3>
            <ul>
              <li>
                <Check size={16} /> Bong Pascual’s 2:10 AM apron return separated from the 2:13 AM
                RFID P-01 Berth 4 unlock.
              </li>
              <li>
                <Check size={16} /> Container apron &amp; Berth 4 clocks reconciled (+7 min) and
                paired with Dr. Soriano’s report ML-25-0201.
              </li>
              <li>
                <Check size={16} /> ₱320,000 dual-manifest concealment (M-414 vs. M-414-R) traced
                to Atty. Clarissa Del Rosario (C.D.R.), dismantling the entire Season 01 pipeline.
              </li>
            </ul>
          </section>
          <section className="epilogue-card" aria-label="Season 01 Finale epilogue">
            <div className="label">Manila Bay Dawn · Season 01 Epilogue</div>
            {f.epilogueStep === 0 && (
              <button
                type="button"
                className="choice row"
                onClick={() => write({ ...f, epilogueStep: 1 })}
              >
                <span>Seal the Season 01 indictment packet with Gerry Ocampo</span>
                <ArrowRight size={16} />
              </button>
            )}
            {f.epilogueStep >= 1 && (
              <div className="epilogue-beat">
                <img src="./art/gerry.webp" alt="Gerry Ocampo at Pier 14" />
                <div>
                  <blockquote>
                    <b>Gerry Ocampo</b>“Pinigil ni Capt. Danny ang barko dahil alam niyang may
                    magpapatuloy ng laban. Salamat po, Detective—buong Pier 14 ang utang sa inyo.”
                    {prefs.translation && (
                      <em>
                        Capt. Danny held that ship because he knew someone would finish the fight.
                        Thank you, Detective—all of Pier 14 owes you.
                      </em>
                    )}
                  </blockquote>
                  {f.epilogueStep === 1 && (
                    <button
                      type="button"
                      className="choice row"
                      onClick={() => write({ ...f, epilogueStep: 2 })}
                    >
                      <span>Tie the Season 01 dossier ribbon as sunrise breaks over Manila Bay</span>
                      <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              </div>
            )}
            {f.epilogueStep >= 2 && (
              <div className="next-case-lead">
                <div className="label">Season 01 · After Dark — Complete</div>
                <p>
                  All four Manila cases — <strong>Quiapo</strong>, <strong>Binondo</strong>,{' '}
                  <strong>Intramuros</strong>, and <strong>Tondo</strong> — are now linked across
                  the Season 01 Syndicate Board. Replay any district for 5★ mastery, earn all 72
                  Case Archive ribbons, or take on the Daily Manila Dispatch.
                </p>
                {onOpenSyndicate && (
                  <button
                    type="button"
                    className="primary mt-3"
                    onClick={onOpenSyndicate}
                  >
                    Inspect completed Syndicate Board <ArrowRight size={16} />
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

  const nextLead = tondoNextLead(f)
  const labUnlocked = tondoSolved(f, 'berthSync')

  function runNextLead() {
    if (nextLead.kind === 'search' && nextLead.scene) {
      const done = tondoScoreFor(f, nextLead.scene) > 0
      write(visitTondo(f, nextLead.scene, tondoRoundQueue(nextLead.scene, done)))
    } else if (nextLead.kind === 'action' && nextLead.action) {
      write(openTondoAction(f, nextLead.action))
    } else if (nextLead.kind === 'accuse') {
      write({ ...f, stage: 'accuse' })
    } else if (nextLead.kind === 'ending') {
      write({ ...f, stage: 'ending' })
    }
  }
  const entries = tondoJournal.filter((e) => e.unlocked(f))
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
              Case 04 / {f.closed ? 'Closed' : 'Tondo'} · Mastery {tondoEarnedStars(f)} / 45 ★
            </div>
            <h2>Investigation board</h2>
          </div>
          {boardMode === 'full' && (
            <nav className="case-tabs" role="tablist" aria-label="Case 04 file sections">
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
            <StoryProgressStrip steps={tondoStorySteps(f)} />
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
                <StoryProgressStrip steps={tondoStorySteps(f)} />
                <NextLeadHero
                  lead={{
                    badge: nextLead.badge,
                    summary: nextLead.summary,
                    cta: nextLead.cta,
                    onAction: runNextLead,
                  }}
                />
            <div className="chapter-grid">
              {tondoScenes.map((scene, i) => {
                const locked = !tondoAvailable(f, scene)
                const completed = tondoScoreFor(f, scene) > 0
                const relevant = tondoActionIds.filter((id) => tondoActionScene[id] === scene)
                const state = locked ? 'is-locked' : completed ? 'is-cleared' : 'is-active'
                return (
                  <section
                    className={'location-card ' + state}
                    key={scene}
                    style={{ animationDelay: i * 45 + 'ms' }}
                  >
                    <div className="card-media">
                      <img src={tondoPhotos[scene]} alt="" loading="lazy" />
                      <span className={'card-badge ' + state} aria-hidden="true">
                        {locked ? 'Locked' : completed ? 'Cleared' : 'New lead'}
                      </span>
                    </div>
                    <div className="location-info">
                      <div className="row">
                        <div className="label">Chapter {Math.floor(i / 2) + 1}</div>
                        <span
                          className="mini-stars"
                          aria-label={mastery(tondoScoreFor(f, scene)) + ' of 5 stars'}
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              size={12}
                              className={mastery(tondoScoreFor(f, scene)) >= n ? 'lit' : ''}
                            />
                          ))}
                        </span>
                      </div>
                      <h3>{tondoSceneNames[scene]}</h3>
                      <button
                        className="choice row"
                        disabled={locked}
                        onClick={() =>
                          write(visitTondo(f, scene, tondoRoundQueue(scene, completed)))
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
                          disabled={!completed || (!f.paid.includes(id) && tondoStars(f) < 1)}
                          onClick={() => write(openTondoAction(f, id))}
                        >
                          {tondoActions[id].title}
                          {tondoSolved(f, id) ? (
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
            <section className="bonus-section" aria-label="Case 04 optional bonus challenges">
              <div className="label">Optional bonus challenges · Extra mastery stars</div>
              <div className="bonus-grid">
                {bonusIds.map((id, idx) => {
                  const meta = tondoBonusMeta[id]
                  const unlocked = tondoBonusAvailable(f, id)
                  const bScore = tondoBonusScoreFor(f, id)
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
                          onClick={() => write(openTondoBonus(f, id))}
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
              disabled={!tondoCanAccuse(f)}
              onClick={() => write({ ...f, stage: f.closed ? 'ending' : 'accuse' })}
            >
              {f.closed ? 'Review conclusion' : 'Submit final assessment'} <ArrowRight />
            </button>
            {!tondoCanAccuse(f) && (
              <p className="fine">
                Complete the searches and evidence reviews to unlock the final assessment.
              </p>
            )}
          </div>
        )}

        {tab === 'evidence' && (
          <div key="evidence" className="tab-panel journal-view">
            <TondoTimeline
              file={f}
              onOpenAction={(action) => write({ ...f, stage: 'action', action })}
            />
            {pinnedEntries.length > 0 && (
              <div className="pinboard" aria-label="Pinned Tondo findings">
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
                Search Pier 14 gatehouse and audit waybill W-714 to log your first Tondo findings.
              </p>
            ) : (
              <>
                <div className="filter-bar" role="group" aria-label="Filter Tondo evidence">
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
            <TondoLab
              file={f}
              reducedGore={prefs.reducedGore}
              onOpenSync={
                f.paid.includes('berthSync')
                  ? () => write({ ...f, stage: 'action', action: 'berthSync' })
                  : undefined
              }
            />
          </div>
        )}

        {tab === 'suspects' && (
          <div key="suspects" className="tab-panel suspects-grid">
            {tondoSuspects.map((s) => {
              const tag = suspectTags['c4-' + s.id]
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
                        onClick={() => toggleSuspectTag('c4-' + s.id, k)}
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
