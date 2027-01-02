import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Eye, Pin, PinOff } from 'lucide-react'
import { evidenceJournal, suspects } from './case/cast'
import { openLead, reopenForReview, togglePin, type FileState } from './case/investigation'
import { QuiapoTimeline } from './CaseTimeline'
import { sound } from './audio'

export type EvidenceFilter = 'all' | 'pinned' | 'record' | 'observation' | 'inference'
export type SuspectTag = 'prime' | 'watch' | 'cleared'

const TAG_STORAGE = 'manila-suspect-tags'

export function loadSuspectTags(): Record<string, SuspectTag> {
  try {
    const raw = JSON.parse(window.localStorage.getItem(TAG_STORAGE) || '{}')
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
    const out: Record<string, SuspectTag> = {}
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (v === 'prime' || v === 'watch' || v === 'cleared') out[k] = v
    }
    return out
  } catch {
    return {}
  }
}

export function saveSuspectTags(tags: Record<string, SuspectTag>) {
  try {
    window.localStorage.setItem(TAG_STORAGE, JSON.stringify(tags))
  } catch {
    /* Ignore storage restrictions. */
  }
}

export const suspectTagMeta: readonly [SuspectTag, string][] = [
  ['prime', 'Prime suspect'],
  ['watch', 'Watching'],
  ['cleared', 'Cleared'],
]

export function SuspectStamp({
  tag,
  compact = false,
}: {
  tag: SuspectTag
  compact?: boolean
}) {
  const Icon = tag === 'prime' ? AlertTriangle : tag === 'watch' ? Eye : CheckCircle2
  const text = compact
    ? tag === 'prime'
      ? 'PRIME'
      : tag === 'watch'
        ? 'WATCH'
        : 'CLEARED'
    : (suspectTagMeta.find(([k]) => k === tag)?.[1] ?? tag)
  return (
    <span className={'suspect-stamp stamp-' + tag}>
      <Icon size={11} aria-hidden="true" />
      <span>{text}</span>
    </span>
  )
}

export function EvidenceJournalView({
  file,
  write,
}: {
  file: FileState
  write: (f: FileState) => void
}) {
  const [filter, setFilter] = useState<EvidenceFilter>('all')
  const entries = evidenceJournal.filter((entry) => entry.unlocked(file))
  const pinned = file.pinned ?? []
  const pinnedEntries = entries.filter((entry) => pinned.includes(entry.id))
  const shown =
    filter === 'all'
      ? entries
      : filter === 'pinned'
        ? pinnedEntries
        : entries.filter((e) => e.kind === filter)

  return (
    <section className="journal-view" aria-label="Evidence journal">
      <QuiapoTimeline
        file={file}
        onOpenLead={() => write(openLead(file))}
        onOpenAction={(action) => write(reopenForReview(file, action))}
      />
      {pinnedEntries.length > 0 && (
        <div className="pinboard" aria-label="Pinned findings">
          <div className="label">Pinned claims ({pinnedEntries.length})</div>
          <ul>
            {pinnedEntries.map((entry) => (
              <li key={entry.id}>
                <strong>{entry.speaker}</strong> — {entry.text}
              </li>
            ))}
          </ul>
        </div>
      )}
      {entries.length === 0 ? (
        <p className="fine">
          No exhibits logged yet. Search the terminal and examine the dispatch log to record your
          first findings.
        </p>
      ) : (
        <>
          <div className="filter-bar" role="group" aria-label="Filter evidence">
            {(
              [
                ['all', `All (${entries.length})`],
                ['pinned', `Pinned (${pinnedEntries.length})`],
                ['record', `Records (${entries.filter((e) => e.kind === 'record').length})`],
                [
                  'observation',
                  `Observations (${entries.filter((e) => e.kind === 'observation').length})`,
                ],
                [
                  'inference',
                  `Inferences (${entries.filter((e) => e.kind === 'inference').length})`,
                ],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={'filter-chip' + (filter === id ? ' active' : '')}
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
              >
                {label}
              </button>
            ))}
          </div>
          {shown.length === 0 ? (
            <p className="fine">No logged entries match this filter yet.</p>
          ) : (
            <div className="journal-list">
              {shown.map((entry) => {
                const isPinned = pinned.includes(entry.id)
                return (
                  <article key={entry.id} className={'journal-card' + (isPinned ? ' pinned' : '')}>
                    <header className="row">
                      <div className="journal-tags">
                        <span className={'kind-badge kind-' + entry.kind}>{entry.kind}</span>
                        <small className="label">Chapter {entry.chapter}</small>
                      </div>
                      <button
                        type="button"
                        className="pin-btn"
                        aria-pressed={isPinned}
                        aria-label={(isPinned ? 'Unpin ' : 'Pin ') + entry.speaker}
                        onClick={() => {
                          sound('paper', true, 0.5)
                          write(togglePin(file, entry.id))
                        }}
                      >
                        {isPinned ? <PinOff size={15} /> : <Pin size={15} />}
                        {isPinned ? 'Pinned' : 'Pin'}
                      </button>
                    </header>
                    <h3>{entry.speaker}</h3>
                    <p>{entry.text}</p>
                  </article>
                )
              })}
            </div>
          )}
        </>
      )}
    </section>
  )
}

export function SuspectsBoardView({ file }: { file: FileState }) {
  const [tags, setTags] = useState<Record<string, SuspectTag>>(loadSuspectTags)
  const toggleTag = (id: string, next: SuspectTag) => {
    sound('paper', true, 0.55)
    setTags((cur) => {
      const updated = { ...cur }
      if (updated[id] === next) delete updated[id]
      else updated[id] = next
      saveSuspectTags(updated)
      return updated
    })
  }
  return (
    <section className="suspects-grid" aria-label="Suspects comparison board">
      {suspects.map((s) => {
        const tag = tags['q1-' + s.id]
        return (
          <article key={s.id} className={'suspect-card' + (tag ? ' tag-' + tag : '')}>
            <div className="suspect-head">
              <img src={s.photo} alt={s.name + ', ' + s.role} loading="lazy" />
              <div>
                <h3>{s.name}</h3>
                <span className="label">{s.role}</span>
              </div>
              {tag && <SuspectStamp tag={tag} />}
            </div>
            <p className="suspect-reason">{s.motiveOrReason}</p>
            <dl className="suspect-facts">
              <div>
                <dt>Statement</dt>
                <dd>{s.statement(file)}</dd>
              </div>
              <div>
                <dt>Linked evidence</dt>
                <dd>{s.evidenceLink(file)}</dd>
              </div>
              <div>
                <dt>Timeline check</dt>
                <dd>{s.timelineGap(file)}</dd>
              </div>
            </dl>
            <div className="suspect-tag-bar" role="group" aria-label={'Mark status for ' + s.name}>
              {suspectTagMeta.map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  className={'stag-btn' + (tag === k ? ' active stag-' + k : '')}
                  aria-pressed={tag === k}
                  onClick={() => toggleTag('q1-' + s.id, k)}
                >
                  {label}
                </button>
              ))}
            </div>
          </article>
        )
      })}
    </section>
  )
}
