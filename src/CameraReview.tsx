import { useEffect, useState } from 'react'
import { BookmarkCheck, ChevronLeft, ChevronRight, Play, Pause, Minus, Plus } from 'lucide-react'
import {
  aligned,
  cameraPhotos,
  clock,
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
function CameraFrame({ camera, frame, offset }: { camera: Camera; frame?: Frame; offset: number }) {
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
        <div className="camera-screen">
          <img
            src={cameraPhotos[camera]}
            alt={frame.caption}
            style={{ left: frame.index % 2 ? '-100%' : '0', top: frame.index > 1 ? '-100%' : '0' }}
          />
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
}: {
  mode: 'street' | 'sync'
  paused: boolean
  offset: number
  onOffset: (offset: number) => void
}) {
  const events = mode === 'street' ? streetReview : garageReview
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [marked, setMarked] = useState<number[]>([])
  const current = events[index]
  const live = playing && !paused && index < events.length - 1
  const canMark = mode === 'street' && (current.minute === 8 || current.minute === 19)
  const isMarked = marked.includes(current.minute)
  function toggleMark(minute: number) {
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
    setPlaying(false)
    setIndex(Math.max(0, Math.min(next, events.length - 1)))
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
        <div className="frame-markers" role="group" aria-label="Mark key driver events">
          <div>
            <strong>Marked driver frames ({marked.length} / 2)</strong>
            <small>
              Mark TVN 642 leaving at 12:08 AM and Migs’s return &amp; exit at 12:19 AM to confront
              Migs below.
            </small>
          </div>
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
              onClick={() => onOffset(offset - 1)}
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
              onClick={() => onOffset(offset + 1)}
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
                .map((e) => (
                  <tr key={e.minute}>
                    <th>{e.title}</th>
                    <td>{clock(e.frames[0].raw)}</td>
                    <td>{clock(e.frames[1].raw + offset)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
          <span className="clock-match" role="status">
            {aligned(offset)
              ? 'Both event clocks agree.'
              : 'The two event clocks do not yet agree.'}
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
