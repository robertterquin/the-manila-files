import { expect, test } from '@playwright/test'

test('Phase 17: streamlined Home bar, default Focused Story View, direct Results continuation, and calm interviews', async ({
  page,
}) => {
  test.setTimeout(120_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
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

  // 1. Streamlined Home top bar: 3 clean utility buttons on first visit (Save, Sound, Settings).
  expect(await page.locator('.topbar .icon').count()).toBe(3)
  await press('Mute sounds')
  await press('Settings')
  await expect(page.getByRole('button', { name: /Keyboard shortcuts/ })).toBeVisible()
  await press('Done')

  // 2. Start Case 01, search terminal, and land on calm Focused Story View (no 25-button grid).
  await press('Start investigation')
  await press('Open case 01')
  await press('Search the terminal')
  await clearNine()
  await press('Investigation board')

  await expect(page.locator('.story-focus-card')).toBeVisible()
  await expect(page.locator('.story-focus-recap')).toContainText('What we know so far')
  expect(await page.locator('.case-board .location-card').count()).toBe(0)
  expect(await page.locator('.case-board .bonus-card').count()).toBe(0)
  expect(await page.locator('.case-board .case-tab').count()).toBe(0)
  expect(await page.locator('.case-board button').count()).toBe(2)

  // Verify zero horizontal overflow in Story View.
  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflowX).toBeLessThanOrEqual(1)

  // 3. Toggle Full Board on, verify persistence across reload, then flip back to Simple Story View.
  await press(/Open full case board/)
  await expect(page.locator('.full-board-bar')).toBeVisible()
  expect(await page.locator('.case-board .location-card').count()).toBe(6)
  expect(await page.locator('.case-board .case-tab').count()).toBe(4)

  await page.reload()
  await press('Continue')
  await expect(page.locator('.full-board-bar')).toBeVisible()

  await press('Simple Story View')
  await expect(page.locator('.story-focus-card')).toBeVisible()
  expect(await page.locator('.case-board .location-card').count()).toBe(0)

  // 4. Follow Story View CTA into Dispatch Log -> Rudy -> verify collapsed PresentShelf!
  await press('Continue: Check dispatch log')
  await press(/TVN 642/)
  await expect(page.locator('.present-chip')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Show an exhibit/ })).toHaveAttribute(
    'aria-expanded',
    'false',
  )
  await press('Ask about the jeep')
  await press('Compare with the log')
  await press('Continue investigation')

  // 5. Search cab from Story View, then jump DIRECTLY from Scene Results to Check pink receipt!
  await press('Continue: Search driver’s cab')
  await clearNine()
  await expect(page.getByRole('button', { name: /Continue: Check pink receipt/ })).toBeVisible()
  await press(/Continue: Check pink receipt/)
  await expect(page.getByRole('heading', { name: 'Match the receipt' })).toBeVisible()

  expect(errors).toEqual([])
})
