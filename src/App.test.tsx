// @vitest-environment jsdom
import { act, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, test, vi } from 'vitest'
import { App } from './App'
import { saveKey, useCase } from './case/investigation'
import { center, first, width, height, type Target } from './case/terminal'

test('play through the terminal, resume a save, resolve the log and challenge Rudy', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  // Node 25 can inject its own storage object into the simulated DOM.
  const saved = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
    removeItem: (key: string) => saved.delete(key),
  })
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
  HTMLElement.prototype.scrollTo = vi.fn()
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  HTMLElement.prototype.setPointerCapture = vi.fn()
  const node = document.createElement('div')
  document.body.append(node)
  const root = createRoot(node)
  const click = async (text: string) => {
    const b = Array.from(node.querySelectorAll('button')).find((e) =>
      (e.getAttribute('aria-label') || e.textContent || '').includes(text),
    )
    if (!b) throw new Error('Missing action ' + text)
    await act(async () => {
      b.click()
    })
  }
  async function findItem(id: Target) {
    const image = node.querySelector<HTMLImageElement>('.frame img')!
    const pos = center(id)
    image.getBoundingClientRect = () => new DOMRect(10, 30, width, height)
    for (const type of ['pointerdown', 'pointerup']) {
      const event = new MouseEvent(type, {
        bubbles: true,
        clientX: 10 + pos.x * width,
        clientY: 30 + pos.y * height,
      })
      Object.defineProperty(event, 'isPrimary', { value: true })
      await act(async () => {
        image.dispatchEvent(event)
      })
    }
  }
  async function loaded() {
    await act(async () => {
      node.querySelector('.frame img')!.dispatchEvent(new Event('load'))
    })
  }
  try {
    await act(async () =>
      root.render(
        <StrictMode>
          <App />
        </StrictMode>,
      ),
    )
    await click('How to play')
    await click('Got it')
    await click('Settings')
    await click('Sound effects')
    await click('Done')
    await click('Start investigation')
    await click('Open case')
    await click('Search the terminal')
    await loaded()
    await click('Hint, 3')
    await findItem('umbrella')
    await click('Pause')
    const paused = useCase.getState().file!.round
    await click('Settings')
    await click('Done')
    expect(node.querySelector('dialog h2')?.textContent).toBe('Paused')
    await click('How to play')
    await click('Got it')
    expect(node.querySelector('dialog h2')?.textContent).toBe('Paused')
    expect(useCase.getState().file!.round).toBe(paused)
    await click('Main menu')
    expect(JSON.parse(localStorage.getItem(saveKey)!).round.found).toEqual(['umbrella'])
    await click('Continue')
    await loaded()
    for (const id of first.slice(1)) await findItem(id)
    expect(node.textContent).toContain('Scene searched')
    await click('Examine log')
    await click('TVN 418')
    expect(node.textContent).toContain('Different plate')
    await click('TVN 642')
    await click('Ask who')
    await click('Ask about the jeep')
    await click('Compare with the log')
    expect(node.textContent).toContain('A contradiction')
    expect(useCase.getState().file?.stage).toBe('report')
    await click('Replay')
    expect(useCase.getState().file?.round.queue).toHaveLength(9)
  } finally {
    await act(async () => root.unmount())
    node.remove()
    vi.unstubAllGlobals()
  }
})
