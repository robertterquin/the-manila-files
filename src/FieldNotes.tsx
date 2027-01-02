import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { BookOpen, Check, NotebookPen, Plus, Trash2 } from 'lucide-react'
import { isSolved, rudyDone, type FileState } from './case/investigation'
import { binondoSolved, type BinondoState } from './case/binondo'
import { intramurosSolved, type IntramurosState } from './case/intramuros'
import { tondoSolved, type TondoState } from './case/tondo'
import { evidenceJournal, suspects } from './case/cast'
import { binondoJournal, binondoSuspects } from './case/binondoCast'
import { intramurosJournal, intramurosSuspects } from './case/intramurosCast'
import { tondoJournal, tondoSuspects } from './case/tondoCast'
import type { CaseId } from './case/season'
import { loadSuspectTags, SuspectStamp, type SuspectTag } from './CaseBoardViews'
import { sound } from './audio'

type PocketClue = {
  id: string
  speaker: string
  kind: 'observation' | 'inference' | 'record'
  text: string
}

type PocketSuspect = {
  id: string
  name: string
  role: string
  photo: string
  statement: string
  evidenceLink: string
  tag?: SuspectTag
}

const quickClues: Record<CaseId, readonly string[]> = {
  quiapo: [
    'TVN 642 left at 12:08 AM',
    'Slip 013764 (₱80 · Pares)',
    'Migs returned jeep at 12:19 AM',
    'J-184 double-billed (₱1,200 → ₱2,400)',
    'Garage clock −4 min offset',
  ],
  binondo: [
    'Duplicate J-184 across Q-09 & B-14',
    'Stub B-409 · Dock 3 · M.C.',
    'Jun left alley at 1:08 AM',
    'Spare key #3 in counting room',
    'Corridor clock −6 min offset',
  ],
  intramuros: [
    'Franchise F-412 · Unauthorized die #09',
    'Strip P-908 · Approval R.N. · V-02',
    'Tomas left courtyard at 1:29 AM',
    'Dual registry skim ₱145,000 (R.N.)',
    'Vault clock +5 min slow offset',
  ],
  tondo: [
    'Waybill W-714 · Forged Die #09',
    'Seal C-414 · C.D.R. · RFID P-01',
    'Bong cleared apron at 2:10 AM',
    'Dual manifest skim ₱320,000 (C.D.R.)',
    'Berth 4 clock +7 min slow offset',
  ],
}

function loadNote(caseId: CaseId) {
  try {
    return window.localStorage.getItem('manila-field-notes-' + caseId) || ''
  } catch {
    return ''
  }
}

function saveNote(caseId: CaseId, value: string) {
  try {
    window.localStorage.setItem('manila-field-notes-' + caseId, value)
  } catch {
    /* Ignore storage restrictions. */
  }
}

type PocketbookTab = 'scratchpad' | 'reference'

export function FieldNotes({
  caseId,
  case1,
  case2,
  case3 = null,
  case4 = null,
}: {
  caseId: CaseId
  case1: FileState | null
  case2: BinondoState | null
  case3?: IntramurosState | null
  case4?: TondoState | null
}) {
  const [tab, setTab] = useState<PocketbookTab>('scratchpad')
  const [text, setText] = useState(() => loadNote(caseId))
  const [jotted, setJotted] = useState(false)

  useEffect(() => {
    if (!jotted) return
    const t = window.setTimeout(() => setJotted(false), 1800)
    return () => window.clearTimeout(t)
  }, [jotted])

  const update = (next: string) => {
    setText(next)
    saveNote(caseId, next)
  }

  const appendClue = (clue: string) => {
    sound('paper', true, 0.5)
    const next = text.trim() ? text.trimEnd() + '\n• ' + clue : '• ' + clue
    update(next)
    setJotted(true)
  }

  const milestones: [string, boolean][] =
    caseId === 'tondo' && case4
      ? [
          ['Audit waybill W-714 & Mang Cardo', tondoSolved(case4, 'waybill')],
          ['Align torn red seal tag C-414', tondoSolved(case4, 'seals')],
          ['Interview Aling Cecil (1:55 AM)', tondoSolved(case4, 'cecil')],
          ['Verify Bong’s 2:10 AM apron return', tondoSolved(case4, 'apronCam')],
          ['Reconcile M-414 vs M-414-R manifests', tondoSolved(case4, 'manifest')],
          ['Sync Berth 4 clock (+7 min)', tondoSolved(case4, 'berthSync')],
        ]
      : caseId === 'intramuros' && case3
      ? [
          ['Audit F-412 dry-seal die #09 & Nora', intramurosSolved(case3, 'seal')],
          ['Align torn blue proof strip P-908', intramurosSolved(case3, 'strip')],
          ['Interview Aling Rosa (1:10 AM)', intramurosSolved(case3, 'rosa')],
          ['Verify Tomas’s 1:29 AM courtyard exit', intramurosSolved(case3, 'courtyardCam')],
          ['Reconcile ₱18,000 vs ₱163,000 registries', intramurosSolved(case3, 'registry')],
          ['Sync basement vault clock (+5 min)', intramurosSolved(case3, 'vaultSync')],
        ]
      : caseId === 'binondo' && case2
        ? [
            ['Audit duplicate J-184 & interview Victor', binondoSolved(case2, 'audit')],
            ['Align torn carbon stub B-409', binondoSolved(case2, 'stub')],
            ['Interview Ate Sally (12:45 AM)', binondoSolved(case2, 'sally')],
            ['Verify Jun’s 1:08 AM alley exit', binondoSolved(case2, 'delivery')],
            ['Reconcile ₱9,600 vs ₱28,000 twin ledgers', binondoSolved(case2, 'books')],
            ['Sync corridor clock (−6 min)', binondoSolved(case2, 'alleySync')],
          ]
        : case1
          ? [
              ['Verify TVN 642 dispatch log & Rudy', rudyDone(case1)],
              ['Align pink slip 013764 crease', isSolved(case1, 'receipt')],
              ['Interview Aling Tess at carinderia', isSolved(case1, 'tess')],
              ['Separate Migs’s 12:19 AM return', isSolved(case1, 'street')],
              ['Reconcile J-184 duplicate deductions', isSolved(case1, 'charges')],
              ['Sync garage passage clock (−4 min)', isSolved(case1, 'sync')],
            ]
          : []

  const tags = loadSuspectTags()
  const pocketClues: PocketClue[] =
    caseId === 'tondo' && case4
      ? tondoJournal
          .filter((e) => e.unlocked(case4))
          .map(({ id, speaker, kind, text }) => ({ id, speaker, kind, text }))
      : caseId === 'intramuros' && case3
        ? intramurosJournal
            .filter((e) => e.unlocked(case3))
            .map(({ id, speaker, kind, text }) => ({ id, speaker, kind, text }))
        : caseId === 'binondo' && case2
          ? binondoJournal
              .filter((e) => e.unlocked(case2))
              .map(({ id, speaker, kind, text }) => ({ id, speaker, kind, text }))
          : case1
            ? evidenceJournal
                .filter((e) => e.unlocked(case1))
                .map(({ id, speaker, kind, text }) => ({ id, speaker, kind, text }))
            : []

  const pocketSuspects: PocketSuspect[] =
    caseId === 'tondo' && case4
      ? tondoSuspects.map((s) => ({
          id: s.id,
          name: s.name,
          role: s.role,
          photo: s.photo,
          statement: s.statement(case4),
          evidenceLink: s.evidenceLink(case4),
          tag: tags['c4-' + s.id],
        }))
      : caseId === 'intramuros' && case3
        ? intramurosSuspects.map((s) => ({
            id: s.id,
            name: s.name,
            role: s.role,
            photo: s.photo,
            statement: s.statement(case3),
            evidenceLink: s.evidenceLink(case3),
            tag: tags['c3-' + s.id],
          }))
        : caseId === 'binondo' && case2
          ? binondoSuspects.map((s) => ({
              id: s.id,
              name: s.name,
              role: s.role,
              photo: s.photo,
              statement: s.statement(case2),
              evidenceLink: s.evidenceLink(case2),
              tag: tags['c2-' + s.id],
            }))
          : case1
            ? suspects.map((s) => ({
                id: s.id,
                name: s.name,
                role: s.role,
                photo: s.photo,
                statement: s.statement(case1),
                evidenceLink: s.evidenceLink(case1),
                tag: tags['q1-' + s.id] ?? tags[s.id],
              }))
            : []

  const padId = useId()
  const scratchTabRef = useRef<HTMLButtonElement>(null)
  const refTabRef = useRef<HTMLButtonElement>(null)
  const onPocketTabKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') {
      return
    }
    e.preventDefault()
    const next =
      e.key === 'Home'
        ? 'scratchpad'
        : e.key === 'End'
          ? 'reference'
          : tab === 'scratchpad'
            ? 'reference'
            : 'scratchpad'
    setTab(next)
    ;(next === 'scratchpad' ? scratchTabRef : refTabRef).current?.focus()
  }

  return (
    <div className="notes-sheet">
      <div className="pocketbook-bar">
        <div
          className="pocketbook-tabs"
          role="tablist"
          aria-label="Case pocketbook sections"
          onKeyDown={onPocketTabKeyDown}
        >
          <button
            ref={scratchTabRef}
            type="button"
            role="tab"
            id="pb-tab-scratchpad"
            tabIndex={tab === 'scratchpad' ? 0 : -1}
            aria-selected={tab === 'scratchpad'}
            aria-controls="pb-panel-scratchpad"
            className={'pocketbook-tab' + (tab === 'scratchpad' ? ' active' : '')}
            onClick={() => setTab('scratchpad')}
          >
            <NotebookPen size={14} />
            <span>Scratchpad</span>
          </button>
          <button
            ref={refTabRef}
            type="button"
            role="tab"
            id="pb-tab-reference"
            tabIndex={tab === 'reference' ? 0 : -1}
            aria-selected={tab === 'reference'}
            aria-controls="pb-panel-reference"
            className={'pocketbook-tab' + (tab === 'reference' ? ' active' : '')}
            onClick={() => setTab('reference')}
          >
            <BookOpen size={14} />
            <span>Clues &amp; Suspects</span>
            <small className="pocketbook-pill">{pocketClues.length}</small>
          </button>
        </div>
        <p className="pocketbook-hint">
          Check your notes, verified clues, and suspects anytime without leaving this screen.
        </p>
      </div>

      {tab === 'scratchpad' ? (
        <div
          id="pb-panel-scratchpad"
          role="tabpanel"
          aria-labelledby="pb-tab-scratchpad"
          className="pocketbook-pane"
        >
          <div className="notes-milestones">
            <div className="label">
              {caseId === 'tondo'
                ? 'Case 04 · Tondo checklist'
                : caseId === 'intramuros'
                  ? 'Case 03 · Intramuros checklist'
                  : caseId === 'binondo'
                    ? 'Case 02 · Binondo checklist'
                    : 'Case 01 · Quiapo checklist'}
            </div>
            <ul>
              {milestones.map(([label, done]) => (
                <li key={label} className={done ? 'done' : undefined}>
                  <span className="note-box">{done && <Check size={12} />}</span>
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="notes-quick">
            <div className="label">Tap to jot a quick clue</div>
            <div className="present-chips">
              {quickClues[caseId].map((clue) => (
                <button
                  key={clue}
                  type="button"
                  className="present-chip"
                  onClick={() => appendClue(clue)}
                >
                  <Plus size={12} /> {clue}
                </button>
              ))}
            </div>
          </div>
          <div className="notes-pad-label">
            <div className="row">
              <label htmlFor={padId} className="label">
                Personal detective notes
                {jotted && (
                  <em className="notes-jotted" role="status">
                    Added
                  </em>
                )}
              </label>
              {text && (
                <button
                  type="button"
                  className="notes-clear"
                  onClick={() => update('')}
                  aria-label="Clear personal notes"
                >
                  <Trash2 size={13} /> Clear
                </button>
              )}
            </div>
            <textarea
              id={padId}
              className="notes-pad"
              rows={5}
              placeholder="Jot timelines, contradictions, or suspect motives here — saved locally on this device…"
              value={text}
              onChange={(e) => update(e.target.value)}
            />
          </div>
        </div>
      ) : (
        <div
          id="pb-panel-reference"
          role="tabpanel"
          aria-labelledby="pb-tab-reference"
          className="pocketbook-pane"
        >
          <section className="pocketbook-section" aria-label="Verified clues">
            <div className="pocketbook-section-head">
              <span className="label">Verified clues</span>
              <span className="pocketbook-count">{pocketClues.length} logged</span>
            </div>
            {pocketClues.length === 0 ? (
              <p className="pocketbook-empty">
                No clues verified yet. Search scenes and examine evidence to fill this pocketbook.
              </p>
            ) : (
              <ul className="pocketbook-clues">
                {pocketClues.map((entry) => (
                  <li key={entry.id} className="pocketbook-clue">
                    <div className="pocketbook-clue-head">
                      <strong>{entry.speaker}</strong>
                      <span className={'pocketbook-kind kind-' + entry.kind}>{entry.kind}</span>
                    </div>
                    <p>{entry.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {pocketSuspects.length > 0 && (
            <section className="pocketbook-section" aria-label="Suspect dossier">
              <div className="pocketbook-section-head">
                <span className="label">Suspects in this case</span>
                <span className="pocketbook-count">{pocketSuspects.length} profiles</span>
              </div>
              <div className="pocketbook-suspects">
                {pocketSuspects.map((s) => (
                  <article key={s.id} className="pocketbook-suspect">
                    <div className="pocketbook-suspect-top">
                      <img src={s.photo} alt={s.name} loading="lazy" />
                      <div className="pocketbook-suspect-id">
                        <strong>{s.name}</strong>
                        <span>{s.role}</span>
                      </div>
                      {s.tag && <SuspectStamp tag={s.tag} compact />}
                    </div>
                    <p className="pocketbook-suspect-notes">
                      <span>
                        <b>Statement:</b> {s.statement}
                      </span>
                      <span>
                        <b>Evidence:</b> {s.evidenceLink}
                      </span>
                    </p>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
