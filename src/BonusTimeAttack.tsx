import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Clock3, Coffee, Lightbulb, RefreshCw, Star, Zap } from 'lucide-react'
import type { SettingsState } from './App'
import { bonusMastery, timeAttackScore } from './case/bonus'
import { bonusScoreFor, recordBonusScore, type FileState } from './case/investigation'
import { center, hitTest, photos, sceneItems, targets, type Target } from './case/terminal'
import { sound } from './audio'

export type BonusTimeAttackConfig = {
  photo: string
  alt: string
  heading: string
  intro: string
  completionCopy: string
  items: readonly string[]
  labelOf: (id: string, local: boolean) => string
  centerOf: (id: string) => { x: number; y: number }
  hitTest: (
    active: readonly string[],
    rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
    x: number,
    y: number,
  ) => string | null
  totalScore: number
  onRecordScore: (points: number) => void
}

type Props = {
  file?: FileState
  write?: (f: FileState) => void
  config?: BonusTimeAttackConfig
  prefs: SettingsState
  paused: boolean
  onBack: () => void
}

type Mode = 'timed' | 'relaxed'

function shuffledPool(items: readonly string[]): string[] {
  const pool = [...items]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool
}

const defaultGarageItems = sceneItems('garage')

export function BonusTimeAttack({ file, write, config, prefs, paused, onBack }: Props) {
  const poolItems = config?.items ?? defaultGarageItems
  const photo = config?.photo ?? photos.garage
  const alt = config?.alt ?? 'Quiapo repair bay rapid search scene'
  const heading = config?.heading ?? 'Repair bay rapid search'
  const intro =
    config?.intro ??
    'Search the Quiapo repair bay at 2,500 points per find. Choose the 45-second speed challenge or the untimed relaxed alternative.'
  const completionCopy = config?.completionCopy ?? 'Mastery score banked to Case 01.'
  const labelOf =
    config?.labelOf ?? ((id: string, local: boolean) => targets[id as Target][local ? 1 : 0])
  const centerOf = config?.centerOf ?? ((id: string) => center(id as Target))
  const hitTestScene =
    config?.hitTest ??
    ((activeIds: readonly string[], rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>, x: number, y: number) =>
      hitTest(activeIds as Target[], rect, x, y))
  const totalScore = config
    ? config.totalScore
    : file
      ? bonusScoreFor(file, 'timeAttack')
      : 0

  const [mode, setMode] = useState<Mode | null>(null)
  const [queue, setQueue] = useState<string[]>(() => shuffledPool(poolItems))
  const [finds, setFinds] = useState(0)
  const [remainingMs, setRemainingMs] = useState(45_000)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [hints, setHints] = useState(3)
  const [hinted, setHinted] = useState<string | null>(null)
  const [finished, setFinished] = useState<{ cleared: boolean; points: number } | null>(null)
  const finishedRef = useRef(false)
  const findsRef = useRef(0)
  const recordRef = useRef<(points: number) => void>(() => {})

  useEffect(() => {
    recordRef.current = (points: number) => {
      if (config) config.onRecordScore(points)
      else if (file && write) write(recordBonusScore(file, 'timeAttack', points))
    }
  }, [config, file, write])

  const active = queue.slice(0, 4)

  const elapsedRef = useRef(0)
  const remainingRef = useRef(45_000)

  function begin(nextMode: Mode) {
    finishedRef.current = false
    findsRef.current = 0
    elapsedRef.current = 0
    remainingRef.current = 45_000
    setMode(nextMode)
    setQueue(shuffledPool(poolItems))
    setFinds(0)
    setRemainingMs(45_000)
    setElapsedMs(0)
    setHints(3)
    setHinted(null)
    setFinished(null)
  }

  useEffect(() => {
    if (!mode || paused || finished) return
    let prev = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      if (!document.hidden) {
        const dt = Math.min(250, now - prev)
        const oldElapsed = elapsedRef.current
        const nextElapsed = oldElapsed + dt
        elapsedRef.current = nextElapsed
        setElapsedMs(nextElapsed)
        const refill = Math.floor(nextElapsed / 30000) - Math.floor(oldElapsed / 30000)
        if (refill > 0) setHints((h) => Math.min(3, h + refill))
        if (mode === 'timed') {
          const nextRem = Math.max(0, remainingRef.current - dt)
          remainingRef.current = nextRem
          setRemainingMs(nextRem)
          if (nextRem === 0 && !finishedRef.current) {
            finishedRef.current = true
            const outcome = timeAttackScore(findsRef.current, 'timed')
            setFinished(outcome)
            if (outcome.cleared && outcome.points > 0) {
              sound('star', prefs.sound, prefs.sfxVolume)
              recordRef.current(outcome.points)
            }
          }
        }
      }
      prev = now
    }, 100)
    return () => window.clearInterval(id)
  }, [mode, paused, finished, prefs.sound, prefs.sfxVolume])

  useEffect(() => {
    if (!hinted) return
    const id = window.setTimeout(() => setHinted(null), 2800)
    return () => window.clearTimeout(id)
  }, [hinted])

  function choose(id: string | null) {
    if (!mode || paused || finished) return
    if (id === null || !active.includes(id)) {
      sound('miss', prefs.sound, prefs.sfxVolume)
      return
    }
    sound('find', prefs.sound, prefs.sfxVolume, Math.min(6, finds + 1))
    const nextFinds = finds + 1
    findsRef.current = nextFinds
    setFinds(nextFinds)
    if (hinted === id) setHinted(null)
    const nextQueue = queue.filter((item) => item !== id)
    setQueue(nextQueue.length ? nextQueue : shuffledPool(poolItems))
    if (mode === 'relaxed' && nextFinds >= 12 && !finishedRef.current) {
      finishedRef.current = true
      const outcome = timeAttackScore(nextFinds, 'relaxed')
      setFinished(outcome)
      if (outcome.cleared && outcome.points > 0) {
        sound('star', prefs.sound, prefs.sfxVolume)
        recordRef.current(outcome.points)
      }
    }
  }

  function useHint() {
    if (!mode || paused || finished || hints <= 0 || hinted || !active.length) return
    setHints((h) => h - 1)
    setHinted(active[0])
  }

  if (!mode) {
    return (
      <article className="desk compact">
        <div className="body">
          <div className="label">Chapter 3 · Stage 09 · Bonus</div>
          <h2>Time Attack</h2>
          <p>{intro}</p>
          <div className="mode-cards">
            <button type="button" className="choice row mode-card" onClick={() => begin('timed')}>
              <span className="mode-info">
                <strong>
                  <Zap size={16} /> Time Attack (45s)
                </strong>
                <small>Find as many listed items as you can in 45 seconds. Clear at 3+ finds.</small>
              </span>
              <ArrowRight size={18} />
            </button>
            <button type="button" className="choice row mode-card" onClick={() => begin('relaxed')}>
              <span className="mode-info">
                <strong>
                  <Coffee size={16} /> Relaxed mode (12 finds)
                </strong>
                <small>No countdown. Ends after 12 finds for 30,000 mastery points.</small>
              </span>
              <ArrowRight size={18} />
            </button>
          </div>
          <button className="quiet" onClick={onBack}>
            Return to case board
          </button>
        </div>
      </article>
    )
  }

  if (finished) {
    return (
      <article className="desk compact">
        <div className="body">
          <div className="label">
            Stage 09 · {mode === 'timed' ? 'Time Attack' : 'Relaxed mode'}
          </div>
          <h2>{finished.cleared ? 'Challenge cleared' : 'Time expired'}</h2>
          <div className="medals" aria-label={bonusMastery(totalScore) + ' mastery stars'}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} className={bonusMastery(totalScore) >= n ? 'lit' : ''} />
            ))}
          </div>
          <div className="points">
            {finished.points.toLocaleString('en-US')} <small>pts</small>
          </div>
          <p className="!my-2 text-sm">
            {finds} {finds === 1 ? 'find' : 'finds'} × 2,500 pts
          </p>
          <p>
            {finished.cleared
              ? completionCopy
              : 'Reach at least 3 finds in Time Attack to clear, or switch to Relaxed mode.'}
          </p>
          <button className="primary" onClick={onBack}>
            Investigation board <ArrowRight />
          </button>
          <button className="quiet" onClick={() => begin(mode)}>
            <RefreshCw /> Play again
          </button>
          <button className="quiet" onClick={() => setMode(null)}>
            Switch mode
          </button>
        </div>
      </article>
    )
  }

  const secondsLeft = Math.ceil(remainingMs / 1000)
  const elapsedSec = Math.floor(elapsedMs / 1000)
  const hintedPoint = hinted ? centerOf(hinted) : null

  return (
    <article className="desk bonus-desk">
      <div className="body">
        <div className="bonus-top">
          <div>
            <div className="label">
              Stage 09 · {mode === 'timed' ? 'Time Attack' : 'Relaxed mode'}
            </div>
            <h2>{heading}</h2>
          </div>
          <div className="row stats">
            <span>
              <Clock3 size={18} />{' '}
              {mode === 'timed'
                ? '00:' + String(secondsLeft).padStart(2, '0')
                : finds + ' / 12 finds'}
            </span>
            <b>{(finds * 2500).toLocaleString('en-US')}</b>
          </div>
        </div>
        <div className="diff-stage ta-stage">
          <img
            src={photo}
            alt={alt}
            draggable={false}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              choose(hitTestScene(active, rect, e.clientX, e.clientY))
            }}
          />
          {active.map((id) => {
            const pt = centerOf(id)
            return (
              <button
                type="button"
                className="key-find"
                key={id}
                aria-label={'Inspect ' + labelOf(id, prefs.local)}
                style={{ left: pt.x * 100 + '%', top: pt.y * 100 + '%' }}
                onClick={() => choose(id)}
              />
            )
          })}
          {hintedPoint && (
            <span
              className="reveal"
              style={{ left: hintedPoint.x * 100 + '%', top: hintedPoint.y * 100 + '%' }}
            />
          )}
        </div>
        <div className="bonus-bar ta-tray">
          <span className="count">
            {mode === 'timed' ? finds + ' found (3 to clear)' : finds + ' / 12'}
          </span>
          <div className="ta-targets" aria-live="polite">
            {active.map((id) => (
              <span key={id} className="ta-pill">
                {labelOf(id, prefs.local)}
              </span>
            ))}
          </div>
          <button
            type="button"
            className="hint"
            disabled={!hints || !!hinted}
            onClick={useHint}
            aria-label={'Hint, ' + hints + ' remaining'}
          >
            <Lightbulb size={17} />
            <span>{hints ? 'Hint' : 30 - (elapsedSec % 30) + 's'}</span>
            <sup>{hints}</sup>
          </button>
        </div>
        <button className="quiet" onClick={onBack}>
          Return to case board
        </button>
      </div>
    </article>
  )
}
