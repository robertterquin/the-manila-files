// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { SpokenLine } from './SpokenLine'

describe('SpokenLine', () => {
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
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test('streams dialogue over time and clears typing state on completion', async () => {
    vi.useFakeTimers()
    const line = 'Hindi umalis ang jeep.'
    await act(async () => {
      root.render(
        <SpokenLine speaker="Rudy" text={line} showTranslation={false} />,
      )
    })
    const quote = host.querySelector('blockquote')!
    expect(quote.classList.contains('is-typing')).toBe(true)
    expect(host.querySelector('.type-cursor')).not.toBeNull()

    await act(async () => {
      vi.advanceTimersByTime(400)
    })
    expect(quote.textContent).toContain(line)
    expect(quote.classList.contains('is-typing')).toBe(false)
    expect(host.querySelector('.type-cursor')).toBeNull()
  })

  test('reveals the full line immediately when clicked mid-stream', async () => {
    vi.useFakeTimers()
    const line = 'Nakita ko ang kopya ng resibo sa counter.'
    await act(async () => {
      root.render(
        <SpokenLine speaker="Tess" text={line} showTranslation={false} />,
      )
    })
    const quote = host.querySelector('blockquote')!
    expect(quote.classList.contains('is-typing')).toBe(true)

    await act(async () => {
      quote.click()
    })
    expect(quote.textContent).toContain(line)
    expect(quote.classList.contains('is-typing')).toBe(false)
  })

  test('announces complete dialogue in an sr-only live span and reveals via Enter key', async () => {
    vi.useFakeTimers()
    const line = 'Hawak ni Cora ang lumang voucher.'
    await act(async () => {
      root.render(
        <SpokenLine speaker="Lia" text={line} showTranslation={false} />,
      )
    })
    const quote = host.querySelector('blockquote')!
    expect(quote.getAttribute('aria-live')).toBeNull()
    expect(quote.getAttribute('tabindex')).toBe('0')
    const live = host.querySelector('[aria-live="polite"]')!
    expect(live.textContent).toBe('Lia: ' + line)

    await act(async () => {
      quote.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    })
    expect(quote.classList.contains('is-typing')).toBe(false)
    expect(quote.getAttribute('tabindex')).toBeNull()
  })

  test('supports instant rendering, optional translation, and reaction styling', async () => {
    const line = 'Hindi ko nilagdaan iyan.'
    const translation = 'I did not sign that.'
    await act(async () => {
      root.render(
        <SpokenLine
          speaker="Cora"
          text={line}
          translation={translation}
          showTranslation={true}
          instant={true}
          reaction={true}
        />,
      )
    })
    const quote = host.querySelector('blockquote')!
    expect(quote.classList.contains('is-typing')).toBe(false)
    expect(quote.classList.contains('is-reaction')).toBe(true)
    expect(quote.textContent).toContain(line)
    expect(quote.querySelector('em')?.textContent).toBe(translation)

    await act(async () => {
      root.render(
        <SpokenLine
          speaker="Cora"
          text={line}
          translation={translation}
          showTranslation={false}
          instant={true}
        />,
      )
    })
    expect(quote.querySelector('em')).toBeNull()
  })
})
