// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { startBinondo, type BinondoState } from './case/binondo'
import { startIntramuros, type IntramurosState } from './case/intramuros'
import { startTondo, type TondoState } from './case/tondo'
import { start, type FileState } from './case/investigation'
import { FieldNotes } from './FieldNotes'

const dummyQueue = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']

describe('FieldNotes', () => {
  let host: HTMLDivElement
  let root: Root
  let store: Map<string, string>

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value)
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
    })
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  })

  test('renders Case 01 checklist, appends quick clues to localStorage, and clears notes', async () => {
    const case1: FileState = {
      ...start('Santos'),
      unlocked: true,
      matched: true,
      heard: [0, 1, 2],
      solved: ['receipt'],
    }
    await act(async () => {
      root.render(<FieldNotes caseId="quiapo" case1={case1} case2={null} />)
    })

    expect(host.textContent).toContain('Case 01 · Quiapo checklist')
    expect(host.querySelectorAll('.notes-milestones li.done')).toHaveLength(2)

    const chips = Array.from(host.querySelectorAll<HTMLButtonElement>('.notes-quick .present-chip'))
    await act(async () => {
      chips[0].click()
    })
    await act(async () => {
      chips[1].click()
    })

    const textarea = host.querySelector<HTMLTextAreaElement>('textarea.notes-pad')!
    expect(textarea.value).toBe('• TVN 642 left at 12:08 AM\n• Slip 013764 (₱80 · Pares)')
    expect(store.get('manila-field-notes-quiapo')).toBe(textarea.value)

    const clear = host.querySelector<HTMLButtonElement>('button[aria-label="Clear personal notes"]')!
    await act(async () => {
      clear.click()
    })
    expect(textarea.value).toBe('')
    expect(store.get('manila-field-notes-quiapo')).toBe('')
  })

  test('renders Case 02 Binondo milestones and loads persisted Binondo notes', async () => {
    store.set('manila-field-notes-binondo', '• Check Marco key #3')
    const case2: BinondoState = {
      ...startBinondo('Cruz', dummyQueue),
      solved: ['audit', 'alleySync'],
    }

    await act(async () => {
      root.render(<FieldNotes caseId="binondo" case1={null} case2={case2} />)
    })

    expect(host.textContent).toContain('Case 02 · Binondo checklist')
    expect(host.querySelectorAll('.notes-milestones li.done')).toHaveLength(2)
    expect(host.querySelector<HTMLTextAreaElement>('textarea.notes-pad')?.value).toBe(
      '• Check Marco key #3',
    )
  })

  test('renders Case 03 Intramuros checklist and persists Intramuros quick clues', async () => {
    const case3: IntramurosState = {
      ...startIntramuros('Santos', dummyQueue),
      solved: ['seal', 'vaultSync'],
    }

    await act(async () => {
      root.render(<FieldNotes caseId="intramuros" case1={null} case2={null} case3={case3} />)
    })

    expect(host.textContent).toContain('Case 03 · Intramuros checklist')
    expect(host.querySelectorAll('.notes-milestones li.done')).toHaveLength(2)

    const chips = Array.from(host.querySelectorAll<HTMLButtonElement>('.notes-quick .present-chip'))
    await act(async () => {
      chips[0].click()
    })
    expect(store.get('manila-field-notes-intramuros')).toBe(
      '• Franchise F-412 · Unauthorized die #09',
    )
  })

  test('switches to Clues & Suspects pocketbook tab with live clues, suspects, and corkboard tags', async () => {
    store.set('manila-suspect-tags', JSON.stringify({ cora: 'prime', 'c4-clarissa': 'watch' }))
    const case1: FileState = {
      ...start('Cruz'),
      matched: true,
      heard: [0, 1, 2],
      solved: ['receipt'],
    }
    await act(async () => {
      root.render(<FieldNotes caseId="quiapo" case1={case1} case2={null} />)
    })

    const refTab = host.querySelector<HTMLButtonElement>('#pb-tab-reference')!
    expect(refTab.textContent).toContain('3')
    await act(async () => {
      refTab.click()
    })

    expect(host.textContent).toContain('Dispatch log')
    expect(host.textContent).toContain('Pink sales slip')
    expect(host.textContent).toContain('Cora Lim')
    expect(host.textContent).toContain('PRIME')

    const case4: TondoState = {
      ...startTondo('Cruz', dummyQueue),
      solved: ['waybill'],
    }
    await act(async () => {
      root.render(
        <FieldNotes caseId="tondo" case1={null} case2={null} case3={null} case4={case4} />,
      )
    })

    expect(host.textContent).toContain('Waybill W-714')
    expect(host.textContent).toContain('Atty. Clarissa Del Rosario')
    expect(host.textContent).toContain('WATCH')
  })
})
