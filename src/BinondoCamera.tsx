import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Pause,
  Play,
  Plus,
} from 'lucide-react'
import { sound } from './audio'
import { clock, clockSyncHint } from './case/camera'

type CamId = 'alley' | 'back'
type CamFrame = { camera: CamId; index: 0 | 1 | 2 | 3; raw: number; caption: string }
type CamMoment = { minute: number; title: string; frames: CamFrame[]; note: string }

const binondoCamPhotos: Record<CamId, string> = {
  alley: './art/alleycam.webp',
  back: './art/backcam.webp',
}

export const deliveryMoments: readonly CamMoment[] = [
  {
    minute: 62, // 01:02 AM
    title: 'Delivery arrival',
    frames: [
      {
        camera: 'alley',
        index: 0,
        raw: 62,
        caption: 'Jun Bautista in a khaki vest unloads brake boxes at Dock 3.',
      },
    ],
    note: 'Courier Jun Bautista unloads stockroom parts while Ernie signs the receiving copy.',
  },
  {
    minute: 68, // 01:08 AM
    title: 'Courier exits',
    frames: [
      {
        camera: 'alley',
        index: 1,
        raw: 68,
        caption: 'The delivery van departs the loading alley; Ernie stands by the open back door.',
      },
    ],
    note: 'Jun Bautista clears the estero loading alley at 1:08 AM—seven minutes before the 1:15 AM entry.',
  },
]

export const syncMoments: readonly CamMoment[] = [
  {
    minute: 72, // 01:12 AM
    title: 'Trash cart',
    frames: [
      {
        camera: 'alley',
        index: 2,
        raw: 72,
        caption: 'A street sweeper pushes a wooden trash cart across the alley mouth.',
      },
      {
        camera: 'back',
        index: 0,
        raw: 78,
        caption: 'The same wooden trash cart passes the open rear service archway.',
      },
    ],
    note: 'First shared event between both cameras. Compare the raw back-door clock against the alley reference.',
  },
  {
    minute: 75, // 01:15 AM
    title: 'Key #3 entry',
    frames: [
      {
        camera: 'back',
        index: 1,
        raw: 81,
        caption: 'A man in a dark charcoal zip jacket and eyeglasses unlocks the rear steel door.',
      },
    ],
    note: 'Analyst identifies Marco Chua using spare key #3 to enter the stockroom corridor at 1:15 AM corrected time.',
  },
  {
    minute: 81, // 01:21 AM
    title: 'Ledger removed',
    frames: [
      {
        camera: 'back',
        index: 2,
        raw: 87,
        caption: 'The man in the dark zip jacket walks briskly away carrying a thick ledger.',
      },
    ],
    note: 'Marco Chua exits with Ernie’s audited J-184 ledger inside Dr. Soriano’s 1:10–1:25 AM trauma window.',
  },
  {
    minute: 84, // 01:24 AM
    title: 'Tricycle pass',
    frames: [
      {
        camera: 'alley',
        index: 3,
        raw: 84,
        caption: 'A motorized tricycle crosses the wet loading alley entrance.',
      },
      {
        camera: 'back',
        index: 3,
        raw: 90,
        caption: 'The same motorized tricycle crosses the rear corridor archway.',
      },
    ],
    note: 'Second shared event. Both Trash cart and Tricycle pass must align to establish the exact offset.',
  },
]

export function binondoAligned(offset: number) {
  return syncMoments
    .filter((m) => m.frames.length === 2)
    .every((m) => {
      const alley = m.frames.find((f) => f.camera === 'alley')!
      const back = m.frames.find((f) => f.camera === 'back')!
      return back.raw + offset === alley.raw
    })
}

export function BinondoCamera({
  mode,
  paused = false,
  offset,
  onOffset,
  onMarkedComplete,
  onContinue,
  continueLabel = 'Next: Question Jun',
}: {
  mode: 'delivery' | 'alleySync'
  paused?: boolean
  offset: number
  onOffset: (n: number) => void
  onMarkedComplete?: (done: boolean) => void
  onContinue?: () => void
  continueLabel?: string
}) {
  const moments = mode === 'delivery' ? deliveryMoments : syncMoments
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [marked, setMarked] = useState<number[]>([])
  const current = moments[Math.min(index, moments.length - 1)]
  const cameras: CamId[] = mode === 'delivery' ? ['alley'] : ['alley', 'back']
  const isMarked = marked.includes(current.minute)
  const allMarked = mode === 'delivery' && marked.length >= 2
  const onMarkedRef = useRef(onMarkedComplete)
  useEffect(() => {
    onMarkedRef.current = onMarkedComplete
  }, [onMarkedComplete])
  useEffect(() => {
    onMarkedRef.current?.(allMarked)
  }, [allMarked])
  const live = playing && !paused && index < moments.length - 1
  useEffect(() => {
    if (!live) return
    const timer = window.setTimeout(() => {
      if (!document.hidden) setIndex((i) => Math.min(i + 1, moments.length - 1))
    }, 2400)
    return () => window.clearTimeout(timer)
  }, [index, live, moments.length])
  useEffect(() => {
    const hide = () => {
      if (document.hidden) setPlaying(false)
    }
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [])
  const toggleMark = () => {
    sound('shutter', true, 0.55)
    setMarked((old) =>
      old.includes(current.minute)
        ? old.filter((x) => x !== current.minute)
        : [...old, current.minute],
    )
  }
  const go = (next: number) => {
    const clamped = Math.max(0, Math.min(next, moments.length - 1))
    if (clamped !== index) sound('shutter', true, 0.45)
    setPlaying(false)
    setIndex(clamped)
  }
  const nudgeOffset = (next: number) => {
    onOffset(next)
    sound(binondoAligned(next) ? 'star' : 'click', true, 0.5)
  }

  return (
    <section className="camera-review" aria-label="Binondo camera review station">
      <div className="camera-top">
        <strong>22 Jan 2025 · Binondo CCTV review</strong>
        <span>Reconstructed security keyframes · Estero &amp; Counting corridor</span>
      </div>
      <div className="camera-grid">
        {cameras.map((cam) => {
          const frame = current.frames.find((f) => f.camera === cam)
          const canTag = mode === 'delivery' && cam === 'alley' && !!frame
          return (
            <figure className="camera-figure" key={cam}>
              <figcaption>
                <b>{cam === 'alley' ? 'Estero loading alley' : 'Back corridor'}</b>
                {frame && (
                  <time>
                    {clock(frame.raw)} <small>RAW</small>
                  </time>
                )}
              </figcaption>
              {frame ? (
                <div
                  className={
                    'camera-screen' +
                    (canTag ? ' is-taggable' : '') +
                    (canTag && isMarked ? ' is-tagged' : '')
                  }
                  onClick={canTag ? toggleMark : undefined}
                >
                  <img
                    src={binondoCamPhotos[cam]}
                    alt={frame.caption}
                    style={{
                      left: frame.index % 2 ? '-100%' : '0',
                      top: frame.index > 1 ? '-100%' : '0',
                    }}
                  />
                  <i
                    key={frame.raw + '-' + frame.index}
                    className="camera-switch-flash"
                    aria-hidden="true"
                  />
                  <i className="camera-scanlines" aria-hidden="true" />
                  <span className="camera-hud" aria-hidden="true">
                    <b>● REC</b> {cam === 'alley' ? 'CAM-B1' : 'CAM-B2'} · {clock(frame.raw)}
                  </span>
                  {canTag && (
                    <button
                      type="button"
                      className={'frame-tag' + (isMarked ? ' is-tagged' : '')}
                      aria-pressed={isMarked}
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleMark()
                      }}
                    >
                      {isMarked ? 'TAGGED' : 'Tag frame'}
                    </button>
                  )}
                  <span className="camera-disclaimer">Reconstructed still</span>
                </div>
              ) : (
                <div className="camera-screen no-frame">No selected still at this event</div>
              )}
              <div className="camera-caption">
                {frame?.caption ?? 'Consult the analyst’s event record.'}
                {cam === 'back' && frame && <strong>Corrected: {clock(frame.raw + offset)}</strong>}
              </div>
            </figure>
          )
        })}
      </div>
      <div className="camera-controls">
        <button
          type="button"
          className="icon"
          aria-label="Previous Binondo event"
          disabled={index === 0}
          onClick={() => go(index - 1)}
        >
          <ChevronLeft />
        </button>
        <button
          type="button"
          className="icon"
          aria-label={live ? 'Pause keyframes' : 'Replay keyframes'}
          onClick={() => {
            if (live) {
              setPlaying(false)
              return
            }
            if (index === moments.length - 1) setIndex(0)
            setPlaying(true)
          }}
        >
          {live ? <Pause /> : <Play />}
        </button>
        <button
          type="button"
          className="icon"
          aria-label="Next Binondo event"
          disabled={index === moments.length - 1}
          onClick={() => go(index + 1)}
        >
          <ChevronRight />
        </button>
        <span className="camera-event-count">
          {index + 1} / {moments.length}
        </span>
      </div>
      <div className="camera-timeline" role="group" aria-label="Binondo camera events">
        {moments.map((m, i) => (
          <button
            type="button"
            key={m.minute}
            className="camera-marker"
            aria-pressed={i === index}
            onClick={() => go(i)}
          >
            <span>{m.title}</span>
            <small>{clock(m.minute)}</small>
          </button>
        ))}
      </div>
      <blockquote className="camera-note" aria-live="polite">
        <b>Analyst’s event record</b>
        {current.note}
      </blockquote>
      {mode === 'delivery' && (
        <div
          className={'frame-markers' + (allMarked ? ' is-complete' : '')}
          role="group"
          aria-label="Mark key courier events"
        >
          <div>
            <strong>Marked courier frames ({marked.length} / 2)</strong>
            <small>Mark Jun’s 1:02 AM drop-off and 1:08 AM departure before interviewing him.</small>
          </div>
          <div className="frame-markers-actions">
            <button
              type="button"
              className={'mark-btn' + (isMarked ? ' marked' : '')}
              aria-pressed={isMarked}
              onClick={toggleMark}
            >
              <BookmarkCheck size={16} />
              {isMarked ? 'Marked' : 'Mark ' + current.title.toLowerCase()}
            </button>
            {allMarked && onContinue && (
              <button type="button" className="audit-next-cta" onClick={onContinue}>
                {continueLabel} <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      )}
      {mode === 'alleySync' && (
        <div className="clock-tool">
          <div>
            <strong>Back-corridor clock correction</strong>
            <small>Estero alley clock is the reference. Align both shared events.</small>
          </div>
          <div className="clock-adjust">
            <button
              type="button"
              className="icon"
              aria-label="Subtract one minute"
              disabled={offset <= -10}
              onClick={() => nudgeOffset(offset - 1)}
            >
              <Minus />
            </button>
            <output aria-label="Clock correction">
              {offset > 0 ? '+' : ''}
              {offset} min
            </output>
            <button
              type="button"
              className="icon"
              aria-label="Add one minute"
              disabled={offset >= 10}
              onClick={() => nudgeOffset(offset + 1)}
            >
              <Plus />
            </button>
          </div>
          <table className="clock-table">
            <thead>
              <tr>
                <th>Shared event</th>
                <th>Alley</th>
                <th>Back corridor corrected</th>
              </tr>
            </thead>
            <tbody>
              {syncMoments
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
          <span className={'clock-match' + (binondoAligned(offset) ? ' synced' : '')} role="status">
            {(() => {
              const pair = syncMoments.find((e) => e.frames.length === 2)
              const diff = pair ? pair.frames[1].raw + offset - pair.frames[0].raw : 0
              return binondoAligned(offset)
                ? 'Both Binondo event clocks agree.'
                : clockSyncHint(diff, 'Both Binondo event clocks agree.')
            })()}
          </span>
        </div>
      )}
    </section>
  )
}
