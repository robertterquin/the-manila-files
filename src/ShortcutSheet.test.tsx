// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { App } from './App'
import { ShortcutSheet } from './ShortcutSheet'

describe('ShortcutSheet and ? shortcut', () => {
  let host: HTMLDivElement
  let root: Root

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value)
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
    })
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true
    }
    HTMLDialogElement.prototype.close = function () {
      this.open = false
    }
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  })

  test('renders both control categories and keycap badges', async () => {
    await act(async () => {
      root.render(<ShortcutSheet />)
    })
    expect(host.textContent).toContain('Scene Search & Loupe')
    expect(host.textContent).toContain('Investigation, Exhibits & Global')
    const kbds = Array.from(host.querySelectorAll('kbd')).map((el) => el.textContent)
    expect(kbds).toContain('L')
    expect(kbds).toContain('Esc')
    expect(kbds).toContain('?')
  })

  test('toggles Keyboard shortcuts sheet with ? and ignores input focus', async () => {
    await act(async () => {
      root.render(<App />)
    })

    expect(host.querySelector('dialog')).toBeNull()

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true }))
    })
    expect(host.querySelector('dialog h2')?.textContent).toBe('Keyboard shortcuts')

    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true }))
    })
    expect(host.querySelector('dialog')).toBeNull()

    // Start immediately, open Profile edit, and verify typing ? inside surname input never opens shortcuts.
    const startBtn = Array.from(host.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Start investigation'),
    )!
    await act(async () => {
      startBtn.click()
    })
    const profileBtn = Array.from(host.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.getAttribute('aria-label') === 'Profile and medals',
    )!
    await act(async () => {
      profileBtn.click()
    })
    const editBtn = Array.from(host.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Edit badge'),
    )!
    await act(async () => {
      editBtn.click()
    })
    const input = host.querySelector<HTMLInputElement>('input#profile-surname')!
    expect(input).not.toBeNull()

    await act(async () => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true }))
    })
    expect(host.querySelector('dialog h2')?.textContent).toBe('Detective record & medals')
  })
})
