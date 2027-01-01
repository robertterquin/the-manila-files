// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { startBinondo, type BinondoState } from './case/binondo'
import { startIntramuros, type IntramurosState } from './case/intramuros'
import { start, type FileState } from './case/investigation'
import { BinondoTimeline, IntramurosTimeline, QuiapoTimeline } from './CaseTimeline'

const dummyQueue = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']

describe('CaseTimeline', () => {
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

  test('QuiapoTimeline tracks locked vs verified milestones and triggers jump callbacks', async () => {
    const onOpenLead = vi.fn()
    const onOpenAction = vi.fn()
    const fresh = start('Santos')

    await act(async () => {
      root.render(
        <QuiapoTimeline file={fresh} onOpenLead={onOpenLead} onOpenAction={onOpenAction} />,
      )
    })
    expect(host.querySelector('.timeline-progress')?.textContent).toBe('0 / 5 verified')
    expect(host.querySelector('.timeline-detail')?.textContent).toContain('Pending verification')
    expect(host.querySelector('.timeline-jump')).toBeNull()

    const solved: FileState = {
      ...fresh,
      unlocked: true,
      matched: true,
      heard: [0, 1, 2],
      paid: ['receipt', 'tess', 'street', 'sync'],
      solved: ['receipt', 'tess', 'street', 'sync'],
    }
    await act(async () => {
      root.render(
        <QuiapoTimeline file={solved} onOpenLead={onOpenLead} onOpenAction={onOpenAction} />,
      )
    })
    expect(host.querySelector('.timeline-progress')?.textContent).toBe('5 / 5 verified')

    const tabs = Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
    await act(async () => {
      tabs[2].click()
    })
    expect(host.querySelector('.timeline-detail')?.textContent).toContain(
      '12:19 AM · Migs returns jeep',
    )
    const jump = host.querySelector<HTMLButtonElement>('.timeline-jump')!
    await act(async () => {
      jump.click()
    })
    expect(onOpenAction).toHaveBeenCalledWith('street')

    const leadOnly: FileState = { ...fresh, unlocked: true, matched: true, heard: [0, 1, 2] }
    await act(async () => {
      root.render(
        <QuiapoTimeline file={leadOnly} onOpenLead={onOpenLead} onOpenAction={onOpenAction} />,
      )
    })
    const leadTabs = Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
    await act(async () => {
      leadTabs[1].click()
    })
    await act(async () => {
      host.querySelector<HTMLButtonElement>('.timeline-jump')!.click()
    })
    expect(onOpenLead).toHaveBeenCalledTimes(1)
  })

  test('BinondoTimeline tracks verification count and jumps to synced Binondo CCTV', async () => {
    const onOpenAction = vi.fn()
    const fresh = startBinondo('Cruz', dummyQueue)

    await act(async () => {
      root.render(<BinondoTimeline file={fresh} onOpenAction={onOpenAction} />)
    })
    expect(host.querySelector('.timeline-progress')?.textContent).toBe('0 / 5 verified')

    const solved: BinondoState = {
      ...fresh,
      paid: ['sally', 'stub', 'delivery', 'alleySync'],
      solved: ['sally', 'stub', 'delivery', 'alleySync'],
    }
    await act(async () => {
      root.render(<BinondoTimeline file={solved} onOpenAction={onOpenAction} />)
    })
    expect(host.querySelector('.timeline-progress')?.textContent).toBe('5 / 5 verified')

    const tabs = Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
    await act(async () => {
      tabs[3].click()
    })
    expect(host.querySelector('.timeline-detail')?.textContent).toContain(
      '1:15 AM · Spare key #3 entry',
    )
    await act(async () => {
      host.querySelector<HTMLButtonElement>('.timeline-jump')!.click()
    })
    expect(onOpenAction).toHaveBeenCalledWith('alleySync')
  })

  test('IntramurosTimeline tracks verification count and jumps to synced vault CCTV', async () => {
    const onOpenAction = vi.fn()
    const fresh = startIntramuros('Cruz', dummyQueue)

    await act(async () => {
      root.render(<IntramurosTimeline file={fresh} onOpenAction={onOpenAction} />)
    })
    expect(host.querySelector('.timeline-progress')?.textContent).toBe('0 / 5 verified')

    const solved: IntramurosState = {
      ...fresh,
      paid: ['rosa', 'strip', 'courtyardCam', 'vaultSync'],
      solved: ['rosa', 'strip', 'courtyardCam', 'vaultSync'],
    }
    await act(async () => {
      root.render(<IntramurosTimeline file={solved} onOpenAction={onOpenAction} />)
    })
    expect(host.querySelector('.timeline-progress')?.textContent).toBe('5 / 5 verified')

    const tabs = Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
    await act(async () => {
      tabs[3].click()
    })
    expect(host.querySelector('.timeline-detail')?.textContent).toContain(
      '1:38 AM · Keycard V-02 entry',
    )
    await act(async () => {
      host.querySelector<HTMLButtonElement>('.timeline-jump')!.click()
    })
    expect(onOpenAction).toHaveBeenCalledWith('vaultSync')
  })
})
