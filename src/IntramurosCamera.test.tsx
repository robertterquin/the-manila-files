// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { IntramurosCamera, intramurosAligned } from './IntramurosCamera'

function SyncHarness() {
  const [offset, setOffset] = useState(0)
  return <IntramurosCamera mode="vaultSync" offset={offset} onOffset={setOffset} />
}

describe('IntramurosCamera', () => {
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

  test('intramurosAligned succeeds strictly at +5 min and rejects all other offsets', () => {
    for (let o = -10; o <= 10; o++) {
      expect(intramurosAligned(o)).toBe(o === 5)
    }
  })

  test('vaultSync mode aligns Rain patrol and Stray dog at +5 min', async () => {
    await act(async () => {
      root.render(<SyncHarness />)
    })

    const status = () => host.querySelector('[role="status"]')!
    expect(status().textContent).toBe('5 min slow — tap + 5 times to match.')
    expect(host.querySelectorAll('.clock-table tr.is-row-match')).toHaveLength(0)

    const plus = host.querySelector<HTMLButtonElement>('button[aria-label="Add one minute"]')!
    for (let i = 0; i < 5; i++) {
      await act(async () => {
        plus.click()
      })
    }

    expect(host.querySelector('output')?.textContent).toBe('+5 min')
    expect(status().textContent).toBe('Both Intramuros event clocks agree.')
    expect(status().classList.contains('synced')).toBe(true)
    expect(host.querySelectorAll('.clock-table tr.is-row-match')).toHaveLength(2)
  })

  test('courtyard mode lets detectives tag both delivery frames across moments', async () => {
    await act(async () => {
      root.render(<IntramurosCamera mode="courtyard" offset={0} onOffset={() => {}} />)
    })

    expect(host.textContent).toContain('Marked delivery frames (0 / 2)')
    await act(async () => {
      host.querySelector<HTMLButtonElement>('.mark-btn')!.click()
    })
    expect(host.textContent).toContain('Marked delivery frames (1 / 2)')

    await act(async () => {
      host.querySelector<HTMLButtonElement>('button[aria-label="Next Intramuros event"]')!.click()
    })
    await act(async () => {
      host.querySelector<HTMLButtonElement>('.mark-btn')!.click()
    })
    expect(host.textContent).toContain('Marked delivery frames (2 / 2)')
  })
})
