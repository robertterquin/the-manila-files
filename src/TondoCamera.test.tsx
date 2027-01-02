// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { TondoCamera, tondoAligned } from './TondoCamera'

function SyncHarness() {
  const [offset, setOffset] = useState(0)
  return <TondoCamera mode="berthSync" offset={offset} onOffset={setOffset} />
}

describe('TondoCamera', () => {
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

  test('tondoAligned succeeds strictly at +7 min and rejects all other offsets', () => {
    for (let o = -10; o <= 10; o++) {
      expect(tondoAligned(o)).toBe(o === 7)
    }
  })

  test('berthSync mode aligns Tugboat searchlight and Gantry crane transit at +7 min', async () => {
    await act(async () => {
      root.render(<SyncHarness />)
    })

    const status = () => host.querySelector('[role="status"]')!
    expect(status().textContent).toBe('7 min slow — tap + 7 times to match.')
    expect(host.querySelectorAll('.clock-table tr.is-row-match')).toHaveLength(0)

    const plus = host.querySelector<HTMLButtonElement>('button[aria-label="Add one minute"]')!
    for (let i = 0; i < 7; i++) {
      await act(async () => {
        plus.click()
      })
    }

    expect(host.querySelector('output')?.textContent).toBe('+7 min')
    expect(status().textContent).toBe('Both Pier 14 harbor clocks agree.')
    expect(status().classList.contains('synced')).toBe(true)
    expect(host.querySelectorAll('.clock-table tr.is-row-match')).toHaveLength(2)
  })

  test('apron mode lets detectives tag both forklift frames across moments', async () => {
    await act(async () => {
      root.render(<TondoCamera mode="apron" offset={0} onOffset={() => {}} />)
    })

    expect(host.textContent).toContain('Marked forklift frames (0 / 2)')
    await act(async () => {
      host.querySelector<HTMLButtonElement>('.mark-btn')!.click()
    })
    expect(host.textContent).toContain('Marked forklift frames (1 / 2)')

    await act(async () => {
      host.querySelector<HTMLButtonElement>('button[aria-label="Next Pier 14 event"]')!.click()
    })
    await act(async () => {
      host.querySelector<HTMLButtonElement>('.mark-btn')!.click()
    })
    expect(host.textContent).toContain('Marked forklift frames (2 / 2)')
  })
})
