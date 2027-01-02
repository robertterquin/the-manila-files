import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Minus,
  Plus,
} from 'lucide-react'
import { sound } from './audio'
import {
  aligned,
  cameraPhotos,
  clock,
  clockSyncHint,
  garageReview,
  streetReview,
  type Camera,
  type Frame,
} from './case/camera'

const titles: Record<Camera, string> = {
  street: 'Terminal street',
  counter: 'Pares counter',
  garage: 'Garage passage',
}
const camCodes: Record<Camera, string> = {
  street: 'CAM-01',
  counter: 'CAM-02',
  garage: 'CAM-03',
}
function CameraFrame({
  camera,
  frame,
  offset,
  canTag,
  tagged,
  onTag,
}: {
  camera: Camera
  frame?: Frame
  offset: number
  canTag?: boolean
  tagged?: boolean
  onTag?: () => void
}) {
  return (
    <figure className="camera-figure">
      <figcaption>
        <b>{titles[camera]}</b>
        {frame && (
          <time>
            {clock(frame.raw)} <small>RAW</small>
          </time>
        )}
      </figcaption>
      {frame ? (
        <div
          className={'camera-screen' + (canTag ? ' is-taggable' : '') + (tagged ? ' is-tagged' : '')}
          onClick={canTag ? onTag : undefined}
        >
          <img
            src={cameraPhotos[camera]}
            alt={frame.caption}
            style={{ left: frame.index % 2 ? '-100%' : '0', top: frame.index > 1 ? '-100%' : '0' }}
          />
          <i key={frame.raw + '-' + frame.index} className="camera-switch-flash" aria-hidden="true" />
          <i className="camera-scanlines" aria-hidden="true" />
          <span className="camera-hud" aria-hidden="true">
            <b>● REC</b> {camCodes[camera]} · {clock(frame.raw)}
          </span>
          {canTag && onTag && (
            <button
              type="button"
              className={'frame-tag' + (tagged ? ' is-tagged' : '')}
              aria-pressed={tagged}
              onClick={(e) => {
                e.stopPropagation()
                onTag()
              }}
            >
              {tagged ? 'TAGGED' : 'Tag frame'}
            </button>
          )}
          <span className="camera-disclaimer">Reconstructed still</span>
        </div>
      ) : (
        <div className="camera-screen no-frame">No selected still at this event</div>
      )}
      <div className="camera-caption">
        {frame?.caption ?? 'Consult the analyst’s event record.'}
        {camera === 'garage' && frame && <strong>Corrected: {clock(frame.raw + offset)}</strong>}
      </div>
    </figure>
  )
}

export function CameraReview({
  mode,
  paused,
  offset,
  onOffset,
  onMarkedComplete,
  onContinue,
  continueLabel = 'Next: Question Migs',
}: {
  mode: 'street' | 'sync'
  paused: boolean
  offset: number
  onOffset: (offset: number) => void
  onMarkedComplete?: (done: boolean) => void
  onContinue?: () => void
  continueLabel?: string
}) {
  const events = mode === 'street' ? streetReview : garageReview
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [marked, setMarked] = useState<number[]>([])
  const current = events[index]
  const live = playing && !paused && index < events.length - 1
  const canMark = mode === 'street' && (current.minute === 8 || current.minute === 19)
  const isMarked = marked.includes(current.minute)
  const allMarked = mode === 'street' && marked.length >= 2
  const onMarkedRef = useRef(onMarkedComplete)
  useEffect(() => {
    onMarkedRef.current = onMarkedComplete
  }, [onMarkedComplete])
  useEffect(() => {
    onMarkedRef.current?.(allMarked)
  }, [allMarked])
  function toggleMark(minute: number) {
    sound('shutter', true, 0.55)
    setMarked((old) => (old.includes(minute) ? old.filter((m) => m !== minute) : [...old, minute]))
  }
  useEffect(() => {
    if (!live) return
    const timer = window.setTimeout(() => {
      if (!document.hidden) setIndex((i) => Math.min(i + 1, events.length - 1))
    }, 2400)
    return () => window.clearTimeout(timer)
  }, [index, live, events.length])
  useEffect(() => {
    const hide = () => {
      if (document.hidden) setPlaying(false)
    }
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [])
  function go(next: number) {
    const clamped = Math.max(0, Math.min(next, events.length - 1))
    if (clamped !== index) sound('shutter', true, 0.45)
    setPlaying(false)
    setIndex(clamped)
  }
  function nudgeOffset(next: number) {
    onOffset(next)
    sound(aligned(next) ? 'star' : 'click', true, 0.5)
  }
  const second: Camera = mode === 'street' ? 'counter' : 'garage'
  return (
    <section className="camera-review" aria-label="Camera review station">
      <div className="camera-top">
        <strong>18 Jan 2025 · Event review</strong>
        <span>Fictional CCTV reconstruction · selected keyframes</span>
      </div>
      <div className="camera-grid">
        {(['street', second] as const).map((camera) => (
          <CameraFrame
            key={camera}
            camera={camera}
            frame={current.frames.find((f) => f.camera === camera)}
            offset={offset}
            canTag={canMark && camera === 'street'}
            tagged={isMarked}
            onTag={() => toggleMark(current.minute)}
          />
        ))}
      </div>
      <div className="camera-controls">
        <button
          className="icon"
          aria-label="Previous camera event"
          disabled={index === 0}
          onClick={() => go(index - 1)}
        >
          <ChevronLeft />
        </button>
        <button
          className="icon"
          aria-label={live ? 'Pause keyframes' : 'Replay keyframes'}
          onClick={() => {
            if (live) {
              setPlaying(false)
              return
            }
            if (index === events.length - 1) setIndex(0)
            setPlaying(true)
          }}
        >
          {live ? <Pause /> : <Play />}
        </button>
        <button
          className="icon"
          aria-label="Next camera event"
          disabled={index === events.length - 1}
          onClick={() => go(index + 1)}
        >
          <ChevronRight />
        </button>
        <span className="camera-event-count">
          {index + 1} / {events.length}
        </span>
      </div>
      <div className="camera-timeline" role="group" aria-label="Camera events">
        {events.map((event, i) => (
          <button
            key={event.minute}
            className="camera-marker"
            aria-pressed={i === index}
            onClick={() => go(i)}
          >
            <span>{event.title}</span>
            <small>{clock(event.minute)}</small>
          </button>
        ))}
      </div>
      <blockquote className="camera-note" aria-live="polite">
        <b>Analyst’s event record</b>
        {current.note}
      </blockquote>
      {mode === 'street' && (
        <div
          className={'frame-markers' + (allMarked ? ' is-complete' : '')}
          role="group"
          aria-label="Mark key driver events"
        >
          <div>
            <strong>Marked driver frames ({marked.length} / 2)</strong>
            <small>
              Mark TVN 642 leaving at 12:08 AM and Migs’s return &amp; exit at 12:19 AM to confront
              Migs.
            </small>
          </div>
          <div className="frame-markers-actions">
            {canMark && (
              <button
                type="button"
                className={'mark-btn' + (isMarked ? ' marked' : '')}
                aria-pressed={isMarked}
                onClick={() => toggleMark(current.minute)}
              >
                <BookmarkCheck size={16} />
                {current.minute === 8
                  ? isMarked
                    ? 'Departure marked (12:08 AM)'
                    : 'Mark departure (12:08 AM)'
                  : isMarked
                    ? 'Return & exit marked (12:19 AM)'
                    : 'Mark return & exit (12:19 AM)'}
              </button>
            )}
            {allMarked && onContinue && (
              <button type="button" className="audit-next-cta" onClick={onContinue}>
                {continueLabel} <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      )}
      {mode === 'sync' && (
        <div className="clock-tool">
          <div>
            <strong>Garage clock correction</strong>
            <small>Street clock is the reference. Both matched events must agree.</small>
          </div>
          <div className="clock-adjust">
            <button
              className="icon"
              aria-label="Subtract one minute"
              disabled={offset <= -8}
              onClick={() => nudgeOffset(offset - 1)}
            >
              <Minus />
            </button>
            <output aria-label="Clock correction">
              {offset > 0 ? '+' : ''}
              {offset} min
            </output>
            <button
              className="icon"
              aria-label="Add one minute"
              disabled={offset >= 8}
              onClick={() => nudgeOffset(offset + 1)}
            >
              <Plus />
            </button>
          </div>
          <table className="clock-table">
            <thead>
              <tr>
                <th>Shared event</th>
                <th>Street</th>
                <th>Garage corrected</th>
              </tr>
            </thead>
            <tbody>
              {events
                .filter((e) => e.frames.length === 2)
                .map((e) => {
                  const corrected = e.frames[1].raw + offset
                  const match = corrected === e.frames[0].raw
                  return (
                    <tr key={e.minute} className={match ? 'is-row-match' : undefined}>
                      <th>{e.title}</th>
                      <td>{clock(e.frames[0].raw)}</td>
                      <td>
                        {clock(corrected)}
                        {match && <Check size={12} className="clock-row-ok" aria-hidden="true" />}
                      </td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
          <span className={'clock-match' + (aligned(offset) ? ' synced' : '')} role="status">
            {(() => {
              const pair = events.find((e) => e.frames.length === 2)
              const diff = pair ? pair.frames[1].raw + offset - pair.frames[0].raw : 0
              return aligned(offset) ? 'Both event clocks agree.' : clockSyncHint(diff)
            })()}
          </span>
        </div>
      )}
      <p className="fine">
        Illustrated keyframes are reconstructed for the game; the analyst’s records are the source
        of the timeline and identification. This is not uninterrupted footage.
      </p>
    </section>
  )
}
