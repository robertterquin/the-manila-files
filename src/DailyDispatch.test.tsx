// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import type { SettingsState } from './App'
import { DailyDispatch } from './DailyDispatch'

const prefs: SettingsState = {
  sound: false,
  translation: true,
  local: false,
  still: true,
  reducedGore: false,
  largeText: false,
  tapControls: false,
  audioCues: false,
  musicVolume: 0,
  sfxVolume: 0,
}

describe('DailyDispatch', () => {
  let host: HTMLDivElement
  let root: Root
  let store: Map<string, string>

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    )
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

  test('completes all nine daily targets cleanly, awards GOLD medal, and copies dispatch card', async () => {
    const onExit = vi.fn()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })

    await act(async () => {
      root.render(<DailyDispatch prefs={prefs} dateKey="2027-01-01" onExit={onExit} />)
    })

    // Simulate image load so search becomes ready in jsdom.
    const img = host.querySelector<HTMLImageElement>('img')!
    await act(async () => {
      img.dispatchEvent(new Event('load'))
    })

    for (let i = 0; i < 9; i++) {
      const btn = host.querySelector<HTMLButtonElement>('button.key-find')!
      await act(async () => {
        btn.click()
      })
    }

    expect(host.textContent).toContain('Dispatch complete')
    expect(host.textContent).toContain('GOLD MEDAL')
    expect(host.textContent).toContain('Current streak: 1')

    const copyBtn = Array.from(host.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Copy dispatch card'),
    )!
    await act(async () => {
      copyBtn.click()
    })
    expect(writeText).toHaveBeenCalledTimes(1)
    expect(writeText.mock.calls[0][0]).toContain('Daily Dispatch #731 (2027-01-01)')
    expect(host.textContent).toContain('Copied dispatch card')
  })

  test('renders Pause control, Hint reveal ring (.reveal), and PanControls inside .zoom', async () => {
    const onPause = vi.fn()
    await act(async () => {
      root.render(
        <DailyDispatch prefs={prefs} dateKey="2027-01-01" onPause={onPause} onExit={() => {}} />,
      )
    })

    const vp = host.querySelector<HTMLDivElement>('.viewport')!
    vp.scrollTo = vi.fn()
    Object.defineProperty(vp, 'clientWidth', { value: 360, configurable: true })
    Object.defineProperty(vp, 'scrollWidth', { value: 800, configurable: true })

    const img = host.querySelector<HTMLImageElement>('img')!
    await act(async () => {
      img.dispatchEvent(new Event('load'))
    })

    const pauseBtn = host.querySelector<HTMLButtonElement>('button[aria-label="Pause"]')!
    await act(async () => {
      pauseBtn.click()
    })
    expect(onPause).toHaveBeenCalledTimes(1)

    const hintBtn = host.querySelector<HTMLButtonElement>('button.hint')!
    await act(async () => {
      hintBtn.click()
    })
    expect(host.querySelector('.reveal')).not.toBeNull()
    expect(host.querySelector('.zoom .pan')).not.toBeNull()
  })
})
