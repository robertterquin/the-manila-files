import { useState } from 'react'
import { BookOpen, Check, NotebookPen, Plus, Trash2 } from 'lucide-react'
import { isSolved, rudyDone, type FileState } from './case/investigation'
import { binondoSolved, type BinondoState } from './case/binondo'
import { intramurosSolved, type IntramurosState } from './case/intramuros'
import { tondoSolved, type TondoState } from './case/tondo'
import type { CaseId } from './case/season'
import { sound } from './audio'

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

  const update = (next: string) => {
    setText(next)
    saveNote(caseId, next)
  }

  const appendClue = (clue: string) => {
    sound('paper', true, 0.5)
    const next = text.trim() ? text.trimEnd() + '\n• ' + clue : '• ' + clue
    update(next)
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

  const completedCount = milestones.filter(([, done]) => done).length

  return (
    <div className="notes-sheet">
      <div className="pocketbook-bar">
        <div className="pocketbook-tabs" role="tablist" aria-label="Case pocketbook sections">
          <button
            type="button"
            role="tab"
            id="pb-tab-scratchpad"
            aria-selected={tab === 'scratchpad'}
            aria-controls="pb-panel-scratchpad"
            className={'pocketbook-tab' + (tab === 'scratchpad' ? ' active' : '')}
            onClick={() => setTab('scratchpad')}
          >
            <NotebookPen size={14} />
            <span>Scratchpad</span>
          </button>
          <button
            type="button"
            role="tab"
            id="pb-tab-reference"
            aria-selected={tab === 'reference'}
            aria-controls="pb-panel-reference"
            className={'pocketbook-tab' + (tab === 'reference' ? ' active' : '')}
            onClick={() => setTab('reference')}
          >
            <BookOpen size={14} />
            <span>Clues &amp; Suspects</span>
            <small className="pocketbook-pill">
              {completedCount}/{milestones.length}
            </small>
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
          <label className="notes-pad-label">
            <span className="row">
              <span className="label">Personal detective notes</span>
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
            </span>
            <textarea
              className="notes-pad"
              rows={5}
              placeholder="Jot timelines, contradictions, or suspect motives here — saved locally on this device…"
              value={text}
              onChange={(e) => update(e.target.value)}
            />
          </label>
        </div>
      ) : (
        <div
          id="pb-panel-reference"
          role="tabpanel"
          aria-labelledby="pb-tab-reference"
          className="pocketbook-pane"
        >
          <p className="pocketbook-empty">
            {completedCount} of {milestones.length} case leads verified so far.
          </p>
        </div>
      )}
    </div>
  )
}
