// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { PresentShelf, type PresentOption } from './PresentShelf'

const sampleItems: PresentOption[] = [
  {
    id: 'receipt',
    label: 'Slip 013764',
    answer: 'Ito ang resibo ng pares ni Nestor.',
    translation: 'This is Nestor’s pares receipt.',
  },
  {
    id: 'ledger',
    label: 'J-184 Ledger',
    answer: 'Dalawang beses kinaltas ang ₱1,200.',
    translation: 'The ₱1,200 charge was deducted twice.',
  },
]

describe('PresentShelf', () => {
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

  test('stays collapsed by default when optional and expands to render exhibit chips on click', async () => {
    const onPresent = vi.fn()
    await act(async () => {
      root.render(<PresentShelf items={sampleItems} activeId={null} onPresent={onPresent} />)
    })

    expect(host.querySelectorAll('button.present-chip')).toHaveLength(0)
    const toggle = host.querySelector<HTMLButtonElement>('button.present-toggle')!
    expect(toggle.getAttribute('aria-expanded')).toBe('false')

    await act(async () => {
      toggle.click()
    })
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    const buttons = Array.from(host.querySelectorAll<HTMLButtonElement>('button.present-chip'))
    expect(buttons).toHaveLength(2)

    await act(async () => {
      buttons[1].click()
    })
    expect(onPresent).toHaveBeenCalledTimes(1)
    expect(onPresent).toHaveBeenCalledWith(sampleItems[1])
  })

  test('renders exhibit chips immediately when an activeId is selected', async () => {
    const onPresent = vi.fn()
    await act(async () => {
      root.render(
        <PresentShelf items={sampleItems} activeId="receipt" onPresent={onPresent} />,
      )
    })

    const buttons = Array.from(host.querySelectorAll('button.present-chip'))
    expect(buttons).toHaveLength(2)
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true')
    expect(buttons[0].classList.contains('active')).toBe(true)
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[1].classList.contains('active')).toBe(false)

    // Clicking the toggle collapses the shelf even while an exhibit remains active.
    const toggle = host.querySelector<HTMLButtonElement>('button.present-toggle')!
    await act(async () => {
      toggle.click()
    })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(host.querySelectorAll('button.present-chip')).toHaveLength(0)

    await act(async () => {
      toggle.click()
    })
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(host.querySelectorAll('button.present-chip')).toHaveLength(2)
  })
})
