import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Clock3, Lightbulb, RefreshCw, Star } from 'lucide-react'
import type { SettingsState } from './App'
import { bonusFindScore, bonusMastery } from './case/bonus'
import { bonusScoreFor, recordBonusScore, type FileState } from './case/investigation'
import { sound } from './audio'

export type BonusReconstructionConfig = {
  photo: string
  completionCopy: string
  totalScore: number
  onRecordScore: (points: number) => void
}

type Props = {
  file?: FileState
  write?: (f: FileState) => void
  config?: BonusReconstructionConfig
  prefs: SettingsState
  paused: boolean
  onBack: () => void
}

function shuffledPieces(): number[] {
  const arr = [0, 1, 2, 3, 4, 5, 6, 7, 8]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function PieceSlice({ index, photo }: { index: number; photo: string }) {
  const col = index % 3
  const row = Math.floor(index / 3)
  return (
    <span className="tile-crop">
      <img
        src={photo}
        alt=""
        draggable={false}
        style={{ left: `${-col * 100}%`, top: `${-row * 100}%` }}
      />
    </span>
  )
}

export function BonusReconstruction({ file, write, config, prefs, paused, onBack }: Props) {
  const photo = config?.photo ?? './art/counter.webp'
  const completionCopy =
    config?.completionCopy ?? 'Storefront photograph restored. Mastery progress saved to Case 01.'
  const totalScore = config
    ? config.totalScore
    : file
      ? bonusScoreFor(file, 'reconstruction')
      : 0
  const [tray, setTray] = useState<number[]>(shuffledPieces)
  const [placed, setPlaced] = useState<number[]>([])
  const [selectedPiece, setSelectedPiece] = useState<number | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [lastFind, setLastFind] = useState<number | null>(null)
  const [streak, setStreak] = useState(0)
  const [findPoints, setFindPoints] = useState(0)
  const [misses, setMisses] = useState(0)
  const [recentMisses, setRecentMisses] = useState<number[]>([])
  const [frozenUntil, setFrozenUntil] = useState(0)
  const [hints, setHints] = useState(3)
  const [hintsSpent, setHintsSpent] = useState(0)
  const [hintPiece, setHintPiece] = useState<number | null>(null)
  const [result, setResult] = useState<ReturnType<typeof bonusFindScore> | null>(null)
  const elapsedRef = useRef(0)

  const done = result !== null
  const locked = elapsed < frozenUntil
  const remaining = tray.filter((p) => !placed.includes(p))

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
    if (hintPiece === null) return
    const id = window.setTimeout(() => setHintPiece(null), 3200)
    return () => window.clearTimeout(id)
  }, [hintPiece])

  function reset() {
    elapsedRef.current = 0
    setTray(shuffledPieces())
    setPlaced([])
    setSelectedPiece(null)
    setElapsed(0)
    setLastFind(null)
    setStreak(0)
    setFindPoints(0)
    setMisses(0)
    setRecentMisses([])
    setFrozenUntil(0)
    setHints(3)
    setHintsSpent(0)
    setHintPiece(null)
    setResult(null)
  }

  function trySlot(slotIndex: number) {
    if (paused || done || locked || placed.includes(slotIndex) || selectedPiece === null) return
    if (selectedPiece !== slotIndex) {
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
    const nextStreak = Math.min(6, streak + 1)
    const nextPoints = findPoints + 500 * nextStreak
    const nextPlaced = [...placed, slotIndex]
    sound(nextPlaced.length === 9 ? 'star' : 'find', prefs.sound, prefs.sfxVolume, nextStreak)
    setPlaced(nextPlaced)
    setSelectedPiece(null)
    setStreak(nextStreak)
    setFindPoints(nextPoints)
    setLastFind(elapsed)
    if (hintPiece === slotIndex) setHintPiece(null)
    if (nextPlaced.length === 9) {
      const summary = bonusFindScore({
        findPoints: nextPoints,
        elapsedMs: elapsed,
        misses,
        hintsSpent,
      })
      setResult(summary)
      if (config) config.onRecordScore(summary.total)
      else if (file && write) write(recordBonusScore(file, 'reconstruction', summary.total))
    }
  }

  function useHint() {
    if (paused || done || locked || hints <= 0 || hintPiece !== null || !remaining.length) return
    const next = remaining[0]
    setHints((h) => h - 1)
    setHintsSpent((s) => s + 1)
    setStreak(0)
    setLastFind(null)
    setSelectedPiece(next)
    setHintPiece(next)
  }

  const seconds = Math.floor(elapsed / 1000)
  const mmss = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')

  if (result) {
    return (
      <article className="desk compact">
        <div className="body">
          <div className="label">Stage 06 · Bonus complete</div>
          <h2>Photo Reconstruction</h2>
          <div className="medals" aria-label={bonusMastery(totalScore) + ' mastery stars'}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} className={bonusMastery(totalScore) >= n ? 'lit' : ''} />
            ))}
          </div>
          <div className="points">
            {result.total.toLocaleString('en-US')} <small>pts</small>
          </div>
          <p className="!my-2 text-sm">
            Placements {findPoints.toLocaleString('en-US')} · Speed {result.speed} · Accuracy{' '}
            {result.accuracy} · Hints {result.unused}
          </p>
          <p>{completionCopy}</p>
          <button className="primary" onClick={onBack}>
            Investigation board <ArrowRight />
          </button>
          <button className="quiet" onClick={reset}>
            <RefreshCw /> Replay reconstruction
          </button>
        </div>
      </article>
    )
  }

  return (
    <article className="desk bonus-desk">
      <div className="body">
        <div className="bonus-top">
          <div>
            <div className="label">Chapter 2 · Stage 06 · Bonus</div>
            <h2>Photo Reconstruction</h2>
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
          <span className="count">{placed.length} / 9 pieces placed</span>
          <div className="bonus-controls">
            <span className="fine !m-0">
              {selectedPiece === null
                ? 'Select a piece below, then tap its matching grid slot.'
                : 'Piece selected — tap its matching position on the board.'}
            </span>
            <button
              type="button"
              className="hint"
              disabled={!hints || hintPiece !== null || locked}
              onClick={useHint}
              aria-label={'Hint, ' + hints + ' remaining'}
            >
              <Lightbulb size={17} />
              <span>{hints ? 'Hint' : 30 - (seconds % 30) + 's'}</span>
              <sup>{hints}</sup>
            </button>
          </div>
        </div>

        <div className="recon-layout">
          <div className="recon-board" role="group" aria-label="Reconstruction photo grid">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((slot) => {
              const isPlaced = placed.includes(slot)
              const isHinted = hintPiece === slot
              return (
                <button
                  type="button"
                  key={slot}
                  className={
                    'recon-slot' +
                    (isPlaced ? ' placed' : '') +
                    (isHinted ? ' hinted' : '') +
                    (selectedPiece !== null && !isPlaced ? ' ready' : '')
                  }
                  disabled={isPlaced}
                  aria-label={'Grid slot ' + (slot + 1)}
                  onClick={() => trySlot(slot)}
                >
                  {isPlaced ? (
                    <>
                      <PieceSlice index={slot} photo={photo} />
                      <span className="slot-check" aria-hidden="true">
                        <Check size={14} />
                      </span>
                    </>
                  ) : (
                    <span className="slot-num">
                      {Math.floor(slot / 3) + 1}·{(slot % 3) + 1}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="recon-tray" role="group" aria-label="Unplaced photo pieces">
            <div className="label">Pieces ({remaining.length} left)</div>
            <div className="recon-pieces">
              {remaining.map((piece) => (
                <button
                  type="button"
                  key={piece}
                  className={
                    'recon-piece' +
                    (selectedPiece === piece ? ' selected' : '') +
                    (hintPiece === piece ? ' hinted' : '')
                  }
                  aria-pressed={selectedPiece === piece}
                  aria-label={'Photo piece ' + (piece + 1)}
                  onClick={() => setSelectedPiece((cur) => (cur === piece ? null : piece))}
                >
                  <PieceSlice index={piece} photo={photo} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {locked && (
          <p className="fine" role="status">
            Slow down · {Math.ceil((frozenUntil - elapsed) / 1000)}s
          </p>
        )}
        <button className="quiet" onClick={onBack}>
          Return to case board
        </button>
      </div>
    </article>
  )
}
