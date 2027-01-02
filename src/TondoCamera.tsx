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

type CamId = 'apron' | 'berth'
type CamFrame = { camera: CamId; index: 0 | 1 | 2 | 3; raw: number; caption: string }
type CamMoment = { minute: number; title: string; frames: CamFrame[]; note: string }

const tondoCamPhotos: Record<CamId, string> = {
  apron: './art/piercam.webp',
  berth: './art/berthcam.webp',
}

export const apronMoments: readonly CamMoment[] = [
  {
    minute: 124, // 02:04 AM
    title: 'Crate delivery',
    frames: [
      {
        camera: 'apron',
        index: 1,
        raw: 124,
        caption: 'Bong Pascual drives the yellow forklift out of Customs Bay 7 hauling crate CH-414 toward Berth 4.',
      },
    ],
    note: 'Forklift foreman Bong Pascual hauls crate CH-414 to Berth 4 on Del Rosario Brokerage’s rush slip.',
  },
  {
    minute: 130, // 02:10 AM
    title: 'Foreman returns',
    frames: [
      {
        camera: 'apron',
        index: 2,
        raw: 130,
        caption: 'The yellow forklift is parked back beside the Bay 7 repair shed while Bong clears the apron empty-handed.',
      },
    ],
    note: 'Bong Pascual clears the container apron at 2:10 AM—three minutes before RFID badge P-01 unlocks Berth 4.',
  },
]

export const berthSyncMoments: readonly CamMoment[] = [
  {
    minute: 132, // 02:12 AM
    title: 'Tugboat searchlight',
    frames: [
      {
        camera: 'apron',
        index: 3,
        raw: 132,
        caption: 'Tugboat Harbor Star sweeps a bright white searchlight beam across the wet Pier 14 container apron.',
      },
      {
        camera: 'berth',
        index: 0,
        raw: 125,
        caption: 'The same Harbor Star searchlight sweeps across MV Lakambini’s hull beside Berth 4.',
      },
    ],
    note: 'First shared event between both harbor feeds. Compare the raw Berth 4 clock against the Pier 14 apron reference.',
  },
  {
    minute: 133, // 02:13 AM
    title: 'RFID P-01 entry',
    frames: [
      {
        camera: 'berth',
        index: 1,
        raw: 126,
        caption: 'Green RFID access indicator flashes at the Berth 4 rear catwalk as a hooded slicker steps toward container CH-414.',
      },
    ],
    note: 'Access reader logs executive override badge P-01 (Atty. Clarissa Del Rosario) unlocking Berth 4 at 2:13 AM corrected time.',
  },
  {
    minute: 136, // 02:16 AM
    title: 'Seal packet exit',
    frames: [
      {
        camera: 'berth',
        index: 2,
        raw: 129,
        caption: 'Motion lamp triggers on the outer brokerage stairwell as the dark rain slicker hurries away gripping red seal packet C-414.',
      },
    ],
    note: 'Atty. Clarissa Del Rosario flees up the brokerage stairs inside Dr. Soriano’s 2:12–2:18 AM trauma window.',
  },
  {
    minute: 138, // 02:18 AM
    title: 'Gantry crane transit',
    frames: [
      {
        camera: 'apron',
        index: 0,
        raw: 138,
        caption: 'Port control halts loading as the overhead gantry crane trolley retracts along the rain-washed pier lane.',
      },
      {
        camera: 'berth',
        index: 3,
        raw: 131,
        caption: 'The overhead gantry crane floodlight rolls past the Berth 4 control windows.',
      },
    ],
    note: 'Second shared event. Both Tugboat searchlight and Gantry crane transit must agree to prove the exact +7 minute correction.',
  },
]

export function tondoAligned(offset: number) {
  return berthSyncMoments
    .filter((m) => m.frames.length === 2)
    .every((m) => {
      const apron = m.frames.find((f) => f.camera === 'apron')!
      const berth = m.frames.find((f) => f.camera === 'berth')!
      return berth.raw + offset === apron.raw
    })
}

export function TondoCamera({
  mode,
  paused = false,
  offset,
  onOffset,
  onMarkedComplete,
  onContinue,
  continueLabel = 'Next: Question Bong',
}: {
  mode: 'apron' | 'berthSync'
  paused?: boolean
  offset: number
  onOffset: (n: number) => void
  onMarkedComplete?: (done: boolean) => void
  onContinue?: () => void
  continueLabel?: string
}) {
  const moments = mode === 'apron' ? apronMoments : berthSyncMoments
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [marked, setMarked] = useState<number[]>([])
  const current = moments[Math.min(index, moments.length - 1)]
  const cameras: CamId[] = mode === 'apron' ? ['apron'] : ['apron', 'berth']
  const isMarked = marked.includes(current.minute)
  const allMarked = mode === 'apron' && marked.length >= 2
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
    sound(tondoAligned(next) ? 'star' : 'click', true, 0.5)
  }

  return (
    <section className="camera-review" aria-label="Tondo Pier 14 camera review station">
      <div className="camera-top">
        <strong>1 Feb 2025 · Pier 14 CCTV review</strong>
        <span>Reconstructed harbor keyframes · Container apron &amp; Berth 4 catwalk</span>
      </div>
      <div className="camera-grid">
        {cameras.map((cam) => {
          const frame = current.frames.find((f) => f.camera === cam)
          const canTag = mode === 'apron' && cam === 'apron' && !!frame
          return (
            <figure className="camera-figure" key={cam}>
              <figcaption>
                <b>{cam === 'apron' ? 'Container apron' : 'Berth 4 catwalk'}</b>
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
                    src={tondoCamPhotos[cam]}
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
                    <b>● REC</b> {cam === 'apron' ? 'CAM-P1' : 'CAM-P4'} · {clock(frame.raw)}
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
                {cam === 'berth' && frame && <strong>Corrected: {clock(frame.raw + offset)}</strong>}
              </div>
            </figure>
          )
        })}
      </div>
      <div className="camera-controls">
        <button
          type="button"
          className="icon"
          aria-label="Previous Pier 14 event"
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
          aria-label="Next Pier 14 event"
          disabled={index === moments.length - 1}
          onClick={() => go(index + 1)}
        >
          <ChevronRight />
        </button>
        <span className="camera-event-count">
          {index + 1} / {moments.length}
        </span>
      </div>
      <div className="camera-timeline" role="group" aria-label="Pier 14 camera events">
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
      {mode === 'apron' && (
        <div
          className={'frame-markers' + (allMarked ? ' is-complete' : '')}
          role="group"
          aria-label="Mark key forklift events"
        >
          <div>
            <strong>Marked forklift frames ({marked.length} / 2)</strong>
            <small>Mark Bong’s 2:04 AM crate drop and 2:10 AM return before interviewing him.</small>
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
      {mode === 'berthSync' && (
        <div className="clock-tool">
          <div>
            <strong>Berth 4 clock correction</strong>
            <small>Container apron clock is the reference. Align both shared harbor events.</small>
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
                <th>Apron</th>
                <th>Berth 4 corrected</th>
              </tr>
            </thead>
            <tbody>
              {berthSyncMoments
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
          <span className={'clock-match' + (tondoAligned(offset) ? ' synced' : '')} role="status">
            {(() => {
              const pair = berthSyncMoments.find((e) => e.frames.length === 2)
              const diff = pair ? pair.frames[1].raw + offset - pair.frames[0].raw : 0
              return tondoAligned(offset)
                ? 'Both Pier 14 harbor clocks agree.'
                : clockSyncHint(diff, 'Both Pier 14 harbor clocks agree.')
            })()}
          </span>
        </div>
      )}
    </section>
  )
}
