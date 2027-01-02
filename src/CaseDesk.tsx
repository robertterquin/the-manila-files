import {
  ArrowRight,
  Award,
  Check,
  ChevronRight,
  FolderOpen,
  MapPin,
  RefreshCw,
  Star,
} from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  type FileState,
  ask,
  canAccuse,
  compare,
  isSolved,
  openAction,
  openLead,
  questions,
  replay,
  rudyDone,
  scoreFor,
  visit,
} from './case/investigation'
import { ChapterBanner, useMilestoneBanner } from './ChapterBanner'
import { quiapoNextLead } from './case/guided'
import { challengeMeta, evaluateRoundChallenges, recordChallengeRun } from './case/career'
import { bonus, mastery, total } from './case/search'
import { departures, plate, sceneNames, type Scene } from './case/terminal'

const sceneKeyClues: Record<Scene, string> = {
  terminal: 'Key evidence: License plate TVN 642 & Dispatch log',
  cab: 'Key evidence: Creased pink sales slip under the coin purse',
  counter: 'Key evidence: Paresan ni Tess duplicate order pad',
  shelf: 'Key evidence: Street camera remote & handwritten shift roster',
  garage: 'Key evidence: Brake service job card J-184 & side passage view',
  office: 'Key evidence: Driver deduction ledger, signed reconciliation & camera feed',
}
import { InvestigationDesk } from './EvidenceDesk'
import { SpokenLine } from './SpokenLine'
import { PresentShelf, type PresentOption } from './PresentShelf'
import { AnimatedPoints, MasteryStars } from './ResultsTally'

const rudyExhibits: readonly PresentOption[] = [
  {
    id: 'rudy-log',
    label: 'Dispatch Log (12:08 AM)',
    answer:
      'Teka, Detective—hindi ko napansin ’yang 12:08 na sulat! Baka sinulat ’yan nang lumabas ako para magkape.',
    translation:
      'Wait, Detective—I didn’t notice that 12:08 entry! Someone must have logged it while I stepped out for coffee.',
  },
  {
    id: 'rudy-plate',
    label: 'Plate TVN 642',
    answer:
      'Oo, plaka ni Mang Nestor ’yan—pero sigurado akong naka-parada ’yan pagkatapos ng alas-diyes!',
    translation: 'Yes, that’s Nestor’s plate—but I’m certain it stayed parked after ten!',
  },
]
import { BonusDifferences } from './BonusDifferences'
import { BonusReconstruction } from './BonusReconstruction'
import { BonusTimeAttack } from './BonusTimeAttack'
import { LiaHintToggle } from './GuidedBoard'
import type { BooleanSetting, SettingsState } from './App'

type Props = {
  file: FileState
  write: (f: FileState) => void
  prefs: SettingsState
  togglePref?: (k: BooleanSetting) => void
  paused: boolean
  home: () => void
  onOpenCase2?: () => void
}
export function CaseDesk({ file: f, write, prefs, togglePref, home, onOpenCase2, paused }: Props) {
  const [wrong, setWrong] = useState(false)
  const [presented, setPresented] = useState<PresentOption | null>(null)
  const answer = f.heard.at(-1)
  const reply = useRef<HTMLQuoteElement>(null)
  useLayoutEffect(() => {
    if (answer !== undefined) reply.current?.scrollIntoView?.({ block: 'nearest' })
  }, [answer])
  const { round: r } = f
  const { milestone, dismissMilestone } = useMilestoneBanner(
    'quiapo',
    [
      {
        id: 'q-ch2',
        unlocked: rudyDone(f) && isSolved(f, 'receipt'),
        tag: 'Chapter 2 unlocked',
        title: 'The Alibi',
        subtitle: 'Follow the pink receipt across the street to Paresan ni Tess.',
        kind: 'chapter',
      },
      {
        id: 'q-ch3',
        unlocked: isSolved(f, 'tess') && isSolved(f, 'street'),
        tag: 'Chapter 3 unlocked',
        title: 'The Repair Trail',
        subtitle: 'Migs is cleared — inspect the garage repair bay and office records.',
        kind: 'chapter',
      },
      {
        id: 'q-lab',
        unlocked: isSolved(f, 'sync'),
        tag: 'Lab Report ML-25-0118',
        title: 'Forensic Findings Ready',
        subtitle: 'Dr. Ana Soriano’s medico-legal report and −4 min clock sync are complete.',
        kind: 'lab',
      },
      {
        id: 'q-accuse',
        unlocked: canAccuse(f),
        tag: 'Final Assessment Ready',
        title: 'Name the Culprit',
        subtitle: 'Every Quiapo lead is verified — submit your evidence-backed assessment.',
        kind: 'finale',
      },
    ],
    { soundOn: prefs.sound, sfxVolume: prefs.sfxVolume, still: prefs.still },
  )
  useEffect(() => {
    if (f.stage === 'results' && r.queue.length === 0) {
      recordChallengeRun('quiapo', f.scene ?? 'terminal', r)
    }
  }, [f.stage, f.scene, r])
  const points = total(r)
  const tally = bonus(r)
  const score = scoreFor(f)
  const gained = mastery(score) - mastery(score - points)
  const terminal = !f.scene || f.scene === 'terminal'
  const board = () => write({ ...f, stage: 'hub' })
  const playAgain = () => write(replay(f))
  const tag = (
    <div className="label flex items-center gap-2">
      <i className="slashes" />
      Case 01 &nbsp; / &nbsp; Huling Biyahe
    </div>
  )
  if (f.stage === 'bonus' && f.bonusStage) {
    if (f.bonusStage === 'differences')
      return <BonusDifferences file={f} write={write} prefs={prefs} paused={paused} onBack={board} />
    if (f.bonusStage === 'reconstruction')
      return (
        <BonusReconstruction file={f} write={write} prefs={prefs} paused={paused} onBack={board} />
      )
    return <BonusTimeAttack file={f} write={write} prefs={prefs} paused={paused} onBack={board} />
  }
  if (['hub', 'action', 'accuse', 'ending'].includes(f.stage))
    return (
      <>
        <ChapterBanner milestone={milestone} onDismiss={dismissMilestone} />
        <InvestigationDesk
          file={f}
          write={write}
          translation={prefs.translation}
          reducedGore={prefs.reducedGore}
          tapControls={prefs.tapControls}
          still={prefs.still}
          soundOn={prefs.sound}
          sfxVolume={prefs.sfxVolume}
          onOpenCase2={onOpenCase2}
          paused={paused}
        />
      </>
    )
  if (f.stage === 'brief')
    return (
      <article className="desk opening-desk">
        <div className="photo">
          <img src="./art/lia.webp" alt="Detective Lia Dizon outside the Quiapo jeepney terminal" />
          <span className="place">
            <MapPin size={15} /> Quiapo · 06:20 AM · Pre-dawn arrival
          </span>
        </div>
        <div className="body">
          <div className="label">Case 01 &nbsp; / &nbsp; Opening</div>
          <h2>Huling Biyahe</h2>
          <p>
            After overnight rain in Quiapo, jeepney driver Nestor Reyes was found dead beside his
            vehicle shortly after midnight. Dispatcher Rudy Santos insists the jeep stayed parked
            all night.
          </p>
          <blockquote>
            <b>Det. Lia Dizon</b>“Det. {f.name}, bago tayo pumasok sa terminal, tingnan muna natin
            ang plaka at ’yung logbook.”
            {prefs.translation && (
              <em>Before we step inside the terminal, let’s check the plate and the logbook.</em>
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
                  Softens sensitive crime-scene and medical details while keeping all clues
                  searchable.
                </small>
              </span>
              <i />
            </button>
          )}
          <button className="primary" onClick={() => write({ ...f, stage: 'search' })}>
            Search the terminal <ArrowRight />
          </button>
          <button className="quiet" onClick={() => write({ ...f, stage: 'search' })}>
            Skip opening &amp; begin
          </button>
        </div>
      </article>
    )
  if (f.stage === 'results') {
    const nextLead = quiapoNextLead(f)
    const canJumpDirect =
      !terminal &&
      ((nextLead.kind === 'action' && nextLead.action) ||
        (nextLead.kind === 'search' && nextLead.scene && nextLead.scene !== f.scene) ||
        nextLead.kind === 'accuse')
    const runNextFromResults = () => {
      const fromHub: FileState = { ...f, stage: 'hub' }
      if (nextLead.kind === 'action' && nextLead.action) {
        write(openAction(fromHub, nextLead.action))
      } else if (nextLead.kind === 'search' && nextLead.scene) {
        write(visit(fromHub, nextLead.scene))
      } else if (nextLead.kind === 'accuse') {
        write({ ...f, stage: 'accuse' })
      } else {
        board()
      }
    }
    return (
      <article className="desk compact">
        <div className="body">
          {tag}
          <h2>Scene searched</h2>
          <MasteryStars count={mastery(score)} />
          <AnimatedPoints value={points} instant={prefs.still} />
          <p className="!my-2 text-sm">
            Objects {r.points.toLocaleString('en-US')} · Speed {tally.speed} · Accuracy{' '}
            {tally.accuracy} · Hints {tally.unused}
          </p>
          <div className="found-clue">{sceneKeyClues[f.scene ?? 'terminal']}</div>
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
            {!terminal
              ? sceneNames[f.scene!] + ' evidence collected.'
              : f.unlocked
                ? 'The dispatch log is already in your case file.'
                : 'Plate and dispatch log collected. Spend one star to check Rudy’s account.'}
          </p>
          {terminal && (
            <button className="primary" onClick={() => write(openLead(f))}>
              {f.matched ? 'Review interview' : f.unlocked ? 'Review log' : 'Examine log'}
              {!f.unlocked && (
                <span className="ml-auto flex gap-1">
                  1 <Star fill="currentColor" />
                </span>
              )}
              <ArrowRight />
            </button>
          )}
          {canJumpDirect && (
            <button className="primary" onClick={runNextFromResults}>
              {nextLead.cta} <ArrowRight />
            </button>
          )}
          <button className={terminal || canJumpDirect ? 'quiet' : 'primary'} onClick={board}>
            Investigation board <ArrowRight />
          </button>
          <button className="quiet" onClick={playAgain}>
            <RefreshCw /> Replay search
          </button>
        </div>
      </article>
    )
  }
  if (f.stage === 'log')
    return (
      <article className="desk compact">
        <div className="body">
          {tag}
          <h2>Dispatch log</h2>
          <p>Which departure matches the plate on Nestor’s jeep?</p>
          <div className="plate" aria-label={'License plate ' + plate}>
            {plate}
          </div>
          <LiaHintToggle
            plainGoal="Match Nestor’s jeepney plate (TVN 642) against the handwritten terminal departure log."
            hint="Look for exact plate TVN 642 in the list below — it logged a midnight departure at 12:08 AM."
          />
          <div className="ledger">
            {departures.map((row, i) => (
              <button
                key={row.time}
                onClick={() => {
                  const next = compare(f, i)
                  setWrong(next === f)
                  write(next)
                }}
              >
                <span>{row.day}</span>
                <b>{row.time}</b>
                <strong>{row.plate}</strong>
                <ChevronRight size={16} />
              </button>
            ))}
          </div>
          <p className="fine" role="status">
            {wrong
              ? 'Different plate. Check the last three digits and try again.'
              : 'Select the matching entry. Retries are free.'}
          </p>
        </div>
      </article>
    )
  if (f.stage === 'interview') {
    const show = answer === undefined ? null : questions[answer]
    return (
      <article className="desk interview">
        <div key={presented?.id ?? 'base'} className={'photo' + (presented ? ' is-confronted' : '')}>
          <img src="./art/rudy.webp" alt="Dispatcher Rudy Santos at the terminal" />
          <span className="place">Witness interview</span>
        </div>
        <div className="body">
          {tag}
          <h2>Rudy Santos</h2>
          <SpokenLine
            blockRef={reply}
            speaker={presented ? 'Dispatcher · Exhibit reaction' : 'Dispatcher'}
            text={
              presented
                ? presented.answer
                : show
                  ? show.answer.slice(1, -1)
                  : 'Sandali lang, Detective. Ano po ang gusto ninyong malaman?'
            }
            translation={
              presented
                ? presented.translation
                : (show?.translation ?? 'One moment, Detective. What would you like to know?')
            }
            showTranslation={prefs.translation}
            instant={prefs.still}
            reaction={!!presented}
          />
          {questions.map((q, i) => (
            <button
              className="choice row"
              key={q.ask}
              aria-pressed={!presented && answer === i}
              onClick={() => {
                setPresented(null)
                write(ask(f, i))
              }}
            >
              {q.ask}
              {f.heard.includes(i) ? <Check size={18} /> : <ChevronRight size={18} />}
            </button>
          ))}
          <PresentShelf
            items={rudyExhibits}
            activeId={presented?.id ?? null}
            onPresent={(item) => setPresented(item)}
          />
          {f.heard.includes(2) && (
            <button className="primary mt-4" onClick={() => write({ ...f, stage: 'report' })}>
              Compare with the log <ArrowRight />
            </button>
          )}
        </div>
      </article>
    )
  }
  return (
    <article className="desk compact">
      <div className="body">
        {tag}
        <h2>A contradiction</h2>
        <blockquote>
          <b>Rudy’s statement</b>The jeep stayed parked after 10 p.m.
        </blockquote>
        <blockquote>
          <b>Dispatch record</b>
          {plate} left at 12:08 a.m. No driver is named.
        </blockquote>
        <p>
          The record contradicts Rudy, but it can’t tell us who was driving. The next lead is inside
          the cab.
        </p>
        <button className="primary" onClick={board}>
          Continue investigation <ArrowRight />
        </button>
        <button className="quiet" onClick={home}>
          <FolderOpen />
          Return to menu
        </button>
        <div className="row">
          <button className="quiet" onClick={playAgain}>
            <RefreshCw />
            Replay
          </button>
          <button className="quiet" onClick={() => write({ ...f, stage: 'interview' })}>
            Review interview
          </button>
        </div>
      </div>
    </article>
  )
}
