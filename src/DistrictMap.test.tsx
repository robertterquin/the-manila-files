// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { startBinondo, type BinondoState } from './case/binondo'
import { startIntramuros, type IntramurosState } from './case/intramuros'
import { start, type FileState } from './case/investigation'
import { DistrictMap } from './DistrictMap'

const q = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']

describe('DistrictMap', () => {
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

  test('renders interactive Manila cartography, mastery badges, lit trails and opens districts from pins or cards', async () => {
    const onOpenCase = vi.fn()
    const case1: FileState = {
      ...start('Cruz'),
      score: 100000,
      closed: true,
    }
    const case2: BinondoState = {
      ...startBinondo('Cruz', q),
      sceneScores: { storefront: 55000 },
    }
    const case3: IntramurosState = {
      ...startIntramuros('Cruz', q),
      sceneScores: { records: 25000 },
    }

    await act(async () => {
      root.render(
        <DistrictMap file={case1} case2={case2} case3={case3} onOpenCase={onOpenCase} />,
      )
    })

    expect(host.querySelectorAll('.map-pin')).toHaveLength(4)
    expect(host.querySelectorAll('.trail-link.is-lit')).toHaveLength(1)
    expect(host.textContent).toContain('3/45 ★')
    expect(host.textContent).toContain('2/45 ★')
    expect(host.textContent).toContain('1/45 ★')
    expect(host.textContent).toContain('Case closed')

    const intramurosPin = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Map pin Intramuros (Case 03 · Selyo ng Lungsod)"]',
    )!
    await act(async () => {
      intramurosPin.click()
    })
    expect(onOpenCase).toHaveBeenCalledWith('intramuros')

    const tondoPin = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Map pin Tondo (Case 04 · Huling Pantalan)"]',
    )!
    await act(async () => {
      tondoPin.click()
    })
    expect(onOpenCase).toHaveBeenCalledWith('tondo')
    expect(onOpenCase).toHaveBeenCalledTimes(2)
  })
})
