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
  GuidedFindings,
  LiaHintToggle,
  NextLeadHero,
  StoryProgressStrip,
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

  test('computes valid next leads across all four Season 01 cases from opening to closure', () => {
    const c1 = { ...start('Cruz'), score: 25000 }
    expect(quiapoNextLead(c1).kind).toBe('lead')
    expect(quiapoNextLead({ ...c1, closed: true }).kind).toBe('ending')

    const c2 = { ...startBinondo('Cruz', q), stage: 'hub' as const, sceneScores: { storefront: 25000 } }
    expect(binondoNextLead(c2)).toMatchObject({ kind: 'search', scene: 'stockroom' })
    expect(binondoNextLead({ ...c2, closed: true }).kind).toBe('ending')

    const c3 = {
      ...startIntramuros('Cruz', q),
      stage: 'hub' as const,
      sceneScores: { records: 25000 },
    }
    expect(intramurosNextLead(c3)).toMatchObject({ kind: 'search', scene: 'press' })
    expect(intramurosNextLead({ ...c3, closed: true }).kind).toBe('ending')

    const c4 = {
      ...startTondo('Cruz', q),
      stage: 'hub' as const,
      sceneScores: { piergate: 25000 },
    }
    expect(tondoNextLead(c4)).toMatchObject({ kind: 'search', scene: 'warehouse' })
    expect(tondoNextLead({ ...c4, closed: true }).kind).toBe('ending')
  })
})
