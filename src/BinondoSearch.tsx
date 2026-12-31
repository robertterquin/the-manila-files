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
} from 'lucide-react'
import type { SettingsState } from './App'
import {
  advanceBinondoRound,
  binondoPhotos,
  binondoSceneNames,
  hintBinondoRound,
  pickBinondoRound,
  updateBinondoRound,
  useCase2,
  type BinondoScene,
  type BinondoState,
} from './case/binondo'
import {
  binondoCenter,
  binondoHitTest,
  binondoTargets,
  type BinondoTarget,
} from './case/binondoScenes'
import { height, width } from './case/terminal'
import { sound } from './audio'

const fanOverlays: Partial<Record<BinondoScene, { cx: number; cy: number; size: number }>> = {
  storefront: { cx: 1418, cy: 454, size: 170 },
  teahouse: { cx: 1130, cy: 132, size: 185 },
  annex: { cx: 1358, cy: 334, size: 180 },
  counting: { cx: 1272, cy: 114, size: 165 },
}

type Flash = { x: number; y: number; value: string; kind: string }

function Detail({ id, local, photo }: { id: BinondoTarget; local: boolean; photo: string }) {
  const [english, filipino, [left, top, right, bottom]] = binondoTargets[id]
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
  const pan = (dir: number) =>
    viewport.scrollBy({ left: dir * view.width * 0.72, behavior: 'instant' })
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

export function BinondoSearch({
  file,
  write,
  paused,
  pause,
  prefs,
}: {
  file: BinondoState
  write: (f: BinondoState, save?: boolean) => void
  paused: boolean
  pause: () => void
  prefs: SettingsState
}) {
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null)
  const image = useRef<HTMLImageElement>(null)
  const drag = useRef<{ x: number; y: number; left: number; top: number; moving: boolean } | null>(
    null,
  )
  const [zoom, setZoom] = useState(1)
  const [ready, setReady] = useState(false)
  const [flash, setFlash] = useState<Flash | null>(null)
  const [label, setLabel] = useState<BinondoTarget | null>(null)
  const [hinted, setHinted] = useState<BinondoTarget | null>(null)
  const [wideTray, setWideTray] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= 1024,
  )
  useEffect(() => {
    const onResize = () => setWideTray(window.innerWidth >= 1024)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const photo = binondoPhotos[file.scene]
  const r = file.round
  const visibleCount = wideTray ? 6 : 4
  const active = r.queue.slice(0, visibleCount) as BinondoTarget[]
  const locked = r.elapsed < r.frozenUntil
  const seconds = Math.floor(r.elapsed / 1000)
  const mmss = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')

  useEffect(() => {
    if (paused || !ready) return
    let before = performance.now()
    const tick = () => {
      const now = performance.now()
      const f = useCase2.getState().file
      if (f?.stage === 'search' && !document.hidden) {
        const next = advanceBinondoRound(f.round, now - before)
        write(
          updateBinondoRound(f, next),
          Math.floor(next.elapsed / 5000) !== Math.floor(f.round.elapsed / 5000),
        )
      }
      before = now
    }
    const id = window.setInterval(tick, 100)
    return () => window.clearInterval(id)
  }, [ready, paused, write])

  useEffect(() => {
    if (!flash) return
    const t = window.setTimeout(() => setFlash(null), 850)
    return () => window.clearTimeout(t)
  }, [flash])

  useEffect(() => {
    if (!label) return
    const t = window.setTimeout(() => setLabel(null), 3000)
    return () => window.clearTimeout(t)
  }, [label])

  useEffect(() => {
    if (!hinted) return
    const t = window.setTimeout(() => setHinted(null), 3200)
    return () => window.clearTimeout(t)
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
    const v = viewport!,
      img = image.current!
    const x = (v.scrollLeft + v.clientWidth / 2 - img.parentElement!.offsetLeft) / img.clientWidth
    const y = (v.scrollTop + v.clientHeight / 2 - img.parentElement!.offsetTop) / img.clientHeight
    setZoom(scale)
    requestAnimationFrame(() => {
      if (image.current) focusAt(x, y)
    })
  }

  function reveal() {
    const next = hintBinondoRound(r)
    if (next === r || hinted || !active.length) return
    write(updateBinondoRound(file, next))
    const id = active[0],
      p = binondoCenter(id)
    setLabel(null)
    setHinted(id)
    focusAt(p.x, p.y)
  }

  function choose(id: BinondoTarget | null, x: number, y: number) {
    if (!ready || paused || locked) return
    const next = pickBinondoRound(r, id, visibleCount)
    if (next === r) return
    setLabel(null)
    if (hinted === id) setHinted(null)
    sound(
      id ? (next.queue.length ? 'find' : 'star') : 'miss',
      prefs.sound,
      prefs.sfxVolume,
      next.streak,
    )
    setFlash({ x, y, value: id ? '+' + 500 * next.streak : '×', kind: id ? 'hit' : 'miss' })
    write(updateBinondoRound(file, next))
  }

  const p = hinted && binondoCenter(hinted)
  const fan = !prefs.still && ready && !paused ? fanOverlays[file.scene] : undefined

  return (
    <section className="playground">
      <header className="row bar">
        <div>
          <small className="label">
            Case 02 · Binondo{prefs.reducedGore ? ' · Reduced gore' : ''}
          </small>
          <h2>{binondoSceneNames[file.scene]}</h2>
        </div>
        <div className="row stats">
          <span>
            <Clock3 /> {mmss}
          </span>
          <strong>×{Math.max(1, r.streak)}</strong>
          <b>{r.points.toLocaleString('en-US')}</b>
          <button aria-label="Pause" className="icon" onClick={pause}>
            <Pause fill="currentColor" />
          </button>
        </div>
      </header>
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
              className="frame"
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
                alt={binondoSceneNames[file.scene] + ' Binondo search photograph'}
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
                  const d = drag.current
                  if (!d || !e.isPrimary) return
                  const dx = e.clientX - d.x,
                    dy = e.clientY - d.y
                  if (Math.hypot(dx, dy) > 6) d.moving = true
                  if (d.moving) viewport!.scrollTo(d.left - dx, d.top - dy)
                }}
                onPointerCancel={() => {
                  drag.current = null
                }}
                onPointerUp={(e) => {
                  if (!e.isPrimary) return
                  const d = drag.current
                  drag.current = null
                  if (!d || d.moving || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return
                  const rect = e.currentTarget.getBoundingClientRect()
                  choose(binondoHitTest(active, rect, e.clientX, e.clientY), e.clientX, e.clientY)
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
                const pt = binondoCenter(id)
                return (
                  <button
                    className="key-find"
                    key={id}
                    aria-label={'Inspect ' + binondoTargets[id][0]}
                    style={{ left: pt.x * 100 + '%', top: pt.y * 100 + '%' }}
                    onClick={(e) => {
                      const b = e.currentTarget.getBoundingClientRect()
                      choose(id, b.x + 14, b.y + 14)
                    }}
                  />
                )
              })}
              {p && (
                <span className="reveal" style={{ left: p.x * 100 + '%', top: p.y * 100 + '%' }} />
              )}
            </div>
          </div>
        </div>
        <div className="zoom">
          {viewport && ready && <PanControls viewport={viewport} />}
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
              {binondoTargets[id][prefs.local ? 1 : 0]}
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
