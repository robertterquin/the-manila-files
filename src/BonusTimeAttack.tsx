import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Clock3, Coffee, Lightbulb, RefreshCw, Star, Zap } from 'lucide-react'
import type { SettingsState } from './App'
import { bonusMastery, timeAttackScore } from './case/bonus'
import { bonusScoreFor, recordBonusScore, type FileState } from './case/investigation'
import { center, hitTest, photos, sceneItems, targets, type Target } from './case/terminal'
import { sound } from './audio'

type Props = {
  file: FileState
  write: (f: FileState) => void
  prefs: SettingsState
  paused: boolean
  onBack: () => void
}

type Mode = 'timed' | 'relaxed'

function shuffledGarage(): Target[] {
  const pool = [...sceneItems('garage')]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool
}

export function BonusTimeAttack({ file, write, prefs, paused, onBack }: Props) {
  const [mode, setMode] = useState<Mode | null>(null)
  const [queue, setQueue] = useState<Target[]>(shuffledGarage)
  const [finds, setFinds] = useState(0)
  const [remainingMs, setRemainingMs] = useState(45_000)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [hints, setHints] = useState(3)
  const [hinted, setHinted] = useState<Target | null>(null)
  const [finished, setFinished] = useState<{ cleared: boolean; points: number } | null>(null)
  const finishedRef = useRef(false)
  const findsRef = useRef(0)
  const fileRef = useRef(file)
  const writeRef = useRef(write)
  fileRef.current = file
  writeRef.current = write

  const active = queue.slice(0, 4)

  function begin(nextMode: Mode) {
    finishedRef.current = false
    findsRef.current = 0
    setMode(nextMode)
    setQueue(shuffledGarage())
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
        const dt = now - prev
        setElapsedMs((old) => {
          const next = old + dt
          const refill = Math.floor(next / 30000) - Math.floor(old / 30000)
          if (refill > 0) setHints((h) => Math.min(3, h + refill))
          return next
        })
        if (mode === 'timed') {
          setRemainingMs((old) => {
            const next = Math.max(0, old - dt)
            if (next === 0 && !finishedRef.current) {
              finishedRef.current = true
              const outcome = timeAttackScore(findsRef.current, 'timed')
              setFinished(outcome)
              if (outcome.cleared && outcome.points > 0) {
                writeRef.current(recordBonusScore(fileRef.current, 'timeAttack', outcome.points))
              }
            }
            return next
          })
        }
      }
      prev = now
    }, 100)
    return () => window.clearInterval(id)
  }, [mode, paused, finished])

  useEffect(() => {
    if (!hinted) return
    const id = window.setTimeout(() => setHinted(null), 2800)
    return () => window.clearTimeout(id)
  }, [hinted])

  function choose(id: Target | null) {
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
    setQueue(nextQueue.length ? nextQueue : shuffledGarage())
    if (mode === 'relaxed' && nextFinds >= 12 && !finishedRef.current) {
      finishedRef.current = true
      const outcome = timeAttackScore(nextFinds, 'relaxed')
      setFinished(outcome)
      if (outcome.cleared && outcome.points > 0) {
        write(recordBonusScore(file, 'timeAttack', outcome.points))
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
          <p>
            Search the Quiapo repair bay at 2,500 points per find. Choose the 45-second speed
            challenge or the untimed relaxed alternative.
          </p>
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
    const totalScore = bonusScoreFor(file, 'timeAttack')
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
              ? 'Mastery score banked to Case 01.'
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
  const hintedPoint = hinted ? center(hinted) : null

  return (
    <article className="desk bonus-desk">
      <div className="body">
        <div className="bonus-top">
          <div>
            <div className="label">
              Stage 09 · {mode === 'timed' ? 'Time Attack' : 'Relaxed mode'}
            </div>
            <h2>Repair bay rapid search</h2>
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
            src={photos.garage}
            alt="Quiapo repair bay rapid search scene"
            draggable={false}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              choose(hitTest(active, rect, e.clientX, e.clientY))
            }}
          />
          {active.map((id) => {
            const pt = center(id)
            return (
              <button
                type="button"
                className="key-find"
                key={id}
                aria-label={'Inspect ' + targets[id][0]}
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
                {targets[id][prefs.local ? 1 : 0]}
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
