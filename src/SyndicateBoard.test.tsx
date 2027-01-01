// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { startBinondo, type BinondoState } from './case/binondo'
import { startIntramuros, type IntramurosState } from './case/intramuros'
import { startTondo, type TondoState } from './case/tondo'
import { start, type FileState } from './case/investigation'
import { SyndicateBoard } from './SyndicateBoard'

const q = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']

describe('SyndicateBoard', () => {
  let host: HTMLDivElement
  let root: Root

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  })

  test('hides spoilers on fresh saves and reveals all 6 nodes and 5 red strings when Season 01 cases close', async () => {
    const fresh = start('Santos')
    await act(async () => {
      root.render(<SyndicateBoard file={fresh} case2={null} case3={null} />)
    })

    expect(host.textContent).toContain('0 / 6 leads pinned')
    expect(host.querySelectorAll('.red-string.is-active')).toHaveLength(0)
    expect(host.textContent).toContain('CLASSIFIED')
    expect(host.textContent).not.toContain('Atty. Rafael Navarro')

    const closed1: FileState = { ...fresh, solved: ['charges'], closed: true }
    const closed2: BinondoState = {
      ...startBinondo('Santos', q),
      solved: ['books'],
      closed: true,
    }
    const closed3: IntramurosState = {
      ...startIntramuros('Santos', q),
      solved: ['registry'],
      closed: true,
    }

    await act(async () => {
      root.render(<SyndicateBoard file={closed1} case2={closed2} case3={closed3} />)
    })

    expect(host.textContent).toContain('6 / 6 leads pinned')
    expect(host.querySelectorAll('.red-string.is-active')).toHaveLength(5)

    const pierBtn = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Pier 14 · Tondo Manifest"]',
    )!
    await act(async () => {
      pierBtn.click()
    })
    expect(host.querySelector('.syndicate-detail')?.textContent).toContain('Pier 14, Tondo')
    expect(host.querySelector('.syndicate-detail')?.textContent).toContain(
      'Confirmed link · Pier 14 chassis',
    )

    // Closing Case 04 upgrades Pier 14 node to Season 01 Dismantled (Atty. Clarissa Del Rosario).
    const closed4: TondoState = {
      ...startTondo('Santos', q),
      solved: ['manifest'],
      closed: true,
    }
    await act(async () => {
      root.render(
        <SyndicateBoard file={closed1} case2={closed2} case3={closed3} case4={closed4} />,
      )
    })
    expect(host.querySelector('.syndicate-detail')?.textContent).toContain(
      'Atty. Clarissa Del Rosario · Pier 14',
    )
    expect(host.querySelector('.syndicate-detail')?.textContent).toContain('SEASON 01 DISMANTLED')
  })
})
