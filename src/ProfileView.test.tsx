// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { startBinondo, type BinondoState } from './case/binondo'
import { startIntramuros, type IntramurosState } from './case/intramuros'
import { startTondo, type TondoState } from './case/tondo'
import { start, type FileState } from './case/investigation'
import { ProfileView } from './ProfileView'

const dummyQueue = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']

describe('ProfileView', () => {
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

  test('displays detective badge, mastery star totals, commendation thresholds, and account action', async () => {
    const onOpenAccount = vi.fn()
    const case1: FileState = {
      ...start('Mendoza', 'det-2'),
      score: 275000,
      best: 275000,
      sceneScores: {
        cab: 275000,
        counter: 275000,
        shelf: 275000,
        garage: 275000,
        office: 275000,
      },
      sceneBest: {
        cab: 275000,
        counter: 275000,
        shelf: 275000,
        garage: 275000,
        office: 275000,
      },
    }
    const case2: BinondoState = {
      ...startBinondo('Mendoza', dummyQueue, 'det-2'),
      sceneScores: {
        storefront: 275000,
        stockroom: 100000,
      },
    }

    await act(async () => {
      root.render(
        <ProfileView
          file={case1}
          case2={case2}
          persistent={true}
          onOpenAccount={onOpenAccount}
        />,
      )
    })

    expect(host.textContent).toContain('Det. Mendoza')
    expect(host.textContent).toContain('Local guest save')
    expect(host.textContent).toContain('Senior Detective')
    expect(host.textContent).toContain('12 ★ to Homicide Lead')
    expect(host.textContent).toContain('30 / 45')
    expect(host.textContent).toContain('38 / 180 ★ (Case 01: 30/45 · Case 02: 8/45 · Case 03: 0/45')

    // Switch to Case 02 tab and verify Binondo 9-stage record renders
    const case2Tab = Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]')).find(
      (b) => b.textContent?.includes('Case 02'),
    )!
    await act(async () => {
      case2Tab.click()
    })
    expect(host.textContent).toContain('Case 02 · Nine-stage record')
    expect(host.textContent).toContain('Auto supply counter')

    // Return to Case 01 tab for commendation assertions
    const case1Tab = Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]')).find(
      (b) => b.textContent?.includes('Case 01'),
    )!
    await act(async () => {
      case1Tab.click()
    })

    // 15★ and 30★ commendations unlocked; 45★ locked with 15 stars remaining
    const unlocked = host.querySelectorAll('.commend-card.unlocked')
    expect(unlocked).toHaveLength(2)
    expect(host.textContent).toContain('15 more mastery stars needed')

    const accountBtn = Array.from(host.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Manage save backups'),
    )!
    await act(async () => {
      accountBtn.click()
    })
    expect(onOpenAccount).toHaveBeenCalledTimes(1)
  })

  test('unlocks all three commendations at 45 Case 01 mastery stars and marks session saves', async () => {
    const maxed: FileState = {
      ...start('Santos'),
      score: 275000,
      sceneScores: {
        cab: 275000,
        counter: 275000,
        shelf: 275000,
        garage: 275000,
        office: 275000,
      },
      bonusScores: {
        differences: 275000,
        reconstruction: 275000,
        timeAttack: 275000,
      },
    }

    await act(async () => {
      root.render(<ProfileView file={maxed} persistent={false} />)
    })

    expect(host.textContent).toContain('Session save')
    expect(host.textContent).toContain('45 / 45')
    expect(host.querySelectorAll('.commend-card.unlocked')).toHaveLength(3)
    expect(host.textContent).not.toContain('more mastery')
  })

  test('renders Case 03 Intramuros tab and 135-star Manila Chief Inspector mastery total', async () => {
    const maxed1: FileState = {
      ...start('Santos'),
      score: 275000,
      sceneScores: {
        cab: 275000,
        counter: 275000,
        shelf: 275000,
        garage: 275000,
        office: 275000,
      },
      bonusScores: { differences: 275000, reconstruction: 275000, timeAttack: 275000 },
    }
    const maxed2: BinondoState = {
      ...startBinondo('Santos', dummyQueue),
      sceneScores: {
        storefront: 275000,
        stockroom: 275000,
        teahouse: 275000,
        alley: 275000,
        annex: 275000,
        counting: 275000,
      },
      bonusScores: { differences: 275000, reconstruction: 275000, timeAttack: 275000 },
    }
    const maxed3: IntramurosState = {
      ...startIntramuros('Santos', dummyQueue),
      sceneScores: {
        records: 275000,
        press: 275000,
        kapehan: 275000,
        courtyard: 275000,
        chambers: 275000,
        vault: 275000,
      },
      bonusScores: { differences: 275000, reconstruction: 275000, timeAttack: 275000 },
    }
    const maxed4: TondoState = {
      ...startTondo('Santos', dummyQueue),
      sceneScores: {
        piergate: 275000,
        warehouse: 275000,
        carenderia: 275000,
        dockyard: 275000,
        brokerage: 275000,
        berth: 275000,
      },
      bonusScores: { differences: 275000, reconstruction: 275000, timeAttack: 275000 },
    }

    await act(async () => {
      root.render(
        <ProfileView
          file={maxed1}
          case2={maxed2}
          case3={maxed3}
          case4={maxed4}
          persistent={true}
        />,
      )
    })

    expect(host.textContent).toContain('Manila Chief Inspector')
    expect(host.textContent).toContain('Top Season 01 rank')
    expect(host.textContent).toContain(
      '180 / 180 ★ (Case 01: 45/45 · Case 02: 45/45 · Case 03: 45/45 · Case 04: 45/45)',
    )

    const case3Tab = Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]')).find(
      (b) => b.textContent?.includes('Case 03'),
    )!
    await act(async () => {
      case3Tab.click()
    })
    expect(host.textContent).toContain('Case 03 · Intramuros commendations (45 / 45 ★)')
    expect(host.textContent).toContain('Case 03 · Nine-stage record')
    expect(host.textContent).toContain('Permits counter')
    expect(host.querySelectorAll('.commend-card.unlocked')).toHaveLength(3)

    const case4Tab = Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]')).find(
      (b) => b.textContent?.includes('Case 04'),
    )!
    await act(async () => {
      case4Tab.click()
    })
    expect(host.textContent).toContain('Case 04 · Tondo commendations (45 / 45 ★)')
    expect(host.textContent).toContain('Case 04 · Nine-stage record')
    expect(host.textContent).toContain('Pier 14 gatehouse')
    expect(host.querySelectorAll('.commend-card.unlocked')).toHaveLength(3)
  })

  test('edits detective surname and badge inline inside ProfileView and shows Saved feedback', async () => {
    const onUpdateProfile = vi.fn()
    const case1 = start('Cruz', 'det-1')

    await act(async () => {
      root.render(
        <ProfileView file={case1} persistent={true} onUpdateProfile={onUpdateProfile} />,
      )
    })

    const editBtn = Array.from(host.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Edit badge'),
    )!
    await act(async () => {
      editBtn.click()
    })

    const input = host.querySelector<HTMLInputElement>('input#profile-surname')!
    expect(input.value).toBe('Cruz')

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
      setter.call(input, 'Dela Cruz')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })

    const f07 = Array.from(host.querySelectorAll<HTMLButtonElement>('[role="radio"]')).find((b) =>
      b.textContent?.includes('F-07'),
    )!
    await act(async () => {
      f07.click()
    })

    const saveBtn = Array.from(host.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Save detective badge'),
    )!
    await act(async () => {
      saveBtn.click()
    })

    expect(onUpdateProfile).toHaveBeenCalledWith('Dela Cruz', 'det-3')
    expect(host.querySelector('form.profile-edit-panel')).toBeNull()
    expect(host.querySelector('.profile-saved-pill')?.textContent).toContain('Saved')
  })
})
