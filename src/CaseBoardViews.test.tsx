// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { start, type FileState } from './case/investigation'
import { EvidenceJournalView, SuspectsBoardView } from './CaseBoardViews'

describe('CaseBoardViews', () => {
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

  test('EvidenceJournalView filters by category and toggles pinned findings', async () => {
    let current: FileState = {
      ...start('Santos'),
      unlocked: true,
      matched: true,
      heard: [0, 1, 2],
      solved: ['receipt', 'tess', 'street', 'charges', 'sync'],
      paid: ['receipt', 'tess', 'street', 'charges', 'sync'],
    }
    const write = vi.fn((next: FileState) => {
      current = next
    })

    const renderView = async () => {
      await act(async () => {
        root.render(<EvidenceJournalView file={current} write={write} />)
      })
    }

    await renderView()
    const totalCards = host.querySelectorAll('.journal-card').length
    expect(totalCards).toBeGreaterThan(2)

    const filterBtns = Array.from(host.querySelectorAll<HTMLButtonElement>('.filter-chip'))
    const recordsBtn = filterBtns.find((b) => b.textContent?.startsWith('Records'))!
    await act(async () => {
      recordsBtn.click()
    })
    const recordCards = Array.from(host.querySelectorAll('.journal-card'))
    expect(recordCards.length).toBeGreaterThan(0)
    expect(recordCards.every((c) => c.querySelector('.kind-record') !== null)).toBe(true)

    const firstPin = host.querySelector<HTMLButtonElement>('.pin-btn')!
    await act(async () => {
      firstPin.click()
    })
    expect(write).toHaveBeenCalledTimes(1)
    await renderView()

    expect(host.querySelector('.pinboard')?.textContent).toContain('Pinned claims (1)')
    const pinnedFilter = Array.from(host.querySelectorAll<HTMLButtonElement>('.filter-chip')).find(
      (b) => b.textContent?.startsWith('Pinned'),
    )!
    await act(async () => {
      pinnedFilter.click()
    })
    expect(host.querySelectorAll('.journal-card')).toHaveLength(1)
  })

  test('SuspectsBoardView toggles corkboard tags and persists them to localStorage', async () => {
    const file = start('Santos')
    await act(async () => {
      root.render(<SuspectsBoardView file={file} />)
    })

    const firstCard = host.querySelector('.suspect-card')!
    const primeBtn = Array.from(firstCard.querySelectorAll<HTMLButtonElement>('.stag-btn')).find(
      (b) => b.textContent === 'Prime suspect',
    )!

    await act(async () => {
      primeBtn.click()
    })
    expect(firstCard.classList.contains('tag-prime')).toBe(true)
    expect(firstCard.querySelector('.suspect-stamp')?.textContent).toBe('Prime suspect')
    expect(JSON.parse(store.get('manila-suspect-tags') || '{}')).toEqual(
      expect.objectContaining({ 'q1-rudy': 'prime' }),
    )

    // Clicking the active tag again clears it cleanly.
    await act(async () => {
      primeBtn.click()
    })
    expect(firstCard.classList.contains('tag-prime')).toBe(false)
    expect(firstCard.querySelector('.suspect-stamp')).toBeNull()
    expect(JSON.parse(store.get('manila-suspect-tags') || '{}')['q1-rudy']).toBeUndefined()
  })
})
