import { expect, test } from '@playwright/test'

test('Phase 15: Home 3-step guide, Start Here cue, one-click Next Lead flow, Ask Det. Lia hint & 3-step accusation', async ({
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
    await expect(page.getByRole('heading', { name: 'Scene searched' })).toBeVisible()
    await press('Investigation board')
  }

  // 1. Verify calm Home 3-step quick guide and Start Here badge on Case files drawer.
  await press('Mute sounds')
  await expect(page.locator('.home-guide')).toContainText('Search scenes')
  await expect(page.locator('.home-guide')).toContainText('Name the culprit')
  await press('Case files')
  await expect(page.locator('.story-order-note')).toContainText('Case 01 → 02 → 03 → 04')
  await expect(page.locator('.folder-rec-badge')).toHaveText('Start here')

  // 2. Open Case 01, search terminal, then follow ONLY the Next Lead Hero CTA through Chapter 1.
  await press(/Quiapo · Huling Biyahe/)
  await press('Open case 01')
  await press('Search the terminal')
  await clearNine()

  await expect(page.locator('.story-strip')).toBeVisible()
  await expect(page.locator('.story-focus-card')).toBeVisible()
  await press('Continue: Check dispatch log')

  // Test Ask Det. Lia hint on Dispatch Log screen.
  await press('Stuck? Ask Det. Lia for a hint')
  await expect(page.locator('.lia-hint-card')).toContainText('TVN 642')
  await press(/TVN 642/)
  await press('Ask about the jeep')
  await press('Compare with the log')
  await press('Continue investigation')

  // Story Focus card now automatically points to searching Nestor's cab!
  await press('Continue: Search driver’s cab')
  await clearNine()

  // Story Focus card now points directly to matching the pink receipt!
  await press('Continue: Check pink receipt')
  await press('Stuck? Ask Det. Lia for a hint')
  await expect(page.locator('.lia-hint-card')).toContainText('013764')
  await press('Snap crease into alignment')
  await press('Matching serial number and order')

  // Chapter 1 is now marked done on StoryProgressStrip and Chapter 2 becomes active!
  await expect(page.locator('.story-step.is-done')).toHaveCount(1)
  await expect(page.locator('.story-focus-cta')).toHaveText(/Continue: Search pares stall/)
  expect(errors).toEqual([])
})
