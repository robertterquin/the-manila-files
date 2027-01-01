import { expect, test } from '@playwright/test'

test('Phase 16 layout: zero overflow, aligned District/Suspect/Profile baselines, and compact locked cards', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))

  await page.goto('/')

  // 1. Home: 3-step guide matches Start investigation width cleanly with zero horizontal overflow.
  const homeCheck = await page.evaluate(() => {
    const guide = document.querySelector('.home-guide')?.getBoundingClientRect()
    const start = document.querySelector('.menu-start')?.getBoundingClientRect()
    return {
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      widthDiff: guide && start ? Math.abs(guide.width - start.width) : 999,
      leftDiff: guide && start ? Math.abs(guide.left - start.left) : 999,
    }
  })
  expect(homeCheck.overflowX).toBeLessThanOrEqual(1)
  expect(homeCheck.widthDiff).toBeLessThanOrEqual(2)
  expect(homeCheck.leftDiff).toBeLessThanOrEqual(2)

  // 2. Districts modal: folder star counters stay inline on a single row with status text.
  await page.getByRole('button', { name: 'Case files' }).click()
  const folderCheck = await page.evaluate(() => {
    const stars = [...document.querySelectorAll('.folder-stars')]
    return stars.map((el) => {
      const r = el.getBoundingClientRect()
      const svg = el.querySelector('svg')?.getBoundingClientRect()
      return {
        height: r.height,
        sameRowAsIcon: svg ? Math.abs(svg.top + svg.height / 2 - (r.top + r.height / 2)) : 99,
      }
    })
  })
  expect(folderCheck.length).toBeGreaterThanOrEqual(4)
  for (const f of folderCheck) {
    expect(f.height).toBeLessThanOrEqual(26)
    expect(f.sameRowAsIcon).toBeLessThanOrEqual(4)
  }
  await page.getByRole('button', { name: 'Close' }).click()

  // 3. Daily Dispatch: zero horizontal overflow in HUD and Hint button stays inside viewport.
  await page.getByRole('button', { name: /Daily Dispatch/i }).click()
  await expect(page.getByRole('region', { name: 'Daily Manila Dispatch search' })).toBeVisible()
  const dailyCheck = await page.evaluate(() => {
    const vw = window.innerWidth
    const hint = document.querySelector('.tray .hint')?.getBoundingClientRect()
    const stats = document.querySelector('.daily-bar .stats')?.getBoundingClientRect()
    const objs = [...document.querySelectorAll('.objects button')]
    return {
      overflowX: document.documentElement.scrollWidth - vw,
      hintRightOver: hint ? hint.right - vw : 999,
      statsRightOver: stats ? stats.right - vw : 999,
      hasWideClassOnWideViewport: vw >= 1024 ? !!document.querySelector('.objects.wide') : true,
      objectCount: objs.length,
    }
  })
  expect(dailyCheck.overflowX).toBeLessThanOrEqual(1)
  expect(dailyCheck.hintRightOver).toBeLessThanOrEqual(1)
  expect(dailyCheck.statsRightOver).toBeLessThanOrEqual(1)
  expect(dailyCheck.hasWideClassOnWideViewport).toBe(true)
  expect(dailyCheck.objectCount).toBeGreaterThanOrEqual(4)

  // 4. Seed mid-case Case 01 hub state to verify compact locked cards, Suspects baseline, and Profile layout.
  await page.evaluate(() => {
    const file = {
      name: 'Cruz',
      stage: 'hub',
      round: {
        queue: [],
        found: ['umbrella', 'clock', 'plate', 'scissors', 'cat', 'radio', 'slipper', 'rosary', 'log'],
        points: 52000,
        elapsed: 32,
        hints: 3,
        hintsSpent: 0,
        streak: 5,
        misses: 0,
        frozenUntil: 0,
        recentMisses: [],
      },
      score: 52000,
      best: 52000,
      unlocked: true,
      heard: [0, 1, 2],
      matched: true,
      scene: 'terminal',
      sceneScores: { cab: 52000, counter: 52000 },
      sceneBest: { cab: 52000, counter: 52000 },
      paid: ['receipt', 'tess'],
      solved: ['receipt'],
      pinned: ['Dispatch log'],
    }
    localStorage.setItem('manila-files:pilot:v1', JSON.stringify(file))
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByRole('heading', { name: 'Investigation board' })).toBeVisible()
  await expect(page.locator('.story-focus-card')).toBeVisible()
  await page.getByRole('button', { name: /Open full case board/ }).click()

  // Locked bonus cards remain compact (do not stretch to match unlocked 300px+ cards).
  const bonusHeights = await page.evaluate(() => {
    const unlocked = document.querySelector('.bonus-card:not(.is-locked)')?.getBoundingClientRect().height ?? 0
    const locked = document.querySelector('.bonus-card.is-locked')?.getBoundingClientRect().height ?? 0
    const cta = document.querySelector('.next-lead-cta')
    const ctaClip = cta ? cta.scrollWidth - cta.clientWidth : 999
    return { unlocked, locked, ctaClip }
  })
  expect(bonusHeights.locked).toBeGreaterThan(60)
  expect(bonusHeights.locked).toBeLessThan(bonusHeights.unlocked - 80)
  expect(bonusHeights.ctaClip).toBeLessThanOrEqual(2)

  // Suspects Board: all tag bars on the same row share bottom baseline with zero clipped buttons.
  await page.getByRole('tab', { name: 'Suspects' }).click()
  const suspectCheck = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('.suspect-card')].map((card) => {
      const r = card.getBoundingClientRect()
      const bar = card.querySelector('.suspect-tag-bar')?.getBoundingClientRect()
      return { top: Math.round(r.top), barBottom: bar ? Math.round(bar.bottom) : 0 }
    })
    const sameTop = cards.filter((c) => Math.abs(c.top - cards[0].top) < 8)
    const barDiff =
      sameTop.length > 1
        ? Math.max(...sameTop.map((c) => c.barBottom)) - Math.min(...sameTop.map((c) => c.barBottom))
        : 0
    const maxClip = Math.max(
      0,
      ...[...document.querySelectorAll('.stag-btn')].map((b) => b.scrollWidth - b.clientWidth),
    )
    return { barDiff, maxClip }
  })
  expect(suspectCheck.barDiff).toBeLessThanOrEqual(2)
  expect(suspectCheck.maxClip).toBeLessThanOrEqual(2)

  // Profile modal: stacked stat labels (not colliding inline) and equal-height tabs.
  await page.getByRole('button', { name: 'Profile and medals' }).click()
  const profileCheck = await page.evaluate(() => {
    const statBlocks = [...document.querySelectorAll('.profile-totals > div')]
    const stackedCleanly = statBlocks.every((div) => {
      const lbl = div.querySelector('small')?.getBoundingClientRect()
      const val = div.querySelector('strong')?.getBoundingClientRect()
      return Boolean(lbl && val && val.top >= lbl.bottom - 1)
    })
    const tabHeights = [...document.querySelectorAll('.profile-tab')].map((t) =>
      Math.round(t.getBoundingClientRect().height),
    )
    const tabHeightVariance = Math.max(...tabHeights) - Math.min(...tabHeights)
    return { stackedCleanly, tabHeightVariance }
  })
  expect(profileCheck.stackedCleanly).toBe(true)
  expect(profileCheck.tabHeightVariance).toBeLessThanOrEqual(2)

  expect(errors).toEqual([])
})
