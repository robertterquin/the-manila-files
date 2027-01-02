import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Clock3, Layers, Lightbulb, RefreshCw, Star } from 'lucide-react'
import type { SettingsState } from './App'
import {
  bonusFindScore,
  bonusMastery,
  terminalDifferences,
  type DifferenceSpot,
} from './case/bonus'
import { bonusScoreFor, recordBonusScore, type FileState } from './case/investigation'
import { height, width } from './case/terminal'
import { sound } from './audio'

export type BonusDifferencesConfig = {
  originalPhoto: string
  alteredPhoto: string
  originalLabel: string
  alteredLabel: string
  sceneAlt: string
  completionCopy: string
  spots: readonly DifferenceSpot[]
  totalScore: number
  onRecordScore: (points: number) => void
}

type Props = {
  file?: FileState
  write?: (f: FileState) => void
  config?: BonusDifferencesConfig
  prefs: SettingsState
  paused: boolean
  onBack: () => void
}

function spotCenter(box: readonly [number, number, number, number]) {
  return { x: (box[0] + box[2]) / 2 / width, y: (box[1] + box[3]) / 2 / height }
}

export function BonusDifferences({ file, write, config, prefs, paused, onBack }: Props) {
  const spots = config?.spots ?? terminalDifferences
  const originalPhoto = config?.originalPhoto ?? './art/terminal.webp'
  const alteredPhoto = config?.alteredPhoto ?? './art/terminaldiff.webp'
  const originalLabel = config?.originalLabel ?? 'Original curb'
  const alteredLabel = config?.alteredLabel ?? 'Altered view'
  const sceneAlt = config?.sceneAlt ?? 'of the Quiapo terminal curb'
  const completionCopy =
    config?.completionCopy ?? 'All six curb differences logged. Mastery progress saved to Case 01.'
  const totalScore = config
    ? config.totalScore
    : file
      ? bonusScoreFor(file, 'differences')
      : 0

  const [found, setFound] = useState<string[]>([])
  const [elapsed, setElapsed] = useState(0)
  const [lastFind, setLastFind] = useState<number | null>(null)
  const [streak, setStreak] = useState(0)
  const [findPoints, setFindPoints] = useState(0)
  const [misses, setMisses] = useState(0)
  const [recentMisses, setRecentMisses] = useState<number[]>([])
  const [frozenUntil, setFrozenUntil] = useState(0)
  const [hints, setHints] = useState(3)
  const [hintsSpent, setHintsSpent] = useState(0)
  const [hinted, setHinted] = useState<string | null>(null)
  const [flip, setFlip] = useState(false)
  const [showAltered, setShowAltered] = useState(true)
  const [result, setResult] = useState<ReturnType<typeof bonusFindScore> | null>(null)
  const elapsedRef = useRef(0)

  const done = result !== null
  const locked = elapsed < frozenUntil
  const remaining = spots.filter((d) => !found.includes(d.id))

  useEffect(() => {
    if (paused || done) return
    let prev = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      if (!document.hidden) {
        const dt = Math.min(250, now - prev)
        const old = elapsedRef.current
        const next = old + dt
        elapsedRef.current = next
        setElapsed(next)
        const refill = Math.floor(next / 30000) - Math.floor(old / 30000)
        if (refill > 0) setHints((h) => Math.min(3, h + refill))
        if (lastFind !== null && next - lastFind > 4000) setStreak(0)
      }
      prev = now
    }, 100)
    return () => window.clearInterval(id)
  }, [paused, done, lastFind])

  useEffect(() => {
    if (!hinted) return
    const id = window.setTimeout(() => setHinted(null), 3000)
    return () => window.clearTimeout(id)
  }, [hinted])

  function reset() {
    elapsedRef.current = 0
    setFound([])
    setElapsed(0)
    setLastFind(null)
    setStreak(0)
    setFindPoints(0)
    setMisses(0)
    setRecentMisses([])
    setFrozenUntil(0)
    setHints(3)
    setHintsSpent(0)
    setHinted(null)
    setResult(null)
  }

  function pickSpot(id: string | null) {
    if (paused || done || locked) return
    if (id === null) {
      sound('miss', prefs.sound, prefs.sfxVolume)
      const recent = [...recentMisses.filter((t) => elapsed - t < 2000), elapsed]
      setStreak(0)
      setLastFind(null)
      setMisses((m) => m + 1)
      if (recent.length >= 3) {
        setRecentMisses([])
        setFrozenUntil(elapsed + 2000)
      } else {
        setRecentMisses(recent)
      }
      return
    }
    if (found.includes(id)) return
    const nextStreak = Math.min(6, streak + 1)
    const nextPoints = findPoints + 500 * nextStreak
    const nextFound = [...found, id]
    sound(
      nextFound.length === spots.length ? 'star' : 'find',
      prefs.sound,
      prefs.sfxVolume,
      nextStreak,
    )
    setFound(nextFound)
    setStreak(nextStreak)
    setFindPoints(nextPoints)
    setLastFind(elapsed)
    if (hinted === id) setHinted(null)
    if (nextFound.length === spots.length) {
      const summary = bonusFindScore({
        findPoints: nextPoints,
        elapsedMs: elapsed,
        misses,
        hintsSpent,
      })
      setResult(summary)
      if (config) config.onRecordScore(summary.total)
      else if (file && write) write(recordBonusScore(file, 'differences', summary.total))
    }
  }

  function onPhotoClick(e: React.MouseEvent<HTMLImageElement>) {
    if (paused || done || locked) return
    const rect = e.currentTarget.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const u = ((e.clientX - rect.left) * width) / rect.width
    const v = ((e.clientY - rect.top) * height) / rect.height
    let best: string | null = null
    let bestDist = Infinity
    for (const spot of remaining) {
      const [l, t, r, b] = spot.box
      const dx = (Math.max(l - u, 0, u - r) * rect.width) / width
      const dy = (Math.max(t - v, 0, v - b) * rect.height) / height
      const dist = Math.hypot(dx, dy)
      if (dist <= 14 && dist < bestDist) {
        bestDist = dist
        best = spot.id
      }
    }
    pickSpot(best)
  }

  function useHint() {
    if (paused || done || locked || hints <= 0 || hinted || !remaining.length) return
    setHints((h) => h - 1)
    setHintsSpent((s) => s + 1)
    setStreak(0)
    setLastFind(null)
    setHinted(remaining[0].id)
  }

  const seconds = Math.floor(elapsed / 1000)
  const mmss = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')

  if (result) {
    return (
      <article className="desk compact">
        <div className="body">
          <div className="label">Stage 03 · Bonus complete</div>
          <h2>Spot the Differences</h2>
          <div className="medals" aria-label={bonusMastery(totalScore) + ' mastery stars'}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} className={bonusMastery(totalScore) >= n ? 'lit' : ''} />
            ))}
          </div>
          <div className="points">
            {result.total.toLocaleString('en-US')} <small>pts</small>
          </div>
          <p className="!my-2 text-sm">
            Finds {findPoints.toLocaleString('en-US')} · Speed {result.speed} · Accuracy{' '}
            {result.accuracy} · Hints {result.unused}
          </p>
          <p>{completionCopy}</p>
          <button className="primary" onClick={onBack}>
            Investigation board <ArrowRight />
          </button>
          <button className="quiet" onClick={reset}>
            <RefreshCw /> Replay differences
          </button>
        </div>
      </article>
    )
  }

  const photosToShow = flip
    ? [
        {
          key: showAltered ? 'altered' : 'original',
          title: showAltered ? alteredLabel : originalLabel,
          src: showAltered ? alteredPhoto : originalPhoto,
          interactiveKeys: true,
        },
      ]
    : [
        {
          key: 'original',
          title: originalLabel,
          src: originalPhoto,
          interactiveKeys: false,
        },
        {
          key: 'altered',
          title: alteredLabel,
          src: alteredPhoto,
          interactiveKeys: true,
        },
      ]

  return (
    <article className="desk bonus-desk">
      <div className="body">
        <div className="bonus-top">
          <div>
            <div className="label">Chapter 1 · Stage 03 · Bonus</div>
            <h2>Spot the Differences</h2>
          </div>
          <div className="row stats">
            <span>
              <Clock3 size={18} /> {mmss}
            </span>
            <strong>×{Math.max(1, streak)}</strong>
            <b>{findPoints.toLocaleString('en-US')}</b>
          </div>
        </div>
        <div className="bonus-bar">
          <span className="count">
            {found.length} / {spots.length} changes found
          </span>
          <div className="bonus-controls">
            <button
              type="button"
              className="quiet"
              onClick={() => setFlip((v) => !v)}
              aria-pressed={flip}
            >
              <Layers size={16} />
              {flip ? 'Side by side' : 'Flip compare'}
            </button>
            {flip && (
              <button
                type="button"
                className="quiet"
                onClick={() => setShowAltered((v) => !v)}
              >
                Show {showAltered ? 'original' : 'altered'}
              </button>
            )}
            <button
              type="button"
              className="hint"
              disabled={!hints || !!hinted || locked}
              onClick={useHint}
              aria-label={'Hint, ' + hints + ' remaining'}
            >
              <Lightbulb size={17} />
              <span>{hints ? 'Hint' : 30 - (seconds % 30) + 's'}</span>
              <sup>{hints}</sup>
            </button>
          </div>
        </div>
        <div className={'diff-grid' + (flip ? ' single' : '')}>
          {photosToShow.map((view) => (
            <figure className="diff-frame" key={view.key}>
              <figcaption>{view.title}</figcaption>
              <div className="diff-stage">
                <img
                  src={view.src}
                  alt={view.title + ' ' + sceneAlt}
                  draggable={false}
                  onClick={onPhotoClick}
                />
                {found.map((id) => {
                  const spot = spots.find((d) => d.id === id)!
                  const c = spotCenter(spot.box)
                  return (
                    <span
                      key={id}
                      className="diff-mark"
                      style={{ left: c.x * 100 + '%', top: c.y * 100 + '%' }}
                      aria-hidden="true"
                    >
                      <Check size={14} />
                    </span>
                  )
                })}
                {hinted &&
                  (() => {
                    const spot = spots.find((d) => d.id === hinted)!
                    const c = spotCenter(spot.box)
                    return (
                      <span
                        className="reveal"
                        style={{ left: c.x * 100 + '%', top: c.y * 100 + '%' }}
                      />
                    )
                  })()}
                {view.interactiveKeys &&
                  remaining.map((spot) => {
                    const c = spotCenter(spot.box)
                    return (
                      <button
                        type="button"
                        key={spot.id}
                        className="key-find"
                        aria-label={'Inspect difference ' + spot.label}
                        style={{ left: c.x * 100 + '%', top: c.y * 100 + '%' }}
                        onClick={() => pickSpot(spot.id)}
                      />
                    )
                  })}
              </div>
            </figure>
          ))}
        </div>
        {locked && (
          <p className="fine" role="status">
            Slow down · {Math.ceil((frozenUntil - elapsed) / 1000)}s
          </p>
        )}
        <ul className="diff-chips" aria-label="Differences checklist">
          {spots.map((spot) => {
            const isFound = found.includes(spot.id)
            return (
              <li key={spot.id} className={isFound ? 'found' : ''}>
                {isFound ? <Check size={14} /> : null}
                <span>
                  {isFound
                    ? prefs.local
                      ? spot.filipino
                      : spot.label
                    : 'Unspotted change'}
                </span>
              </li>
            )
          })}
        </ul>
        <button className="quiet" onClick={onBack}>
          Return to case board
        </button>
      </div>
    </article>
  )
}
