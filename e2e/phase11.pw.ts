import { expect, test } from '@playwright/test'

test('Phase 11: ? shortcuts sheet, Binondo bonus differences, Career Rank, and Case Archive replay', async ({
  page,
}) => {
  test.setTimeout(120_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')

  const button = (name: string | RegExp) =>
    page.getByRole('button', { name, exact: typeof name === 'string' })
  const press = (name: string | RegExp) => button(name).click()
  const card = (name: string) =>
    page.locator('.location-card').filter({ has: page.getByRole('heading', { name, exact: true }) })
  const bonusCard = (name: string) =>
    page.locator('.bonus-card').filter({ has: page.getByRole('heading', { name, exact: true }) })

  async function searchAndCheckRibbons() {
    await expect(page.getByText('Loading scene…')).toHaveCount(0)
    for (let i = 0; i < 9; i++) {
      await expect(page.locator('.count')).toHaveText(i + ' / 9')
      await page
        .getByRole('button', { name: /^Inspect / })
        .first()
        .press('Enter')
    }
    await expect(page.getByRole('heading', { name: 'Scene searched' })).toBeVisible()
    await expect(page.locator('.ribbon-pill', { hasText: 'Clean Sweep' })).toBeVisible()
    await expect(page.locator('.ribbon-pill', { hasText: 'No-Hint Run' })).toBeVisible()
    await press('Investigation board')
  }

  // 1. Test ? keyboard shortcut sheet via both keyboard and topbar button.
  await press('Mute sounds')
  await page.keyboard.press('?')
  await expect(page.getByRole('heading', { name: 'Keyboard shortcuts' })).toBeVisible()
  await expect(page.getByText('Scene Search & Loupe')).toBeVisible()
  await page.keyboard.press('?')
  await expect(page.getByRole('heading', { name: 'Keyboard shortcuts' })).toHaveCount(0)

  await press('Settings')
  await press(/Keyboard shortcuts/)
  await expect(page.getByRole('heading', { name: 'Keyboard shortcuts' })).toBeVisible()
  await press('Got it')

  // 2. Start Case 01, clear terminal to earn ribbons, and verify Home Career Rank pill.
  await press('Start investigation')
  await press('Open case 01')
  await press('Search the terminal')
  await searchAndCheckRibbons()
  await press('Main menu')
  await expect(page.locator('.rank-pill-foot')).toHaveText('Probationary Detective')

  // 3. Open Case 02 Binondo, clear Chapter 1 scenes, and complete Stage 03 Spot the Differences.
  await press('Case files')
  await press(/Binondo · Kambal na Tala/)
  await expect(page.getByRole('heading', { name: 'Twin Ledger' })).toBeVisible()
  await press('Search the counter')
  await searchAndCheckRibbons()
  await press(/Open full case board/)

  await expect(
    bonusCard('Spot the Differences').getByRole('button', { name: 'Clear both chapter scenes' }),
  ).toBeDisabled()
  await card('Rear stockroom').getByRole('button', { name: 'Search scene', exact: true }).click()
  await searchAndCheckRibbons()

  await bonusCard('Spot the Differences').getByRole('button', { name: 'Play bonus' }).click()
  for (let i = 0; i < 6; i++) {
    await page
      .getByRole('button', { name: /^Inspect difference / })
      .first()
      .press('Enter')
  }
  await expect(page.getByText('Stage 03 · Bonus complete')).toBeVisible()
  await expect(page.getByText(/auto-supply counter differences logged/)).toBeVisible()
  await press('Investigation board')
  await expect(page.getByText(/Mastery 3 \/ 45 ★/)).toBeVisible()

  // 4. Verify Profile Career Rank, Case 02 tab, and Case Archive one-click replay launch.
  await press('Profile and medals')
  await expect(page.getByText('Detective Career Rank')).toBeVisible()
  await expect(page.getByText(/4 \/ 180 ★ \(Case 01: 1\/45 · Case 02: 3\/45/)).toBeVisible()

  await page.getByRole('tab', { name: 'Case 02 · Binondo' }).click()
  await expect(page.getByText('Binondo Ledger Commendation')).toBeVisible()
  await expect(page.getByText('Case 02 · Nine-stage record')).toBeVisible()

  await page.getByRole('tab', { name: 'Case Archive' }).click()
  await expect(page.getByText(/ribbons earned/)).toBeVisible()
  expect(await page.locator('.ribbon-chip.earned').count()).toBeGreaterThanOrEqual(6)

  await press('Replay challenge Auto supply counter')
  await expect(page.getByText('Loading scene…')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Auto supply counter' })).toBeVisible()
  expect(errors).toEqual([])
})
