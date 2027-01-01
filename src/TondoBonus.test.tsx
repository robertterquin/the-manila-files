// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import type { SettingsState } from './App'
import { startTondo, type TondoState } from './case/tondo'
import { piergateDifferences } from './case/tondoBonus'
import { TondoCase } from './TondoCase'

const dummyQueue = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']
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

function unlockedCase4(): TondoState {
  return {
    ...startTondo('Cruz', dummyQueue),
    stage: 'hub',
    sceneScores: {
      piergate: 25000,
      warehouse: 25000,
      carenderia: 25000,
      dockyard: 25000,
      brokerage: 25000,
      berth: 25000,
    },
  }
}

describe('Tondo bonus stages', () => {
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

  test('Spot the Differences logs all five Pier 14 gatehouse changes and records Case 04 bonus score', async () => {
    let state: TondoState = { ...unlockedCase4(), stage: 'bonus', bonusStage: 'differences' }
    const render = async () => {
      await act(async () => {
        root.render(
          <TondoCase
            file={state}
            write={(next) => {
              state = next
            }}
            prefs={prefs}
          />,
        )
      })
    }

    await render()
    expect(host.querySelector('img[src="./art/piergatediff.webp"]')).not.toBeNull()

    for (const spot of piergateDifferences) {
      const btn = host.querySelector<HTMLButtonElement>(
        `button[aria-label="Inspect difference ${spot.label}"]`,
      )!
      await act(async () => {
        btn.click()
      })
    }
    await render()

    expect(host.textContent).toContain('All five Pier 14 gatehouse differences logged.')
    expect(state.bonusScores?.differences).toBeGreaterThan(0)
  })

  test('Photo Reconstruction restores carenderia.webp across nine pieces and banks Case 04 score', async () => {
    let state: TondoState = {
      ...unlockedCase4(),
      stage: 'bonus',
      bonusStage: 'reconstruction',
    }
    const render = async () => {
      await act(async () => {
        root.render(
          <TondoCase
            file={state}
            write={(next) => {
              state = next
            }}
            prefs={prefs}
          />,
        )
      })
    }

    await render()
    expect(host.querySelector('img[src="./art/carenderia.webp"]')).not.toBeNull()

    for (let i = 1; i <= 9; i++) {
      const piece = host.querySelector<HTMLButtonElement>(`button[aria-label="Photo piece ${i}"]`)!
      const slot = host.querySelector<HTMLButtonElement>(`button[aria-label="Grid slot ${i}"]`)!
      await act(async () => {
        piece.click()
      })
      await act(async () => {
        slot.click()
      })
    }
    await render()

    expect(host.textContent).toContain('Pier-side carenderia photograph restored.')
    expect(state.bonusScores?.reconstruction).toBeGreaterThan(0)
  })

  test('Time Attack Relaxed mode completes 12 Berth 4 control room finds for 30,000 pts', async () => {
    let state: TondoState = { ...unlockedCase4(), stage: 'bonus', bonusStage: 'timeAttack' }
    const render = async () => {
      await act(async () => {
        root.render(
          <TondoCase
            file={state}
            write={(next) => {
              state = next
            }}
            prefs={prefs}
          />,
        )
      })
    }

    await render()
    const relaxed = Array.from(host.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Relaxed mode'),
    )!
    await act(async () => {
      relaxed.click()
    })
    expect(host.querySelector('img[src="./art/berth.webp"]')).not.toBeNull()

    for (let i = 0; i < 12; i++) {
      const key = host.querySelector<HTMLButtonElement>('button.key-find')!
      await act(async () => {
        key.click()
      })
    }
    await render()

    expect(host.textContent).toContain('Challenge cleared')
    expect(host.textContent).toContain('Mastery score banked to Case 04.')
    expect(state.bonusScores?.timeAttack).toBe(30000)
  })
})
