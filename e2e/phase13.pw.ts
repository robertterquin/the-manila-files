import { expect, test } from '@playwright/test'

test('Phase 13: Daily Manila Dispatch, interactive District Map, Syndicate Web, Case 03 abandon guard & multi-case backup', async ({
  page,
}) => {
  test.setTimeout(120_000)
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
  }

  // 1. Launch Daily Manila Dispatch straight from Home, test + / 0 zoom shortcuts, clear 9 targets -> GOLD medal.
  await press('Mute sounds')
  await press(/Daily Dispatch #/)
  await expect(page.getByText('Loading scene…')).toHaveCount(0)
  await page.keyboard.press('+')
  await expect(page.locator('.zoom-readout')).toHaveText('1.5×')
  await page.keyboard.press('0')
  await expect(page.locator('.zoom-readout')).toHaveText('1.0×')

  await clearNine()
  await expect(page.getByRole('heading', { name: 'Dispatch complete' })).toBeVisible()
  await expect(page.getByText('GOLD MEDAL')).toBeVisible()
  await expect(page.getByText('Current streak: 1')).toBeVisible()
  await press('Copy dispatch card')
  await expect(page.getByRole('button', { name: 'Copied dispatch card' })).toBeVisible()
  await press('Return to main menu')
  await expect(page.getByRole('button', { name: /GOLD · 1d/ })).toBeVisible()

  // 2. Open interactive SVG Manila District Map, click Intramuros map pin, test Case 03 abandon-search guard.
  await press('Case files')
  await expect(page.locator('.manila-cartography')).toBeVisible()
  await expect(page.locator('.map-pin')).toHaveCount(4)
  await press('Map pin Intramuros (Case 03 · Selyo ng Lungsod)')
  await press('Open case 03')
  await press('Search the permits counter')
  await clearNine()
  await expect(page.getByRole('heading', { name: 'Scene searched' })).toBeVisible()
  await press('Investigation board')
  await press(/Open full case board/)

  // Enter Back printshop, open Pause, test Case 03 Leave to case board (abandon-search guard).
  await page
    .locator('.location-card')
    .filter({ has: page.getByRole('heading', { name: 'Back printshop', exact: true }) })
    .getByRole('button', { name: 'Search scene', exact: true })
    .click()
  await expect(page.getByText('Loading scene…')).toHaveCount(0)
  await press('Pause')
  await press('Leave to case board')
  await expect(page.getByRole('heading', { name: 'Leave current search?' })).toBeVisible()
  await press('Return to case board')
  await expect(page.getByRole('heading', { name: 'Investigation board' })).toBeVisible()

  // 3. Start Case 01, open Profile -> Syndicate Red-String Board, and inspect Account multi-case summary.
  await press('Main menu')
  await press('Case files')
  await press('Map pin Quiapo (Case 01 · Huling Biyahe)')
  await press('Open case 01')
  await press('Search the terminal')
  await clearNine()
  await press('Investigation board')

  await press('Profile and medals')
  await page.getByRole('tab', { name: 'Syndicate Web' }).click()
  await expect(page.getByText('Manila Syndicate Board')).toBeVisible()
  await expect(page.getByText('0 / 6 leads pinned')).toBeVisible()
  await press('Quiapo Garage Cashier (locked)')
  await expect(page.locator('.syndicate-detail')).toContainText('CLASSIFIED')

  // Jump to multi-case backup panel from Profile and confirm Season 01 summary.
  await press(/Manage save backups/)
  await expect(page.getByText(/Season 01 stars/)).toBeVisible()
  await expect(page.getByText(/ribbons saved locally/)).toBeVisible()
  expect(errors).toEqual([])
})
