// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { startBinondo, type BinondoState } from './case/binondo'
import { startIntramuros, type IntramurosState } from './case/intramuros'
import { startTondo, type TondoState } from './case/tondo'
import { recordChallengeRun } from './case/career'
import { start, type FileState } from './case/investigation'
import { CaseArchive } from './CaseArchive'

const dummyQueue = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']

describe('CaseArchive', () => {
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

  test('renders ribbon counts, filters Case 01 vs Case 02, and launches unlocked replay', async () => {
    recordChallengeRun('quiapo', 'terminal', {
      queue: [],
      misses: 0,
      hintsSpent: 0,
      elapsed: 45_000,
    })
    recordChallengeRun('binondo', 'storefront', {
      queue: [],
      misses: 0,
      hintsSpent: 1,
      elapsed: 70_000,
    })

    const file: FileState = { ...start('Santos'), score: 25000 }
    const case2: BinondoState = {
      ...startBinondo('Santos', dummyQueue),
      sceneScores: { storefront: 22000 },
    }
    const case3: IntramurosState = {
      ...startIntramuros('Santos', dummyQueue),
      sceneScores: { records: 24000 },
    }
    const case4: TondoState = {
      ...startTondo('Santos', dummyQueue),
      sceneScores: { piergate: 26000 },
    }
    const onLaunchReplay = vi.fn()

    await act(async () => {
      root.render(
        <CaseArchive
          file={file}
          case2={case2}
          case3={case3}
          case4={case4}
          onLaunchReplay={onLaunchReplay}
        />,
      )
    })

    expect(host.textContent).toContain('4 / 72 ribbons earned')
    expect(host.querySelectorAll('.archive-row')).toHaveLength(24)
    expect(host.querySelectorAll('.ribbon-chip.earned')).toHaveLength(4)

    // Filter to Case 02 only (6 scenes)
    const case2Btn = Array.from(host.querySelectorAll<HTMLButtonElement>('.filter-chip')).find(
      (b) => b.textContent === 'Case 02',
    )!
    await act(async () => {
      case2Btn.click()
    })
    expect(host.querySelectorAll('.archive-row')).toHaveLength(6)

    const replayBtn = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Replay challenge Auto supply counter"]',
    )!
    expect(replayBtn.disabled).toBe(false)
    await act(async () => {
      replayBtn.click()
    })
    expect(onLaunchReplay).toHaveBeenCalledWith('binondo', 'storefront')

    const lockedBtn = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Rear stockroom locked until cleared"]',
    )!
    expect(lockedBtn.disabled).toBe(true)

    // Filter to Case 03 Intramuros (6 scenes) and launch unlocked replay
    const case3Btn = Array.from(host.querySelectorAll<HTMLButtonElement>('.filter-chip')).find(
      (b) => b.textContent === 'Case 03',
    )!
    await act(async () => {
      case3Btn.click()
    })
    expect(host.querySelectorAll('.archive-row')).toHaveLength(6)

    const c3Replay = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Replay challenge Permits counter"]',
    )!
    expect(c3Replay.disabled).toBe(false)
    await act(async () => {
      c3Replay.click()
    })
    expect(onLaunchReplay).toHaveBeenCalledWith('intramuros', 'records')

    const c3Locked = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Back printshop locked until cleared"]',
    )!
    expect(c3Locked.disabled).toBe(true)

    // Filter to Case 04 Tondo (6 scenes) and launch unlocked replay
    const case4Btn = Array.from(host.querySelectorAll<HTMLButtonElement>('.filter-chip')).find(
      (b) => b.textContent === 'Case 04',
    )!
    await act(async () => {
      case4Btn.click()
    })
    expect(host.querySelectorAll('.archive-row')).toHaveLength(6)

    const c4Replay = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Replay challenge Pier 14 gatehouse"]',
    )!
    expect(c4Replay.disabled).toBe(false)
    await act(async () => {
      c4Replay.click()
    })
    expect(onLaunchReplay).toHaveBeenCalledWith('tondo', 'piergate')
  })
})
