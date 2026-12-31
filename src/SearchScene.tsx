import { useEffect, useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Lightbulb,
  Minus,
  Pause,
  Plus,
  ScanSearch,
  Search,
  X,
} from 'lucide-react'
import type { SettingsState } from './App'
import { useCase, updateRound, type FileState } from './case/investigation'
import { advance, pick, hint } from './case/search'
import {
  sceneNames,
  photos,
  hitTest,
  center,
  targets,
  height,
  width,
  type Scene,
  type Target,
} from './case/terminal'
import { sound } from './audio'

// Subtle non-interactive fan blade airflow overlays aligned to each scene's electric fan cage.
const fanOverlays: Partial<Record<Scene, { cx: number; cy: number; size: number }>> = {
  terminal: { cx: 1092, cy: 420, size: 172 },
  counter: { cx: 723, cy: 106, size: 140 },
  shelf: { cx: 1315, cy: 385, size: 210 },
  office: { cx: 1532, cy: 112, size: 190 },
}

const keyEvidenceIds = new Set<Target>([
  'plate',
  'log',
  'cabReceipt',
  'cabPurse',
  'counterPad',
  'shelfMonitor',
  'shelfRemote',
  'garageJob',
  'officeLedger',
  'officeRecon',
  'officeMonitor',
])

type Props = {
  file: FileState
  write: (file: FileState, save?: boolean) => void
  paused: boolean
  pause: () => void
  prefs: SettingsState
}
type Flash = { x: number; y: number; value: string; kind: string }

function Detail({ id, local, photo }: { id: Target; local: boolean; photo: string }) {
  const [english, filipino, [left, top, right, bottom]] = targets[id]
  const w = right - left,
    h = bottom - top
  // Crop the original photograph so even very narrow props stay recognizable.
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

// Keep the indicator in sync with drags, keyboard focus, hints and device rotation.
function PanControls({ viewport }: { viewport: HTMLDivElement }) {
  const [view, setView] = useState({ left: 0, width: 0, total: 0 })
  useEffect(() => {
    function measure() {
      setView({
        left: viewport.scrollLeft,
        width: viewport.clientWidth,
        total: viewport.scrollWidth,
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    observer.observe(viewport.firstElementChild!)
    viewport.addEventListener('scroll', measure)
    return () => {
      observer.disconnect()
      viewport.removeEventListener('scroll', measure)
    }
  }, [viewport])
  if (view.total <= view.width + 1) return null
  function pan(direction: number) {
    viewport.scrollBy({ left: direction * view.width * 0.72, behavior: 'instant' })
  }
  return (
    <div className="pan" role="group" aria-label="Pan across the scene">
      <button aria-label="Pan left" disabled={view.left < 1} onClick={() => pan(-1)}>
        <ChevronLeft />
      </button>
      <span className="pan-track" aria-hidden="true">
        <i
          style={{
            width: (view.width / view.total) * 100 + '%',
            left: (view.left / view.total) * 100 + '%',
          }}
        />
      </span>
      <button
        aria-label="Pan right"
        disabled={view.left + view.width >= view.total - 1}
        onClick={() => pan(1)}
      >
        <ChevronRight />
      </button>
    </div>
  )
}
export function SearchScene({ file, write, paused, pause, prefs }: Props) {
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null)
  const image = useRef<HTMLImageElement>(null)
  const drag = useRef<{ x: number; y: number; left: number; top: number; moving: boolean } | null>(
    null,
  )
  const pinch = useRef<{ dist: number; zoom: number } | null>(null)
  const finishTimer = useRef<number | null>(null)
  const zoomRef = useRef(1)
  const [zoom, setZoom] = useState(1)
  zoomRef.current = zoom
  const [ready, setReady] = useState(false)
  const [finishing, setFinishing] = useState(false)
  const [flash, setFlash] = useState<Flash | null>(null)
  const [ring, setRing] = useState<{ x: number; y: number; key: number } | null>(null)
  const [shaking, setShaking] = useState(false)
  const [clueToast, setClueToast] = useState<string | null>(null)
  const [loupeOn, setLoupeOn] = useState(false)
  const [loupePos, setLoupePos] = useState<{ x: number; y: number; u: number; v: number } | null>(
    null,
  )
  const [tipDismissed, setTipDismissed] = useState(() => {
    try {
      return window.localStorage.getItem('manila-field-tip-dismissed') === '1'
    } catch {
      return false
    }
  })
  function dismissTip() {
    setTipDismissed(true)
    try {
      window.localStorage.setItem('manila-field-tip-dismissed', '1')
    } catch {
      /* Ignore storage restrictions. */
    }
  }
  const [label, setLabel] = useState<Target | null>(null)
  const [hinted, setHinted] = useState<Target | null>(null)
  const [wideTray, setWideTray] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= 1024,
  )
  useEffect(() => {
    const onResize = () => setWideTray(window.innerWidth >= 1024)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  const scene = file.scene ?? 'terminal'
  const photo = photos[scene]
  const r = file.round
  const visibleCount = wideTray ? 6 : 4
  const active = r.queue.slice(0, visibleCount)
  const locked = r.elapsed < r.frozenUntil
  const seconds = Math.floor(r.elapsed / 1000)
  const mmss = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
  useEffect(() => {
    if (paused || !ready) return
    let before = performance.now()
    function tick() {
      const now = performance.now()
      const f = useCase.getState().file
      if (f?.stage === 'search' && !document.hidden) {
        const next = advance(f.round, now - before)
        write(
          updateRound(f, next),
          Math.floor(next.elapsed / 5000) !== Math.floor(f.round.elapsed / 5000),
        )
      }
      before = now
    }
    function flush() {
      const saved = useCase.getState().file
      if (saved?.stage === 'search') write(saved)
    }
    const id = setInterval(tick, 100)
    window.addEventListener('pagehide', flush)
    return () => {
      clearInterval(id)
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [ready, paused, write])
  useEffect(() => {
    if (flash) {
      const t = setTimeout(() => setFlash(null), 850)
      return () => clearTimeout(t)
    }
  }, [flash])
  useEffect(() => {
    if (!ring) return
    const t = setTimeout(() => setRing(null), 680)
    return () => clearTimeout(t)
  }, [ring])
  useEffect(() => {
    if (!shaking) return
    const t = setTimeout(() => setShaking(false), 280)
    return () => clearTimeout(t)
  }, [shaking])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!paused && (e.key === 'l' || e.key === 'L')) {
        setLoupeOn((v) => !v)
        setLoupePos(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [paused])
  useEffect(() => {
    if (!clueToast) return
    const t = setTimeout(() => setClueToast(null), 2400)
    return () => clearTimeout(t)
  }, [clueToast])
  useEffect(() => {
    if (label) {
      const t = setTimeout(() => setLabel(null), 3000)
      return () => clearTimeout(t)
    }
  }, [label])
  useEffect(() => {
    if (hinted) {
      const t = setTimeout(() => setHinted(null), 3200)
      return () => clearTimeout(t)
    }
  }, [hinted])
  function focusAt(x: number, y: number) {
    const v = viewport!,
      img = image.current!
    v.scrollTo({
      left: img.parentElement!.offsetLeft + x * img.clientWidth - v.clientWidth / 2,
      top: img.parentElement!.offsetTop + y * img.clientHeight - v.clientHeight / 2,
      behavior: prefs.still ? 'instant' : 'smooth',
    })
  }
  function resize(scale: number) {
    const clamped = Math.max(1, Math.min(3, Math.round(scale * 4) / 4))
    const v = viewport,
      img = image.current
    if (!v || !img) {
      setZoom(clamped)
      return
    }
    const x = (v.scrollLeft + v.clientWidth / 2 - img.parentElement!.offsetLeft) / img.clientWidth
    const y = (v.scrollTop + v.clientHeight / 2 - img.parentElement!.offsetTop) / img.clientHeight
    setZoom(clamped)
    requestAnimationFrame(() => {
      if (image.current) focusAt(x, y)
    })
  }
  useEffect(() => {
    if (!viewport || !ready || paused) return
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey && !(Math.abs(e.deltaY) >= 24 && Math.abs(e.deltaX) === 0))
        return
      e.preventDefault()
      const step = e.deltaY < 0 ? 0.25 : -0.25
      const next = Math.max(1, Math.min(3, Math.round((zoomRef.current + step) * 4) / 4))
      if (next === zoomRef.current) return
      const img = image.current
      if (!img) {
        setZoom(next)
        return
      }
      const rect = img.getBoundingClientRect()
      const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
      const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
      setZoom(next)
      requestAnimationFrame(() => {
        if (!image.current) return
        const el = image.current
        viewport.scrollTo({
          left: el.parentElement!.offsetLeft + x * el.clientWidth - viewport.clientWidth / 2,
          top: el.parentElement!.offsetTop + y * el.clientHeight - viewport.clientHeight / 2,
          behavior: 'instant',
        })
      })
    }
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const [a, b] = [e.touches[0], e.touches[1]]
        pinch.current = { dist: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), zoom: zoomRef.current }
      }
    }
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinch.current && pinch.current.dist > 10) {
        e.preventDefault()
        const [a, b] = [e.touches[0], e.touches[1]]
        const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
        const next = Math.max(1, Math.min(3, Math.round((pinch.current.zoom * (dist / pinch.current.dist)) * 4) / 4))
        setZoom(next)
      }
    }
    const onTouchEnd = () => {
      pinch.current = null
    }
    viewport.addEventListener('wheel', onWheel, { passive: false })
    viewport.addEventListener('touchstart', onTouchStart, { passive: true })
    viewport.addEventListener('touchmove', onTouchMove, { passive: false })
    viewport.addEventListener('touchend', onTouchEnd)
    return () => {
      viewport.removeEventListener('wheel', onWheel)
      viewport.removeEventListener('touchstart', onTouchStart)
      viewport.removeEventListener('touchmove', onTouchMove)
      viewport.removeEventListener('touchend', onTouchEnd)
    }
  }, [viewport, ready, paused])
  function reveal() {
    const next = hint(r)
    if (next === r || hinted) return
    write(updateRound(file, next))
    const id = active[0],
      p = center(id)
    setLabel(null)
    setHinted(id)
    focusAt(p.x, p.y)
  }
  useEffect(() => {
    return () => {
      if (finishTimer.current !== null) window.clearTimeout(finishTimer.current)
    }
  }, [])
  function choose(id: Target | null, x: number, y: number, fromTouch = false) {
    if (!ready || paused || locked || finishing) return
    const next = pick(r, id, visibleCount)
    if (next === r) return
    setLabel(null)
    if (hinted === id) setHinted(null)
    sound(id ? (next.queue.length ? 'find' : 'star') : 'miss', prefs.sound, prefs.sfxVolume, next.streak)
    if (id) {
      const pt = center(id)
      setRing({ x: pt.x, y: pt.y, key: next.points })
      if (keyEvidenceIds.has(id)) {
        sound('paper', prefs.sound, prefs.sfxVolume)
        setClueToast(targets[id][0])
      }
    } else {
      setShaking(true)
    }
    setFlash({ x, y, value: id ? '+' + 500 * next.streak : '×', kind: id ? 'hit' : 'miss' })
    if (fromTouch && next.queue.length === 0) {
      // Brief pause lets WebKit's synthetic touch click settle before Results mounts.
      setFinishing(true)
      finishTimer.current = window.setTimeout(() => {
        finishTimer.current = null
        write(updateRound(file, next))
      }, 240)
      return
    }
    write(updateRound(file, next))
  }
  const p = hinted && center(hinted)
  const fan = !prefs.still && ready && !paused ? fanOverlays[scene] : undefined
  const streakLeft =
    r.streak > 1 && r.lastFind !== null ? Math.max(0, Math.min(1, 1 - (r.elapsed - r.lastFind) / 4000)) : 0
  return (
    <section className="playground">
      <header className="row bar">
        <div>
          <small className="label">
            Case 01 · Quiapo{prefs.reducedGore ? ' · Reduced gore' : ''}
          </small>
          <h2>{sceneNames[scene]}</h2>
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
      {!tipDismissed && file.score === 0 && r.found.length === 0 && (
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
                alt={
                  scene === 'terminal'
                    ? 'Quiapo terminal with a jeepney beside the dispatcher’s booth'
                    : sceneNames[scene] + ' search photograph'
                }
                draggable={false}
                onLoad={() => setReady(true)}
                ref={image}
                src={photo}
                onPointerDown={(e) => {
                  if (!e.isPrimary || e.button !== 0) return
                  setLabel(null)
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
                      const u = Math.max(0, Math.min(width, ((e.clientX - rect.left) * width) / rect.width))
                      const v = Math.max(0, Math.min(height, ((e.clientY - rect.top) * height) / rect.height))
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
                }}
                onPointerUp={(e) => {
                  if (!e.isPrimary) return
                  const d = drag.current
                  drag.current = null
                  if (!d || d.moving || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return
                  const rect = e.currentTarget.getBoundingClientRect()
                  choose(
                    hitTest(active, rect, e.clientX, e.clientY),
                    e.clientX,
                    e.clientY,
                    e.pointerType === 'touch',
                  )
                }}
              />
              {fan && (
                <span
                  className="fan-motion"
                  aria-hidden="true"
                  style={{
                    left: (fan.cx / width) * 100 + '%',
                    top: (fan.cy / height) * 100 + '%',
                    width: (fan.size / width) * 100 + '%',
                  }}
                />
              )}
              {active.map((id) => {
                const pt = center(id)
                return (
                  <button
                    className="key-find"
                    key={id}
                    aria-label={'Inspect ' + targets[id][0]}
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
            disabled={!ready || zoom >= 3}
            aria-label="Zoom in"
            onClick={() => resize(zoom + 0.5)}
          >
            <Plus />
          </button>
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
            {!ready
              ? 'Loading scene…'
              : 'Slow down · ' + Math.ceil((r.frozenUntil - r.elapsed) / 1000) + 's'}
          </div>
        )}
      </div>
      <footer className="tray">
        <span className="count">
          <ScanSearch />
          {r.found.length} / {r.found.length + r.queue.length}
        </span>
        <div className={'objects' + (wideTray ? ' wide' : '')} aria-live="polite">
          {active.map((id) => (
            <button
              key={id}
              onPointerDown={() => setLabel(id)}
              onFocus={() => setLabel(id)}
              onClick={() => setLabel(id)}
              onBlur={() => setLabel(null)}
            >
              {targets[id][prefs.local ? 1 : 0]}
            </button>
          ))}
        </div>
        <button
          className="hint"
          disabled={!ready || !r.hints || !!hinted || locked}
          onClick={reveal}
          aria-label={'Hint, ' + r.hints + ' remaining'}
        >
          <Lightbulb />
          <span>{r.hints ? 'Hint' : 30 - (seconds % 30) + 's'}</span>
          <sup>{r.hints}</sup>
        </button>
      </footer>
    </section>
  )
}
