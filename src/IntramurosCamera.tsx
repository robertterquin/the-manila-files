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

type CamId = 'courtyard' | 'vault'
type CamFrame = { camera: CamId; index: 0 | 1 | 2 | 3; raw: number; caption: string }
type CamMoment = { minute: number; title: string; frames: CamFrame[]; note: string }

const intramurosCamPhotos: Record<CamId, string> = {
  courtyard: './art/courtyardcam.webp',
  vault: './art/vaultcam.webp',
}

export const courtyardMoments: readonly CamMoment[] = [
  {
    minute: 82, // 01:22 AM
    title: 'Delivery arrival',
    frames: [
      {
        camera: 'courtyard',
        index: 0,
        raw: 82,
        caption: 'Tomas Reyes in a faded denim jacket wheels blank permit cartons past the stone archway.',
      },
    ],
    note: 'Printshop operator Tomas Reyes delivers blank booklets while Mang Arturo signs at the courtyard gate.',
  },
  {
    minute: 89, // 01:29 AM
    title: 'Printer departs',
    frames: [
      {
        camera: 'courtyard',
        index: 1,
        raw: 89,
        caption: 'Tomas Reyes rides his scooter out of the courtyard gate; Arturo stays near the basement stairwell.',
      },
    ],
    note: 'Tomas Reyes exits the Intramuros courtyard at 1:29 AM—nine minutes before keycard V-02 unlocks the vault.',
  },
]

export const vaultSyncMoments: readonly CamMoment[] = [
  {
    minute: 94, // 01:34 AM
    title: 'Rain patrol',
    frames: [
      {
        camera: 'courtyard',
        index: 2,
        raw: 94,
        caption: 'Night guard Noel Dalisay crosses the wet cobblestones with a flashlight during rain patrol.',
      },
      {
        camera: 'vault',
        index: 0,
        raw: 89,
        caption: 'The same security guard passes the basement stairwell archway in the rain.',
      },
    ],
    note: 'First shared event between both cameras. Compare the raw basement vault clock against the courtyard reference.',
  },
  {
    minute: 98, // 01:38 AM
    title: 'Keycard V-02 entry',
    frames: [
      {
        camera: 'vault',
        index: 1,
        raw: 93,
        caption: 'A man in a dark rain jacket and glasses taps override keycard V-02 on the vault door reader.',
      },
    ],
    note: 'Analyst identifies Atty. Rafael Navarro unlocking the basement vault with override keycard V-02 at 1:38 AM corrected time.',
  },
  {
    minute: 106, // 01:46 AM
    title: 'Folder removed',
    frames: [
      {
        camera: 'vault',
        index: 2,
        raw: 101,
        caption: 'The man in the dark rain jacket exits the vault corridor gripping the thick Ombudsman audit folder.',
      },
    ],
    note: 'Atty. Rafael Navarro leaves with Mang Arturo’s Ombudsman folder inside Dr. Soriano’s 1:35–1:50 AM trauma window.',
  },
  {
    minute: 110, // 01:50 AM
    title: 'Stray dog',
    frames: [
      {
        camera: 'courtyard',
        index: 3,
        raw: 110,
        caption: 'A wet stray dog trots across the stone courtyard archway.',
      },
      {
        camera: 'vault',
        index: 3,
        raw: 105,
        caption: 'The same stray dog crosses the basement stairwell landing.',
      },
    ],
    note: 'Second shared event. Both Rain patrol and Stray dog must agree to prove the exact +5 minute correction.',
  },
]

export function intramurosAligned(offset: number) {
  return vaultSyncMoments
    .filter((m) => m.frames.length === 2)
    .every((m) => {
      const courtyard = m.frames.find((f) => f.camera === 'courtyard')!
      const vault = m.frames.find((f) => f.camera === 'vault')!
      return vault.raw + offset === courtyard.raw
    })
}

export function IntramurosCamera({
  mode,
  paused = false,
  offset,
  onOffset,
  onMarkedComplete,
  onContinue,
  continueLabel = 'Next: Question Tomas',
}: {
  mode: 'courtyard' | 'vaultSync'
  paused?: boolean
  offset: number
  onOffset: (n: number) => void
  onMarkedComplete?: (done: boolean) => void
  onContinue?: () => void
  continueLabel?: string
}) {
  const moments = mode === 'courtyard' ? courtyardMoments : vaultSyncMoments
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [marked, setMarked] = useState<number[]>([])
  const current = moments[Math.min(index, moments.length - 1)]
  const cameras: CamId[] = mode === 'courtyard' ? ['courtyard'] : ['courtyard', 'vault']
  const isMarked = marked.includes(current.minute)
  const allMarked = mode === 'courtyard' && marked.length >= 2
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
    sound(intramurosAligned(next) ? 'star' : 'click', true, 0.5)
  }

  return (
    <section className="camera-review" aria-label="Intramuros camera review station">
      <div className="camera-top">
        <strong>26 Jan 2025 · Intramuros CCTV review</strong>
        <span>Reconstructed security keyframes · Stone courtyard &amp; Basement vault</span>
      </div>
      <div className="camera-grid">
        {cameras.map((cam) => {
          const frame = current.frames.find((f) => f.camera === cam)
          const canTag = mode === 'courtyard' && cam === 'courtyard' && !!frame
          return (
            <figure className="camera-figure" key={cam}>
              <figcaption>
                <b>{cam === 'courtyard' ? 'Stone courtyard' : 'Basement vault'}</b>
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
                    src={intramurosCamPhotos[cam]}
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
                    <b>● REC</b> {cam === 'courtyard' ? 'CAM-I1' : 'CAM-I2'} · {clock(frame.raw)}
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
                {cam === 'vault' && frame && <strong>Corrected: {clock(frame.raw + offset)}</strong>}
              </div>
            </figure>
          )
        })}
      </div>
      <div className="camera-controls">
        <button
          type="button"
          className="icon"
          aria-label="Previous Intramuros event"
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
          aria-label="Next Intramuros event"
          disabled={index === moments.length - 1}
          onClick={() => go(index + 1)}
        >
          <ChevronRight />
        </button>
        <span className="camera-event-count">
          {index + 1} / {moments.length}
        </span>
      </div>
      <div className="camera-timeline" role="group" aria-label="Intramuros camera events">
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
      {mode === 'courtyard' && (
        <div
          className={'frame-markers' + (allMarked ? ' is-complete' : '')}
          role="group"
          aria-label="Mark key delivery events"
        >
          <div>
            <strong>Marked delivery frames ({marked.length} / 2)</strong>
            <small>Mark Tomas’s 1:22 AM arrival and 1:29 AM scooter exit before interviewing him.</small>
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
      {mode === 'vaultSync' && (
        <div className="clock-tool">
          <div>
            <strong>Basement vault clock correction</strong>
            <small>Stone courtyard clock is the reference. Align both shared events.</small>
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
                <th>Courtyard</th>
                <th>Vault corrected</th>
              </tr>
            </thead>
            <tbody>
              {vaultSyncMoments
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
          <span className={'clock-match' + (intramurosAligned(offset) ? ' synced' : '')} role="status">
            {(() => {
              const pair = vaultSyncMoments.find((e) => e.frames.length === 2)
              const diff = pair ? pair.frames[1].raw + offset - pair.frames[0].raw : 0
              return intramurosAligned(offset)
                ? 'Both Intramuros event clocks agree.'
                : clockSyncHint(diff, 'Both Intramuros event clocks agree.')
            })()}
          </span>
        </div>
      )}
    </section>
  )
}
