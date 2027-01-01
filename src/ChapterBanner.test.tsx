// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import {
  ChapterBanner,
  resetMilestoneMemory,
  useMilestoneBanner,
  type MilestoneSpec,
} from './ChapterBanner'
import { SuspectStamp } from './CaseBoardViews'

function BannerHarness({ milestones, still = false }: { milestones: MilestoneSpec[]; still?: boolean }) {
  const { milestone, dismissMilestone } = useMilestoneBanner('test-case', milestones, {
    soundOn: false,
    still,
  })
  return <ChapterBanner milestone={milestone} onDismiss={dismissMilestone} />
}

describe('ChapterBanner and accessible status pills', () => {
  let host: HTMLDivElement
  let root: Root

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    resetMilestoneMemory()
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    host.remove()
    resetMilestoneMemory()
    vi.unstubAllGlobals()
  })

  test('ignores already-unlocked baseline milestones, triggers on newly unlocked beat, and supports click-to-skip', async () => {
    const base: MilestoneSpec[] = [
      {
        id: 'm-ch2',
        unlocked: true,
        tag: 'Chapter 2 unlocked',
        title: 'The Alibi',
        subtitle: 'Already unlocked on load.',
        kind: 'chapter',
      },
      {
        id: 'm-lab',
        unlocked: false,
        tag: 'Lab Report ML-25-0118',
        title: 'Forensic Findings Ready',
        subtitle: 'Dr. Ana Soriano completed the report.',
        kind: 'lab',
      },
    ]

    await act(async () => {
      root.render(<BannerHarness milestones={base} />)
    })
    expect(host.querySelector('.chapter-banner')).toBeNull()

    const unlockedLab = base.map((m) => (m.id === 'm-lab' ? { ...m, unlocked: true } : m))
    await act(async () => {
      root.render(<BannerHarness milestones={unlockedLab} />)
    })

    const banner = host.querySelector<HTMLElement>('.chapter-banner.is-lab')
    expect(banner).not.toBeNull()
    expect(banner?.textContent).toContain('Lab Report ML-25-0118')
    expect(banner?.textContent).toContain('Forensic Findings Ready')

    await act(async () => {
      banner!.click()
    })
    expect(host.querySelector('.chapter-banner')).toBeNull()
  })

  test('resets milestone memory when all milestones return to locked on fresh game restart', async () => {
    const locked: MilestoneSpec[] = [
      {
        id: 'm-ch2',
        unlocked: false,
        tag: 'Chapter 2 unlocked',
        title: 'Estero Trail',
        subtitle: 'Head to Ate Sally’s panciteria.',
        kind: 'chapter',
      },
    ]
    const unlocked = [{ ...locked[0], unlocked: true }]

    await act(async () => {
      root.render(<BannerHarness milestones={locked} still />)
    })
    await act(async () => {
      root.render(<BannerHarness milestones={unlocked} still />)
    })
    expect(host.querySelector('.chapter-banner')).not.toBeNull()

    await act(async () => {
      host.querySelector<HTMLButtonElement>('.chapter-banner-close')!.click()
    })
    expect(host.querySelector('.chapter-banner')).toBeNull()

    // Erase/restart resets all milestones to locked, allowing fresh replay celebration.
    await act(async () => {
      root.render(<BannerHarness milestones={locked} still />)
    })
    await act(async () => {
      root.render(<BannerHarness milestones={unlocked} still />)
    })
    expect(host.querySelector('.chapter-banner')?.textContent).toContain('Estero Trail')
  })

  test('SuspectStamp pairs icons with accessible text across full and compact variants', async () => {
    await act(async () => {
      root.render(
        <div>
          <SuspectStamp tag="prime" />
          <SuspectStamp tag="watch" />
          <SuspectStamp tag="cleared" />
          <SuspectStamp tag="prime" compact />
          <SuspectStamp tag="watch" compact />
          <SuspectStamp tag="cleared" compact />
        </div>,
      )
    })

    const stamps = host.querySelectorAll('.suspect-stamp')
    expect(stamps).toHaveLength(6)
    stamps.forEach((stamp) => {
      expect(stamp.querySelector('svg')).not.toBeNull()
    })
    expect(host.textContent).toContain('Prime suspect')
    expect(host.textContent).toContain('Watching')
    expect(host.textContent).toContain('Cleared')
    expect(host.textContent).toContain('PRIME')
    expect(host.textContent).toContain('WATCH')
    expect(host.textContent).toContain('CLEARED')
  })
})
