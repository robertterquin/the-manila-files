import { useState } from 'react'
import { Link2, Lock, Network } from 'lucide-react'
import { sound } from './audio'
import type { BinondoState } from './case/binondo'
import type { IntramurosState } from './case/intramuros'
import type { FileState } from './case/investigation'
import type { TondoState } from './case/tondo'
import { resolveSyndicateWeb, type SyndicateNodeId } from './case/syndicate'

export function SyndicateBoard({
  file,
  case2,
  case3,
  case4 = null,
}: {
  file: FileState | null
  case2: BinondoState | null
  case3: IntramurosState | null
  case4?: TondoState | null
}) {
  const web = resolveSyndicateWeb(file, case2, case3, case4)
  const firstOpen = web.nodes.find((n) => n.unlocked)?.id ?? web.nodes[0].id
  const [selectedId, setSelectedId] = useState<SyndicateNodeId>(firstOpen)
  const selected = web.nodes.find((n) => n.id === selectedId) ?? web.nodes[0]
  const byId = Object.fromEntries(web.nodes.map((n) => [n.id, n]))
  const connectedLinks = web.links.filter((l) => l.from === selected.id || l.to === selected.id)

  return (
    <section className="syndicate-view" aria-label="Season 01 Syndicate Red-String Board">
      <header className="syndicate-head">
        <div>
          <div className="label">Season 01 · Cross-Case Evidence Web</div>
          <h4>
            <Network size={16} /> Manila Syndicate Board
          </h4>
        </div>
        <span className="syndicate-pill">
          {web.unlockedCount} / {web.totalCount} leads pinned
        </span>
      </header>

      <div className="corkboard-canvas" role="group" aria-label="Syndicate red-string map">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="red-strings" aria-hidden="true">
          {web.links.map((link) => {
            const a = byId[link.from]
            const b = byId[link.to]
            const touchesSelected = link.from === selected.id || link.to === selected.id
            return (
              <line
                key={link.id}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                className={
                  'red-string' +
                  (link.active ? ' is-active' : '') +
                  (touchesSelected ? ' is-focused' : '')
                }
              />
            )
          })}
        </svg>

        {web.nodes.map((node) => {
          const isSelected = node.id === selected.id
          return (
            <button
              key={node.id}
              type="button"
              className={
                'cork-node' +
                (node.unlocked ? ' is-unlocked' : ' is-locked') +
                (isSelected ? ' is-selected' : '')
              }
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              aria-pressed={isSelected}
              aria-label={node.unlocked ? node.title : `${node.lockedTitle} (locked)`}
              onClick={() => {
                sound('paper', true, 0.45)
                setSelectedId(node.id)
              }}
            >
              <span className="cork-tack" aria-hidden="true" />
              <div className="cork-thumb">
                {node.unlocked ? (
                  <img src={node.photo} alt="" loading="lazy" />
                ) : (
                  <span className="cork-classified">
                    <Lock size={14} />
                  </span>
                )}
              </div>
              <strong>{node.unlocked ? node.title : node.lockedTitle}</strong>
              <small>{node.unlocked ? node.evidenceCode : node.caseTag}</small>
            </button>
          )
        })}
      </div>

      <article className="syndicate-detail" aria-live="polite">
        <header className="syndicate-detail-head">
          <span className="label">{selected.caseTag}</span>
          <span className="syndicate-code">
            {selected.unlocked ? selected.evidenceCode : 'CLASSIFIED'}
          </span>
        </header>
        <h5>{selected.unlocked ? selected.title : selected.lockedTitle}</h5>
        <p>{selected.unlocked ? selected.detail : selected.lockedDetail}</p>
        {connectedLinks.length > 0 && (
          <ul className="syndicate-links" aria-label="Connected leads">
            {connectedLinks.map((link) => (
              <li key={link.id} className={link.active ? 'is-active' : undefined}>
                <Link2 size={13} />
                <span>
                  {link.active
                    ? `Confirmed link · ${link.label}`
                    : `Pending link · ${link.label}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </article>
    </section>
  )
}
