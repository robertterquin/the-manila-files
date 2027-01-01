// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import type { SettingsState } from './App'
import { startIntramuros, type IntramurosState } from './case/intramuros'
import { recordsDifferences } from './case/intramurosBonus'
import { IntramurosCase } from './IntramurosCase'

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

function unlockedCase3(): IntramurosState {
  return {
    ...startIntramuros('Cruz', dummyQueue),
    stage: 'hub',
    sceneScores: {
      records: 25000,
      press: 25000,
      kapehan: 25000,
      courtyard: 25000,
      chambers: 25000,
      vault: 25000,
    },
  }
}

describe('Intramuros bonus stages', () => {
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

  test('Spot the Differences logs all six permits counter changes and records Case 03 bonus score', async () => {
    let state: IntramurosState = { ...unlockedCase3(), stage: 'bonus', bonusStage: 'differences' }
    const render = async () => {
      await act(async () => {
        root.render(
          <IntramurosCase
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
    expect(host.querySelector('img[src="./art/recordsdiff.webp"]')).not.toBeNull()

    for (const spot of recordsDifferences) {
      const btn = host.querySelector<HTMLButtonElement>(
        `button[aria-label="Inspect difference ${spot.label}"]`,
      )!
      await act(async () => {
        btn.click()
      })
    }
    await render()

    expect(host.textContent).toContain('All six permits counter differences logged.')
    expect(state.bonusScores?.differences).toBeGreaterThan(0)
  })

  test('Photo Reconstruction restores kapehan.webp across nine pieces and banks Case 03 score', async () => {
    let state: IntramurosState = {
      ...unlockedCase3(),
      stage: 'bonus',
      bonusStage: 'reconstruction',
    }
    const render = async () => {
      await act(async () => {
        root.render(
          <IntramurosCase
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
    expect(host.querySelector('img[src="./art/kapehan.webp"]')).not.toBeNull()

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

    expect(host.textContent).toContain('Wall-side kapehan photograph restored.')
    expect(state.bonusScores?.reconstruction).toBeGreaterThan(0)
  })

  test('Time Attack Relaxed mode completes 12 basement vault finds for 30,000 pts', async () => {
    let state: IntramurosState = { ...unlockedCase3(), stage: 'bonus', bonusStage: 'timeAttack' }
    const render = async () => {
      await act(async () => {
        root.render(
          <IntramurosCase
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
    expect(host.querySelector('img[src="./art/vault.webp"]')).not.toBeNull()

    for (let i = 0; i < 12; i++) {
      const key = host.querySelector<HTMLButtonElement>('button.key-find')!
      await act(async () => {
        key.click()
      })
    }
    await render()

    expect(host.textContent).toContain('Challenge cleared')
    expect(host.textContent).toContain('Mastery score banked to Case 03.')
    expect(state.bonusScores?.timeAttack).toBe(30000)
  })
})
