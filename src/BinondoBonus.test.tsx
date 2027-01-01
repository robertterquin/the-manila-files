// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import type { SettingsState } from './App'
import { startBinondo, type BinondoState } from './case/binondo'
import { storefrontDifferences } from './case/binondoBonus'
import { BinondoCase } from './BinondoCase'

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

function unlockedCase2(): BinondoState {
  return {
    ...startBinondo('Cruz', dummyQueue),
    stage: 'hub',
    sceneScores: {
      storefront: 25000,
      stockroom: 25000,
      teahouse: 25000,
      alley: 25000,
      annex: 25000,
      counting: 25000,
    },
  }
}

describe('Binondo bonus stages', () => {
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

  test('Spot the Differences logs all six storefront changes and records Case 02 bonus score', async () => {
    let state: BinondoState = { ...unlockedCase2(), stage: 'bonus', bonusStage: 'differences' }
    const render = async () => {
      await act(async () => {
        root.render(
          <BinondoCase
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
    expect(host.querySelector('img[src="./art/storefrontdiff.webp"]')).not.toBeNull()

    for (const spot of storefrontDifferences) {
      const btn = host.querySelector<HTMLButtonElement>(
        `button[aria-label="Inspect difference ${spot.label}"]`,
      )!
      await act(async () => {
        btn.click()
      })
    }
    await render()

    expect(host.textContent).toContain('All six auto-supply counter differences logged.')
    expect(state.bonusScores?.differences).toBeGreaterThan(0)
  })

  test('Photo Reconstruction restores teahouse.webp across nine pieces and banks Case 02 score', async () => {
    let state: BinondoState = { ...unlockedCase2(), stage: 'bonus', bonusStage: 'reconstruction' }
    const render = async () => {
      await act(async () => {
        root.render(
          <BinondoCase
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
    expect(host.querySelector('img[src="./art/teahouse.webp"]')).not.toBeNull()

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

    expect(host.textContent).toContain('Panciteria photograph restored.')
    expect(state.bonusScores?.reconstruction).toBeGreaterThan(0)
  })

  test('Time Attack Relaxed mode completes 12 counting-room finds for 30,000 pts', async () => {
    let state: BinondoState = { ...unlockedCase2(), stage: 'bonus', bonusStage: 'timeAttack' }
    const render = async () => {
      await act(async () => {
        root.render(
          <BinondoCase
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
    expect(host.querySelector('img[src="./art/counting.webp"]')).not.toBeNull()

    for (let i = 0; i < 12; i++) {
      const key = host.querySelector<HTMLButtonElement>('button.key-find')!
      await act(async () => {
        key.click()
      })
    }
    await render()

    expect(host.textContent).toContain('Challenge cleared')
    expect(host.textContent).toContain('Mastery score banked to Case 02.')
    expect(state.bonusScores?.timeAttack).toBe(30000)
  })
})
