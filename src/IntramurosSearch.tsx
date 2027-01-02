import { useEffect, useRef, useState } from 'react'
import { Clock3, Lightbulb, Minus, Pause, Plus, ScanSearch, Search, X } from 'lucide-react'
import type { SettingsState } from './App'
import {
  advanceIntramurosRound,
  hintIntramurosRound,
  intramurosPhotos,
  intramurosSceneNames,
  pickIntramurosRound,
  updateIntramurosRound,
  useCase3,
  type IntramurosState,
} from './case/intramuros'
import {
  intramurosCenter,
  intramurosHitTest,
  intramurosTargets,
  type IntramurosTarget,
} from './case/intramurosScenes'
import { height, width } from './case/terminal'
import { sound } from './audio'
import { PanControls } from './PanControls'
import { SceneAtmosphere } from './SceneAtmosphere'
import { useFieldTip, usePreviewCue } from './useFieldTip'
import { useSearchViewport } from './useSearchViewport'

const intramurosKeyEvidence = new Set<IntramurosTarget>([
  'recSeal',
  'recFolders',
  'pressStrip',
  'pressDie',
  'kapPad',
  'courtCamera',
  'courtKeyTag',
  'chamLedgers',
  'chamEnvelope',
  'vaultKeycard',
  'vaultMonitor',
])

type Flash = { x: number; y: number; value: string; kind: string }

function Detail({ id, local, photo }: { id: IntramurosTarget; local: boolean; photo: string }) {
  const [english, filipino, [left, top, right, bottom]] = intramurosTargets[id]
  const w = right - left,
    h = bottom - top
  const cropWidth = Math.min(width, Math.max(w + 12, h * 0.64))
  const cropHeight = Math.min(height, Math.max(h + 12, w * 0.55))
  const x = Math.max(0, Math.min(width - cropWidth, (left + right - cropWidth) / 2))
  const y = Math.max(0, Math.min(height - cropHeight, (top + bottom - cropHeight) / 2))
  return (
    <div className="detail" role="status">
      <svg
        aria-hidden="true"
        viewBox={[x, y, cropWidth, cropHeight].join(' ')}
        style={{ aspectRatio: cropWidth / cropHeight }}
      >
        <image href={photo} width={width} height={height} />
      </svg>
      <div>
        <b>{local ? filipino : english}</b>
        <span>{local ? english : filipino}</span>
      </div>
    </div>
  )
}

export function IntramurosSearch({
  file,
  write,
  paused,
  pause,
  prefs,
}: {
  file: IntramurosState
  write: (f: IntramurosState, save?: boolean) => void
  paused: boolean
  pause: () => void
  prefs: SettingsState
}) {
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null)
  const image = useRef<HTMLImageElement>(null)
  const drag = useRef<{ x: number; y: number; left: number; top: number; moving: boolean } | null>(
    null,
  )
  const finishTimer = useRef<number | null>(null)
  const [ready, setReady] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const [finishing, setFinishing] = useState(false)
  const [flash, setFlash] = useState<Flash | null>(null)
  const [ring, setRing] = useState<{ x: number; y: number; key: number } | null>(null)
  const [shaking, setShaking] = useState(false)
  const [clueToast, setClueToast] = useState<string | null>(null)
  const { tipDismissed, dismissTip } = useFieldTip()
  const { previewSeen, markPreviewSeen } = usePreviewCue()
  const { zoom, resize, focusAt, loupeOn, setLoupeOn, loupePos, setLoupePos, wideTray } =
    useSearchViewport({
      viewport,
      image,
      ready,
      paused,
      still: prefs.still,
      onHint: () => reveal(),
      onPinchStart: () => {
        drag.current = null
      },
    })
  const [label, setLabel] = useState<IntramurosTarget | null>(null)
  const [pinnedLabel, setPinnedLabel] = useState(false)
  const [foundPill, setFoundPill] = useState<string | null>(null)
  const [hinted, setHinted] = useState<IntramurosTarget | null>(null)

  const photo = intramurosPhotos[file.scene]
  const r = file.round
  const visibleCount = wideTray ? 6 : 4
  const active = r.queue.slice(0, visibleCount) as IntramurosTarget[]
  const locked = r.elapsed < r.frozenUntil
  const seconds = Math.floor(r.elapsed / 1000)
  const mmss = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')

  useEffect(() => {
    const img = image.current
    if (img && img.complete && img.naturalWidth > 0) setReady(true)
  }, [photo])

  useEffect(() => {
    if (paused || !ready) return
    let before = performance.now()
    const tick = () => {
      const now = performance.now()
      const f = useCase3.getState().file
      if (f?.stage === 'search' && !document.hidden) {
        const dt = Math.min(250, now - before)
        const next = advanceIntramurosRound(f.round, dt)
        write(
          updateIntramurosRound(f, next),
          Math.floor(next.elapsed / 5000) !== Math.floor(f.round.elapsed / 5000),
        )
      }
      before = now
    }
    const flush = () => {
      const saved = useCase3.getState().file
      if (saved?.stage === 'search') write(saved)
    }
    const id = window.setInterval(tick, 100)
    window.addEventListener('pagehide', flush)
    return () => {
      window.clearInterval(id)
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [ready, paused, write])

  useEffect(() => {
    if (!flash) return
    const t = window.setTimeout(() => setFlash(null), 850)
    return () => window.clearTimeout(t)
  }, [flash])
  useEffect(() => {
    if (!ring) return
    const t = window.setTimeout(() => setRing(null), 680)
    return () => window.clearTimeout(t)
  }, [ring])
  useEffect(() => {
    if (!shaking) return
    const t = window.setTimeout(() => setShaking(false), 280)
    return () => window.clearTimeout(t)
  }, [shaking])
  useEffect(() => {
    if (!clueToast) return
    const t = window.setTimeout(() => setClueToast(null), 2400)
    return () => window.clearTimeout(t)
  }, [clueToast])
  useEffect(() => {
    if (!foundPill) return
    const t = window.setTimeout(() => setFoundPill(null), 1400)
    return () => window.clearTimeout(t)
  }, [foundPill])
  useEffect(() => {
    if (!label || pinnedLabel) return
    const t = window.setTimeout(() => setLabel(null), 3000)
    return () => window.clearTimeout(t)
  }, [label, pinnedLabel])
  useEffect(() => {
    if (!hinted) return
    const t = window.setTimeout(() => setHinted(null), 3200)
    return () => window.clearTimeout(t)
  }, [hinted])
  useEffect(() => {
    return () => {
      if (finishTimer.current !== null) window.clearTimeout(finishTimer.current)
    }
  }, [])

  function reveal() {
    if (!ready || paused || locked || finishing || hinted || !active.length) return
    const next = hintIntramurosRound(r)
    if (next === r) return
    write(updateIntramurosRound(file, next))
    const id = active[0],
      p = intramurosCenter(id)
    setLabel(null)
    setPinnedLabel(false)
    setHinted(id)
    focusAt(p.x, p.y)
  }

  function choose(id: IntramurosTarget | null, x: number, y: number, fromTouch = false) {
    if (!ready || paused || locked || finishing) return
    const next = pickIntramurosRound(r, id, visibleCount)
    if (next === r) return
    setLabel(null)
    setPinnedLabel(false)
    if (hinted === id) setHinted(null)
    sound(
      id ? (next.queue.length ? 'find' : 'star') : 'miss',
      prefs.sound,
      prefs.sfxVolume,
      next.streak,
    )
    if (id) {
      const pt = intramurosCenter(id)
      setRing({ x: pt.x, y: pt.y, key: next.points })
      setFoundPill(intramurosTargets[id][prefs.local ? 1 : 0])
      if (intramurosKeyEvidence.has(id)) {
        sound('paper', prefs.sound, prefs.sfxVolume)
        setClueToast(intramurosTargets[id][0])
      }
    } else {
      setShaking(true)
    }
    const hitText =
      next.streak >= 6
        ? '+3,000 · MAX ×6'
        : next.streak > 1
          ? '+' + (500 * next.streak).toLocaleString('en-US') + ' · ×' + next.streak
          : '+500'
    setFlash({ x, y, value: id ? hitText : '×', kind: id ? 'hit' : 'miss' })
    if (fromTouch && next.queue.length === 0) {
      setFinishing(true)
      finishTimer.current = window.setTimeout(() => {
        finishTimer.current = null
        const latest = useCase3.getState().file
        if (latest?.stage === 'search') write(updateIntramurosRound(latest, next))
      }, 240)
      return
    }
    write(updateIntramurosRound(file, next))
  }

  const p = hinted && intramurosCenter(hinted)
  const streakLeft =
    r.streak > 1 && r.lastFind !== null
      ? Math.max(0, Math.min(1, 1 - (r.elapsed - r.lastFind) / 4000))
      : 0

  return (
    <section className="playground" data-district="intramuros">
      <header className="row bar">
        <div>
          <small className="label">
            Case 03 · Intramuros{prefs.reducedGore ? ' · Reduced gore' : ''}
          </small>
          <h2>{intramurosSceneNames[file.scene]}</h2>
        </div>
        <div className="row stats">
          <span>
            <Clock3 /> {mmss}
          </span>
          <div className={'streak-box' + (r.streak >= 4 ? ' streak-hot' : '')}>
            <strong>×{Math.max(1, r.streak)}</strong>
            {streakLeft > 0 && (
              <i className="streak-meter" aria-hidden="true">
                <b style={{ width: `${streakLeft * 100}%` }} />
              </i>
            )}
          </div>
          <b>{r.points.toLocaleString('en-US')}</b>
          <button aria-label="Pause" className="icon" onClick={pause}>
            <Pause fill="currentColor" />
          </button>
        </div>
      </header>
      {!tipDismissed && Object.keys(file.sceneScores).length === 0 && r.found.length === 0 && (
        <div className="field-tip" role="note" aria-label="Detective Lia field tip">
          <img src="./art/lia.webp" alt="" />
          <span>
            <b>Det. Lia · Tip:</b> Scroll or pinch to zoom · Press <kbd>L</kbd> for the Loupe · Tap
            any tray label for a close-up · Chain finds within 4s for ×6.
          </span>
          <button
            type="button"
            className="tip-close"
            aria-label="Dismiss field tip"
            onClick={dismissTip}
          >
            <X size={14} />
          </button>
        </div>
      )}
      <div className="field">
        <div className="viewport" ref={setViewport}>
          <div
            className="canvas"
            style={{
              width: 'max(100%, ' + zoom * 100 + 'cqw)',
              height: 'max(100%, ' + zoom * 100 + 'cqh)',
            }}
          >
            <div
              className={'frame' + (shaking ? ' miss-shake' : '')}
              style={{
                width:
                  'max(min(' +
                  zoom * 100 +
                  'cqw, ' +
                  (zoom * 100 * width) / height +
                  'cqh), ' +
                  zoom * 148 +
                  'cqh)',
                aspectRatio: width + '/' + height,
              }}
            >
              <img
                alt={intramurosSceneNames[file.scene] + ' Intramuros search photograph'}
                draggable={false}
                onLoad={() => {
                  setReady(true)
                  setLoadFailed(false)
                }}
                onError={() => setLoadFailed(true)}
                ref={image}
                src={photo}
                onPointerDown={(e) => {
                  if (!e.isPrimary) {
                    drag.current = null
                    return
                  }
                  if (e.button !== 0) return
                  setLabel(null)
                  setPinnedLabel(false)
                  const v = viewport!
                  drag.current = {
                    x: e.clientX,
                    y: e.clientY,
                    left: v.scrollLeft,
                    top: v.scrollTop,
                    moving: false,
                  }
                  e.currentTarget.setPointerCapture(e.pointerId)
                }}
                onPointerMove={(e) => {
                  if (loupeOn && image.current) {
                    const rect = image.current.getBoundingClientRect()
                    if (rect.width > 0 && rect.height > 0) {
                      const u = Math.max(
                        0,
                        Math.min(width, ((e.clientX - rect.left) * width) / rect.width),
                      )
                      const v = Math.max(
                        0,
                        Math.min(height, ((e.clientY - rect.top) * height) / rect.height),
                      )
                      setLoupePos({ x: e.clientX, y: e.clientY, u, v })
                    }
                  }
                  const d = drag.current
                  if (!d || !e.isPrimary) return
                  const dx = e.clientX - d.x,
                    dy = e.clientY - d.y
                  if (Math.hypot(dx, dy) > 6) d.moving = true
                  if (d.moving) viewport!.scrollTo(d.left - dx, d.top - dy)
                }}
                onPointerLeave={() => setLoupePos(null)}
                onPointerCancel={() => {
                  drag.current = null
                  setLoupePos(null)
                }}
                onPointerUp={(e) => {
                  if (e.pointerType === 'touch') setLoupePos(null)
                  if (!e.isPrimary) return
                  const d = drag.current
                  drag.current = null
                  if (!d || d.moving || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return
                  const rect = e.currentTarget.getBoundingClientRect()
                  choose(
                    intramurosHitTest(active, rect, e.clientX, e.clientY),
                    e.clientX,
                    e.clientY,
                    e.pointerType === 'touch',
                  )
                }}
              />
              <SceneAtmosphere
                scene={file.scene}
                active={!prefs.still && ready && !paused}
                imageRef={image}
              />
              {active.map((id) => {
                const pt = intramurosCenter(id)
                return (
                  <button
                    className="key-find"
                    key={id}
                    aria-label={'Inspect ' + intramurosTargets[id][prefs.local ? 1 : 0]}
                    style={{ left: pt.x * 100 + '%', top: pt.y * 100 + '%' }}
                    onClick={(e) => {
                      const b = e.currentTarget.getBoundingClientRect()
                      choose(id, b.x + 14, b.y + 14)
                    }}
                  />
                )
              })}
              {ring && (
                <span
                  key={ring.key}
                  className="find-ring"
                  aria-hidden="true"
                  style={{ left: ring.x * 100 + '%', top: ring.y * 100 + '%' }}
                />
              )}
              {p && (
                <span className="reveal" style={{ left: p.x * 100 + '%', top: p.y * 100 + '%' }} />
              )}
            </div>
          </div>
        </div>
        <div className="zoom">
          {viewport && ready && <PanControls viewport={viewport} />}
          <div className="zoom-stack">
            <button
              type="button"
              aria-label="Toggle magnifying loupe"
              aria-pressed={loupeOn}
              title="Magnifying loupe (L)"
              className={loupeOn ? 'loupe-active' : undefined}
              disabled={!ready}
              onClick={() => {
                setLoupeOn((v) => !v)
                setLoupePos(null)
              }}
            >
              <Search />
            </button>
            <button
              aria-label="Zoom out"
              disabled={!ready || zoom === 1}
              onClick={() => resize(zoom - 0.5)}
            >
              <Minus />
            </button>
            <button
              type="button"
              className={'zoom-readout' + (zoom > 1 ? ' is-zoomed' : '')}
              disabled={!ready}
              aria-label={zoom > 1 ? 'Reset zoom to 1x' : 'Quick zoom to 2x'}
              title={zoom > 1 ? 'Reset zoom to 1.0×' : 'Quick zoom to 2.0×'}
              onClick={() => resize(zoom > 1 ? 1 : 2)}
            >
              {zoom.toFixed(1)}×
            </button>
            <button
              disabled={!ready || zoom >= 3}
              aria-label="Zoom in"
              onClick={() => resize(zoom + 0.5)}
            >
              <Plus />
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
              <image href={photo} width={width} height={height} />
            </svg>
            <i />
          </div>
        )}
        {clueToast && (
          <div className="clue-toast" aria-live="polite">
            <small>Key evidence logged</small>
            <strong>{clueToast}</strong>
          </div>
        )}
        {flash && (
          <span
            key={r.points + '-' + r.misses}
            className={'flash ' + flash.kind}
            style={{ left: flash.x, top: flash.y }}
          >
            {flash.value}
          </span>
        )}
        {label && ready && !locked && !paused && (
          <Detail id={label} local={prefs.local} photo={photo} />
        )}
        {(locked || !ready) && (
          <div className="notice" role="status">
            {loadFailed
              ? 'Could not load scene photo.'
              : !ready
                ? 'Loading scene…'
                : 'Slow down · ' + Math.ceil((r.frozenUntil - r.elapsed) / 1000) + 's'}
          </div>
        )}
      </div>
      <footer className={'tray' + (ring ? ' just-found' : '')}>
        <div className="tray-progress" aria-hidden="true">
          <span
            className="tray-progress-fill"
            style={{
              width: `${(r.found.length / Math.max(1, r.found.length + r.queue.length)) * 100}%`,
            }}
          />
        </div>
        {ready && !paused && !locked && !label && !foundPill && !previewSeen && r.found.length < 2 && (
          <div className="tray-preview-cue" aria-hidden="true">
            Tap any item below for a free close-up
          </div>
        )}
        {foundPill && !paused && (
          <div className="found-pill" aria-live="polite">
            <span>✓ Found</span>
            <strong>{foundPill}</strong>
          </div>
        )}
        <span className="count">
          <ScanSearch />
          {r.found.length} / {r.found.length + r.queue.length}
        </span>
        <div className={'objects' + (wideTray ? ' wide' : '')} aria-live="polite">
          {active.map((id) => {
            const isPinned = label === id && pinnedLabel
            return (
              <button
                key={id}
                className={isPinned ? 'is-previewing' : undefined}
                aria-pressed={isPinned}
                onFocus={() => {
                  if (!pinnedLabel) setLabel(id)
                  markPreviewSeen()
                }}
                onClick={() => {
                  if (label === id && pinnedLabel) {
                    setLabel(null)
                    setPinnedLabel(false)
                  } else {
                    setLabel(id)
                    setPinnedLabel(true)
                  }
                  markPreviewSeen()
                }}
                onBlur={() => {
                  if (!pinnedLabel) setLabel(null)
                }}
              >
                {intramurosTargets[id][prefs.local ? 1 : 0]}
              </button>
            )
          })}
        </div>
        <button
          className={'hint' + (!r.hints ? ' is-recharging' : '')}
          disabled={!ready || !r.hints || !!hinted || locked}
          onClick={reveal}
          aria-label={'Hint, ' + r.hints + ' remaining'}
        >
          {!r.hints && (
            <span
              className="hint-recharge"
              aria-hidden="true"
              style={{ width: `${((r.elapsed % 30000) / 30000) * 100}%` }}
            />
          )}
          <Lightbulb />
          <span>{r.hints ? 'Hint' : 30 - (seconds % 30) + 's'}</span>
          <sup>{r.hints}</sup>
        </button>
      </footer>
    </section>
  )
}
