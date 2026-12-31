import { Pin, PinOff } from 'lucide-react'
import { evidenceJournal, suspects } from './case/cast'
import { openLead, reopenForReview, togglePin, type FileState } from './case/investigation'
import { QuiapoTimeline } from './CaseTimeline'

export function EvidenceJournalView({
  file,
  write,
}: {
  file: FileState
  write: (f: FileState) => void
}) {
  const entries = evidenceJournal.filter((entry) => entry.unlocked(file))
  const pinned = file.pinned ?? []
  const pinnedEntries = entries.filter((entry) => pinned.includes(entry.id))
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
        <div className="journal-list">
          {entries.map((entry) => {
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
                    onClick={() => write(togglePin(file, entry.id))}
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
    </section>
  )
}

export function SuspectsBoardView({ file }: { file: FileState }) {
  return (
    <section className="suspects-grid" aria-label="Suspects comparison board">
      {suspects.map((s) => (
        <article key={s.id} className="suspect-card">
          <div className="suspect-head">
            <img src={s.photo} alt={s.name + ', ' + s.role} loading="lazy" />
            <div>
              <h3>{s.name}</h3>
              <span className="label">{s.role}</span>
            </div>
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
        </article>
      ))}
    </section>
  )
}
