import { expect, test } from '@playwright/test'

test('Phase 20: Option A 2+1 Exhibit Audit Desk, aligned pair, Verified vs Forged states, and 2-step state preservation', async ({
  page,
}) => {
  test.setTimeout(90_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  const button = (name: string | RegExp) =>
    page.getByRole('button', { name, exact: typeof name === 'string' })
  const press = (name: string | RegExp) => button(name).click()

  async function clearNine() {
    await expect(page.getByText('Loading scene…')).toHaveCount(0)
    for (let i = 0; i < 9; i++) {
      await page
        .getByRole('button', { name: /^Inspect / })
        .first()
        .press('Enter')
    }
    await expect(page.getByRole('heading', { name: 'Scene searched' })).toBeVisible()
  }

  // Navigate to Case 04 Tondo -> Pier 14 gatehouse -> Customs Bay 7 -> Audit waybill W-714 & interview Cardo.
  await press('Mute sounds')
  await press('Case files')
  await press(/Tondo · Huling Pantalan/)
  await press('Search Pier 14 gatehouse')
  await clearNine()
  await press('Investigation board')
  await press(/Open full case board/)

  const bay7 = page
    .locator('.location-card')
    .filter({ has: page.getByRole('heading', { name: 'Customs Bay 7', exact: true }) })
  await bay7.getByRole('button', { name: 'Search scene', exact: true }).click()
  await clearNine()
  await press('Investigation board')
  await press(/Audit waybill W-714 & interview Cardo/)

  // 1. Step 1 is active; Step 2 (Cardo interview + Case Finding) is hidden.
  const step1Tab = page.getByRole('tab', { name: /Compare gate passes/ })
  const step2Tab = page.getByRole('tab', { name: /Question Cardo & answer/ })
  await expect(step1Tab).toHaveAttribute('aria-selected', 'true')
  await expect(step2Tab).toHaveAttribute('aria-selected', 'false')
  await expect(page.getByRole('button', { name: 'Ask about flatbed truck NCB-814 at 1:52 AM' })).toBeHidden()

  // 2. Verify 2+1 geometry: top prompt above pair, side-by-side aligned cards on wide viewports, intel bar below, zero X overflow.
  const geometry = await page.evaluate(() => {
    const prompt = document.querySelector('.audit-top-prompt')?.getBoundingClientRect()
    const cards = Array.from(document.querySelectorAll('.audit-pair-grid .paper-exhibit')).map(
      (el) => el.getBoundingClientRect(),
    )
    const intel = document.querySelector('.paper-intel-bar')?.getBoundingClientRect()
    const foot = document.querySelector('.paper-source-foot')
    return {
      width: window.innerWidth,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      promptAbovePair: Boolean(prompt && cards[0] && prompt.bottom <= cards[0].top + 2),
      pairTopDiff: cards.length >= 2 ? Math.abs(cards[0].top - cards[1].top) : -1,
      intelBelowPair: Boolean(
        intel && cards.length >= 2 && intel.top >= Math.max(cards[0].bottom, cards[1].bottom) - 2,
      ),
      footColor: foot ? getComputedStyle(foot).color : '',
    }
  })
  expect(geometry.overflowX).toBeLessThanOrEqual(1)
  expect(geometry.promptAbovePair).toBe(true)
  expect(geometry.intelBelowPair).toBe(true)
  expect(geometry.footColor).toBe('rgb(74, 69, 58)')
  if (geometry.width > 720) {
    expect(geometry.pairTopDiff).toBeLessThanOrEqual(1)
  }

  // 3. Click stamps to trigger distinct Verified (green), Forged (crimson), and Match (amber) badges + Next CTA.
  await press(/PPA Seal #14/)
  await press(/Intramuros Die #09/)
  await press(/Die #09 is unauthorized/)
  await expect(page.locator('.stamp-state-tag.is-verified')).toContainText('Verified')
  await expect(page.locator('.stamp-state-tag.is-flagged')).toContainText('Forged')
  await expect(page.locator('.stamp-state-tag.is-alert')).toContainText('Match')

  // 4. Advance to Step 2 via Next CTA; verify green peek bar, done checkmark icon, Cardo's interview, and Case Finding.
  await press(/Next: Question Cardo/)
  await expect(step2Tab).toHaveAttribute('aria-selected', 'true')
  await expect(step1Tab.locator('.audit-step-num svg')).toBeVisible()
  await expect(page.locator('.audit-peek-bar.is-verified')).toContainText('Step 1 verified:')
  await expect(page.getByRole('button', { name: 'Ask about flatbed truck NCB-814 at 1:52 AM' })).toBeVisible()

  // 5. Peek back to Step 1 and verify linked selections stayed intact in memory.
  await press(/View papers/)
  await expect(step1Tab).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('.audit-top-prompt.is-linked')).toBeVisible()
  await expect(page.locator('.stamp-state-tag.is-flagged')).toContainText('Forged')
  expect(errors).toEqual([])
})
