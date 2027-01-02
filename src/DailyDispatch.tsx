import { useEffect, useRef, useState, type PointerEvent } from 'react'
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Eye,
  Flame,
  Lightbulb,
  Medal,
  Pause,
  RefreshCw,
  Search,
  Sparkles,
  Trophy,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import type { SettingsState } from './App'
import { sound } from './audio'
import {
  dailyDispatch,
  dailyMedal,
  formatDispatchCard,
  loadDailyHistory,
  recordDailyResult,
  todayKey,
  type DailyDispatchSpec,
  type DailyHistory,
  type DailyRecord,
} from './case/daily'
import {
  advanceIntramurosRound,
  emptyIntramurosRound,
  hintIntramurosRound,
  intramurosBonus,
  intramurosTotal,
  pickIntramurosRound,
  type IntramurosRound,
} from './case/intramuros'
import { height, width } from './case/terminal'
import { PanControls } from './PanControls'
import { AnimatedPoints } from './ResultsTally'
import { SceneAtmosphere } from './SceneAtmosphere'
import { useSearchViewport } from './useSearchViewport'

function formatTime(ms: number) {
  const s = Math.floor(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function DailyDispatch({
  prefs,
  paused = false,
  dateKey,
  onPause,
  onExit,
}: {
  prefs: SettingsState
  paused?: boolean
  dateKey?: string
  onPause?: () => void
  onExit: () => void
}) {
  const resolvedKey = dateKey ?? todayKey()
  const [dispatch] = useState<DailyDispatchSpec>(() => dailyDispatch(resolvedKey))
  const [history, setHistory] = useState<DailyHistory>(() => loadDailyHistory())
  const [round, setRound] = useState<IntramurosRound>(() => emptyIntramurosRound(dispatch.queue))
  const [completed, setCompleted] = useState<DailyRecord | null>(null)
  const [copied, setCopied] = useState(false)
  const [ready, setReady] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const [findRing, setFindRing] = useState<{ x: number; y: number; key: number } | null>(null)
  const [missFlash, setMissFlash] = useState<{ x: number; y: number; key: number } | null>(null)
  const [hintRing, setHintRing] = useState<{ x: number; y: number; id: number } | null>(null)
  const [clue, setClue] = useState<string | null>(null)
  const [shaking, setShaking] = useState(false)
  const [comboCallout, setComboCallout] = useState<{
    x: number
    y: number
    text: string
    key: number
  } | null>(null)

  const [viewport, setViewport] = useState<HTMLDivElement | null>(null)
  const image = useRef<HTMLImageElement>(null)
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(
    null,
  )
  const touchEndGuard = useRef(0)
  const copyTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => {
      if (copyTimer.current !== undefined) window.clearTimeout(copyTimer.current)
    }
  }, [])

  const { zoom, resize, focusAt, loupeOn, setLoupeOn, loupePos, setLoupePos, wideTray } =
    useSearchViewport({
      viewport,
      image,
      ready,
      paused: paused || !!completed,
      still: prefs.still,
      onHint: () => triggerHint(),
    })

  const visibleCount = wideTray ? 6 : 4
  const shown = round.queue.slice(0, visibleCount)
  const frozen = round.elapsed < round.frozenUntil
  const streakLeft =
    round.streak > 0 && round.lastFind !== null
      ? Math.max(0, 1 - (round.elapsed - round.lastFind) / 4000)
      : 0

  useEffect(() => {
    const img = image.current
    if (img && img.complete && img.naturalWidth > 0) setReady(true)
  }, [dispatch.scene.photo])

  useEffect(() => {
    if (paused || !ready || completed) return
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      if (document.hidden) {
        last = now
        return
      }
      const dt = Math.min(250, now - last)
      last = now
      setRound((cur) => (cur.queue.length ? advanceIntramurosRound(cur, dt) : cur))
    }, 100)
    return () => window.clearInterval(id)
  }, [paused, ready, completed])

  useEffect(() => {
    if (!findRing) return
    const id = window.setTimeout(() => setFindRing(null), 650)
    return () => window.clearTimeout(id)
  }, [findRing])

  useEffect(() => {
    if (!missFlash) return
    const id = window.setTimeout(() => setMissFlash(null), 650)
    return () => window.clearTimeout(id)
  }, [missFlash])

  useEffect(() => {
    if (!shaking) return
    const id = window.setTimeout(() => setShaking(false), 280)
    return () => window.clearTimeout(id)
  }, [shaking])

  function applyPick(targetId: string | null, px?: { x: number; y: number }) {
    if (paused || !ready || completed || frozen) return
    const next = pickIntramurosRound(round, targetId, visibleCount)
    if (next === round) return
    if (targetId === null) {
      sound('miss', prefs.sound, prefs.sfxVolume)
      setShaking(true)
      if (px) setMissFlash({ x: px.x, y: px.y, key: Date.now() })
      setRound(next)
      return
    }
    const center = dispatch.scene.centerOf(targetId)
    const gained = next.points - round.points
    sound('find', prefs.sound, prefs.sfxVolume, next.streak)
    setFindRing({ x: center.x, y: center.y, key: Date.now() })
    setComboCallout({
      x: center.x,
      y: center.y,
      text: next.streak > 1 ? `+${gained.toLocaleString('en-US')} · ${next.streak}×` : `+${gained}`,
      key: Date.now(),
    })
    setHintRing(null)
    if (clue === targetId) setClue(null)
    setRound(next)

    if (next.queue.length === 0) {
      const total = intramurosTotal(next)
      const saved = recordDailyResult(dispatch, total, next.elapsed, next.misses, next.hintsSpent)
      setHistory(saved.history)
      setCompleted(saved.record)
      sound('star', prefs.sound, prefs.sfxVolume)
    }
  }

  function triggerHint() {
    if (paused || !ready || completed || !round.hints || !shown.length || frozen) return
    const targetId = shown[0]
    const next = hintIntramurosRound(round)
    if (next === round) return
    const pt = dispatch.scene.centerOf(targetId)
    sound('paper', prefs.sound, prefs.sfxVolume)
    setRound(next)
    setHintRing({ x: pt.x, y: pt.y, id: Date.now() })
    focusAt(pt.x, pt.y)
  }

  function onDown(e: PointerEvent) {
    if (!viewport || !e.isPrimary) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      left: viewport.scrollLeft,
      top: viewport.scrollTop,
      moved: false,
    }
  }

  function onMove(e: PointerEvent) {
    const d = drag.current
    if (d && viewport && e.isPrimary) {
      const dx = e.clientX - d.x
      const dy = e.clientY - d.y
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) d.moved = true
      if (d.moved && !prefs.tapControls) {
        viewport.scrollLeft = d.left - dx
        viewport.scrollTop = d.top - dy
      }
    }
    if (loupeOn && image.current) {
      const rect = image.current.getBoundingClientRect()
      if (
        rect.width > 0 &&
        rect.height > 0 &&
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        const u = Math.max(0, Math.min(width, ((e.clientX - rect.left) * width) / rect.width))
        const v = Math.max(0, Math.min(height, ((e.clientY - rect.top) * height) / rect.height))
        setLoupePos({ x: e.clientX, y: e.clientY, u, v })
      } else {
        setLoupePos(null)
      }
    }
  }

  function onUp(e: PointerEvent) {
    if (e.pointerType === 'touch') setLoupePos(null)
    const d = drag.current
    drag.current = null
    if (!d || d.moved || !image.current) return
    if (e.pointerType === 'touch') {
      touchEndGuard.current = Date.now()
    } else if (Date.now() - touchEndGuard.current < 350) {
      return
    }
    const rect = image.current.getBoundingClientRect()
    const hit = dispatch.scene.hitTest(shown, rect, e.clientX, e.clientY)
    applyPick(hit, { x: e.clientX, y: e.clientY })
  }

  async function handleCopy() {
    if (!completed) return
    const text = formatDispatchCard(dispatch, completed, history.streak)
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      /* Clipboard fallback still confirms text preview is visible on screen. */
    }
    setCopied(true)
    if (copyTimer.current !== undefined) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopied(false), 2600)
  }

  function replayToday() {
    setRound(emptyIntramurosRound(dispatch.queue))
    setCompleted(null)
    setFindRing(null)
    setMissFlash(null)
    setHintRing(null)
    setClue(null)
    setComboCallout(null)
    setShaking(false)
    setCopied(false)
  }

  if (completed) {
    const tally = intramurosBonus(round)
    const total = intramurosTotal(round)
    const runMedal = dailyMedal(total, round.misses, round.hintsSpent)
    const cardText = formatDispatchCard(dispatch, completed, history.streak)
    return (
      <section className="case-view daily-view">
        <img className="case-backdrop" src={dispatch.scene.photo} alt="" aria-hidden="true" />
        <header className="row bar">
          <button className="quiet" onClick={onExit}>
            <ArrowLeft /> Main menu
          </button>
          <span className="daily-streak-pill">
            <Flame size={15} /> Streak {history.streak}
          </span>
        </header>
        <article className="desk compact daily-results">
          <div className="body">
            <div className="label">
              Daily Dispatch #{dispatch.dispatchNumber} · {dispatch.dateKey}
            </div>
            <h2>Dispatch complete</h2>
            <div className={'daily-medal medal-' + runMedal}>
              <Medal size={20} />
              <strong>{runMedal.toUpperCase()} MEDAL</strong>
              <span>
                {dispatch.scene.name} · {dispatch.scene.district}
              </span>
            </div>
            <AnimatedPoints value={total} instant={prefs.still} />
            <p className="!my-2 text-sm">
              Objects {round.points.toLocaleString('en-US')} · Speed {tally.speed} · Accuracy{' '}
              {tally.accuracy} · Hints {tally.unused}
            </p>
            <div className="daily-stats-row">
              <span>
                <Flame size={14} /> Current streak: <b>{history.streak}</b>
              </span>
              <span>
                <Trophy size={14} /> Best streak: <b>{history.bestStreak}</b>
              </span>
              <span>
                <Sparkles size={14} /> Today’s best:{' '}
                <b>
                  {completed.score.toLocaleString('en-US')} ({completed.medal.toUpperCase()})
                </b>
              </span>
            </div>
            <pre className="dispatch-preview" aria-label="Daily dispatch summary card">
              {cardText}
            </pre>
            <button type="button" className="primary" onClick={() => void handleCopy()}>
              {copied ? <Check size={17} /> : <Copy size={17} />}
              {copied ? 'Copied dispatch card' : 'Copy dispatch card'}
            </button>
            <button type="button" className="choice row" onClick={replayToday}>
              <span>Replay today’s dispatch</span>
              <RefreshCw size={16} />
            </button>
            <button type="button" className="quiet" onClick={onExit}>
              Return to main menu
            </button>
          </div>
        </article>
      </section>
    )
  }

  return (
    <section className="playground daily-playground" aria-label="Daily Manila Dispatch search">
      <header className="row bar daily-bar">
        <div className="daily-bar-head">
          <button className="quiet daily-exit" onClick={onExit} aria-label="Exit daily dispatch">
            <ArrowLeft size={17} /> Menu
          </button>
          <div className="daily-title">
            <div className="label">
              Daily #{dispatch.dispatchNumber} · {dispatch.scene.district}
            </div>
            <h2>{dispatch.scene.name}</h2>
          </div>
        </div>
        <div className="stats flex items-center">
          <span>
            <Clock size={18} />
            {formatTime(round.elapsed)}
          </span>
          <div className={'streak-box' + (round.streak >= 4 ? ' streak-hot' : '')}>
            <strong>×{Math.max(1, round.streak)}</strong>
            {streakLeft > 0 && (
              <i className="streak-meter" aria-hidden="true">
                <b style={{ width: `${Math.round(streakLeft * 100)}%` }} />
              </i>
            )}
          </div>
          <b>{round.points.toLocaleString('en-US')}</b>
          {onPause && (
            <button
              type="button"
              className="icon"
              aria-label="Pause"
              title="Pause (Esc)"
              onClick={onPause}
            >
              <Pause />
            </button>
          )}
        </div>
      </header>

      <div className="field">
        <div
          ref={setViewport}
          className="viewport"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={() => setLoupePos(null)}
          onPointerCancel={() => {
            drag.current = null
            setLoupePos(null)
          }}
        >
          <div className="canvas">
            <div
              className={'frame' + (shaking ? ' miss-shake' : '')}
              style={{
                width: `max(${zoom * 100}cqw, calc(${zoom * 100}cqh * ${width} / ${height}))`,
                aspectRatio: `${width} / ${height}`,
              }}
            >
              <img
                ref={image}
                src={dispatch.scene.photo}
                alt={`${dispatch.scene.name} in ${dispatch.scene.district}`}
                draggable={false}
                onLoad={() => {
                  setReady(true)
                  setLoadFailed(false)
                }}
                onError={() => setLoadFailed(true)}
              />
              <SceneAtmosphere
                scene={dispatch.scene.scene}
                active={ready && !prefs.still && !paused}
                imageRef={image}
              />
              {findRing && (
                <span
                  key={findRing.key}
                  className="find-ring"
                  style={{ left: `${findRing.x * 100}%`, top: `${findRing.y * 100}%` }}
                  aria-hidden="true"
                />
              )}
              {comboCallout && !prefs.still && (
                <span
                  key={comboCallout.key}
                  className="combo-float"
                  style={{ left: `${comboCallout.x * 100}%`, top: `${comboCallout.y * 100}%` }}
                  aria-hidden="true"
                >
                  {comboCallout.text}
                </span>
              )}
              {hintRing && (
                <span
                  key={hintRing.id}
                  className="reveal"
                  style={{ left: `${hintRing.x * 100}%`, top: `${hintRing.y * 100}%` }}
                  aria-hidden="true"
                />
              )}
              {shown.map((id) => {
                const pt = dispatch.scene.centerOf(id)
                return (
                  <button
                    key={id}
                    type="button"
                    className="key-find"
                    style={{ left: `${pt.x * 100}%`, top: `${pt.y * 100}%` }}
                    aria-label={`Inspect ${dispatch.scene.labelOf(id, prefs.local)}`}
                    onPointerUp={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation()
                      applyPick(id)
                    }}
                  />
                )
              })}
            </div>
          </div>
        </div>

        <div className="zoom" role="group" aria-label="Zoom controls">
          {viewport && ready && <PanControls viewport={viewport} />}
          <div className="zoom-stack">
            <button
              type="button"
              className={loupeOn ? 'loupe-active' : undefined}
              aria-label={loupeOn ? 'Disable magnifying loupe' : 'Enable magnifying loupe'}
              aria-pressed={loupeOn}
              title="Magnifying Loupe (L)"
              disabled={!ready}
              onClick={() => {
                setLoupeOn((v) => !v)
                setLoupePos(null)
              }}
            >
              <Search size={18} />
            </button>
            <button
              type="button"
              aria-label="Zoom in"
              disabled={!ready || zoom >= 3}
              onClick={() => resize(zoom + 0.5)}
            >
              <ZoomIn />
            </button>
            <button
              type="button"
              className={'zoom-readout' + (zoom > 1.05 ? ' is-zoomed' : '')}
              disabled={!ready}
              aria-label="Toggle 1x and 2x zoom"
              onClick={() => resize(zoom > 1.25 ? 1 : 2)}
            >
              {zoom.toFixed(1)}×
            </button>
            <button
              type="button"
              aria-label="Zoom out"
              disabled={!ready || zoom <= 1}
              onClick={() => resize(zoom - 0.5)}
            >
              <ZoomOut />
            </button>
          </div>
        </div>

        {loupeOn && loupePos && ready && !paused && (
          <div
            className="loupe-lens"
            aria-hidden="true"
            style={{ left: loupePos.x, top: loupePos.y }}
          >
            <svg viewBox={`${loupePos.u - 105} ${loupePos.v - 105} 210 210`}>
              <image href={dispatch.scene.photo} width={width} height={height} />
            </svg>
            <i />
          </div>
        )}
        {missFlash && (
          <span
            key={missFlash.key}
            className="flash miss"
            style={{ left: missFlash.x, top: missFlash.y }}
            aria-hidden="true"
          >
            ×
          </span>
        )}
        {(frozen || !ready) && (
          <div className="notice" role="status">
            {loadFailed
              ? 'Could not load dispatch scene.'
              : !ready
                ? 'Loading scene…'
                : 'Slow down · ' + Math.ceil((round.frozenUntil - round.elapsed) / 1000) + 's'}
          </div>
        )}
      </div>

      <footer
        className={'tray' + (findRing ? ' just-found' : '')}
        aria-label="Daily dispatch target list"
      >
        <div className="tray-progress" aria-hidden="true">
          <span
            className="tray-progress-fill"
            style={{
              width: `${(round.found.length / Math.max(1, round.found.length + round.queue.length)) * 100}%`,
            }}
          />
        </div>
        <span className="count" aria-label={`${round.found.length} of 9 found`}>
          <Eye size={18} />
          {round.found.length}/9
        </span>
        <div className={'objects' + (wideTray ? ' wide' : '')} aria-live="polite">
          {shown.map((id) => {
            const en = dispatch.scene.labelOf(id, false)
            const tl = dispatch.scene.labelOf(id, true)
            const active = clue === id
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setClue((cur) => (cur === id ? null : id))}
              >
                <span>{prefs.local ? tl : en}</span>
                {active && <small>{prefs.local ? en : tl}</small>}
              </button>
            )
          })}
        </div>
        <button
          type="button"
          className="hint"
          disabled={!round.hints || frozen}
          onClick={triggerHint}
          aria-label={`Use hint (${round.hints} left)`}
        >
          <Lightbulb size={18} />
          <span>Hint</span>
          <sup>{round.hints}</sup>
        </button>
      </footer>
    </section>
  )
}
