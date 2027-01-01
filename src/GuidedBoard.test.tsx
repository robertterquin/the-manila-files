// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { startBinondo } from './case/binondo'
import {
  binondoNextLead,
  intramurosNextLead,
  quiapoAccuseGroups,
  quiapoNextLead,
  quiapoStorySteps,
  tondoNextLead,
} from './case/guided'
import { startIntramuros } from './case/intramuros'
import { start } from './case/investigation'
import { startTondo } from './case/tondo'
import {
  boardModeKey,
  FullBoardBar,
  GuidedFindings,
  LiaHintToggle,
  NextLeadHero,
  StoryFocusCard,
  StoryProgressStrip,
  useBoardMode,
} from './GuidedBoard'

const q = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']

describe('Guided Detective UX components and next-lead engine', () => {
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

  test('renders StoryProgressStrip, NextLeadHero, free LiaHintToggle and 3-step GuidedFindings', async () => {
    const onNext = vi.fn()
    const onToggle = vi.fn()
    const f = { ...start('Cruz'), score: 25000 }

    await act(async () => {
      root.render(
        <div>
          <StoryProgressStrip steps={quiapoStorySteps(f)} />
          <NextLeadHero
            lead={{
              badge: 'Chapter 1 · Next lead',
              summary: 'Check the dispatch log.',
              cta: 'Continue: Check dispatch log',
              onAction: onNext,
            }}
          />
          <LiaHintToggle
            plainGoal="Fix the garage clock."
            hint="Tap minus four times until it reads -4 min."
          />
          <GuidedFindings
            groups={quiapoAccuseGroups}
            findings={['fare']}
            onToggle={onToggle}
          />
        </div>,
      )
    })

    expect(host.querySelectorAll('.story-step')).toHaveLength(4)
    expect(host.querySelector('.story-step.is-active')?.textContent).toContain('Midnight trip')

    await act(async () => {
      host.querySelector<HTMLButtonElement>('.next-lead-cta')!.click()
    })
    expect(onNext).toHaveBeenCalledTimes(1)

    expect(host.textContent).not.toContain('Tap minus four times')
    await act(async () => {
      host.querySelector<HTMLButtonElement>('.lia-hint-btn')!.click()
    })
    expect(host.textContent).toContain('Tap minus four times until it reads -4 min.')

    expect(host.querySelectorAll('.guided-group')).toHaveLength(3)
    expect(host.querySelectorAll('.guided-group.is-ready')).toHaveLength(1)
    expect(host.textContent).toContain('1/3 evidence points · 1/3 steps checked')

    const motiveCheck = Array.from(host.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'))[2]
    await act(async () => {
      motiveCheck.click()
    })
    expect(onToggle).toHaveBeenCalledWith('motive', true)
  })

  test('computes valid next leads with photos and story recaps across all four Season 01 cases', () => {
    const c1 = { ...start('Cruz'), score: 25000 }
    const l1 = quiapoNextLead(c1)
    expect(l1.kind).toBe('lead')
    expect(l1.photo).toMatch(/^\.\/art\/.+\.webp$/)
    expect(l1.recap.length).toBeGreaterThan(20)
    expect(quiapoNextLead({ ...c1, closed: true }).kind).toBe('ending')

    const c2 = { ...startBinondo('Cruz', q), stage: 'hub' as const, sceneScores: { storefront: 25000 } }
    const l2 = binondoNextLead(c2)
    expect(l2).toMatchObject({ kind: 'search', scene: 'stockroom' })
    expect(l2.photo).toBe('./art/stockroom.webp')
    expect(l2.recap.length).toBeGreaterThan(20)
    expect(binondoNextLead({ ...c2, closed: true }).kind).toBe('ending')

    const c3 = {
      ...startIntramuros('Cruz', q),
      stage: 'hub' as const,
      sceneScores: { records: 25000 },
    }
    const l3 = intramurosNextLead(c3)
    expect(l3).toMatchObject({ kind: 'search', scene: 'press' })
    expect(l3.photo).toBe('./art/press.webp')
    expect(l3.recap.length).toBeGreaterThan(20)
    expect(intramurosNextLead({ ...c3, closed: true }).kind).toBe('ending')

    const c4 = {
      ...startTondo('Cruz', q),
      stage: 'hub' as const,
      sceneScores: { piergate: 25000 },
    }
    const l4 = tondoNextLead(c4)
    expect(l4).toMatchObject({ kind: 'search', scene: 'warehouse' })
    expect(l4.photo).toBe('./art/warehouse.webp')
    expect(l4.recap.length).toBeGreaterThan(20)
    expect(tondoNextLead({ ...c4, closed: true }).kind).toBe('ending')
  })

  test('StoryFocusCard and useBoardMode default to story view and persist toggling to full board', async () => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v)
      },
      removeItem: (k: string) => {
        store.delete(k)
      },
    })
    const onNext = vi.fn()
    function Harness() {
      const [mode, setMode] = useBoardMode()
      return mode === 'story' ? (
        <StoryFocusCard
          lead={{
            badge: 'Chapter 2 · Search',
            title: 'Search the Back Shelf',
            location: 'Paresan ni Tess · Quiapo',
            photo: './art/shelf.webp',
            recap: 'Aling Tess confirmed Nestor ate across the street.',
            summary: 'Find the street camera remote.',
            cta: 'Continue: Search back shelf',
            onAction: onNext,
          }}
          onOpenFullBoard={() => setMode('full')}
        />
      ) : (
        <FullBoardBar onReturnStory={() => setMode('story')} />
      )
    }

    await act(async () => {
      root.render(<Harness />)
    })

    expect(host.querySelector('.story-focus-card')).not.toBeNull()
    expect(host.textContent).toContain('What we know so far')
    expect(host.textContent).toContain('Aling Tess confirmed Nestor ate across the street.')

    await act(async () => {
      host.querySelector<HTMLButtonElement>('.story-focus-cta')!.click()
    })
    expect(onNext).toHaveBeenCalledTimes(1)

    await act(async () => {
      host.querySelector<HTMLButtonElement>('.board-mode-toggle')!.click()
    })
    expect(store.get(boardModeKey)).toBe('full')
    expect(host.querySelector('.full-board-bar')).not.toBeNull()

    await act(async () => {
      host.querySelector<HTMLButtonElement>('.full-board-back')!.click()
    })
    expect(store.get(boardModeKey)).toBe('story')
    expect(host.querySelector('.story-focus-card')).not.toBeNull()
  })
})
