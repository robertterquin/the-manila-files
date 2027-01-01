import { expect, test } from '@playwright/test'

test('Phase 18: zero-wall start, Profile badge edit, search progress/cue, and mid-interview Case Pocketbook peek', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  const button = (name: string | RegExp) =>
    page.getByRole('button', { name, exact: typeof name === 'string' })
  const press = (name: string | RegExp) => button(name).click()

  // 1. Zero-friction start: Start investigation lands directly on Case 01 opening.
  await press('Mute sounds')
  await press('Start investigation')
  await expect(button('Search the terminal')).toBeVisible()

  // 2. Customize detective surname & badge inline inside Profile modal.
  await press('Profile and medals')
  await press('Edit badge')
  await page.getByLabel('Detective’s surname').fill('Dela Cruz')
  await page.getByRole('radio', { name: /M-19/ }).click()
  await press('Save detective badge')
  await expect(page.locator('.profile-saved-pill')).toContainText('Saved')
  await expect(page.getByRole('heading', { name: 'Det. Dela Cruz' })).toBeVisible()
  await expect(page.locator('.profile-badge')).toContainText('M-19')
  await press('Done')

  // 3. Search HUD progress bar + one-time free preview micro-cue.
  await press('Search the terminal')
  await expect(page.getByText('Loading scene…')).toHaveCount(0)

  const progress = page.locator('.tray-progress-fill')
  await expect(progress).toHaveAttribute('style', /width:\s*0%/)

  const viewportHeight = page.viewportSize()?.height ?? 768
  if (viewportHeight > 460) {
    await expect(page.locator('.tray-preview-cue')).toBeVisible()
  }

  // Previewing an item opens close-up detail and permanently dismisses the preview cue.
  await page.locator('.objects button').first().click()
  await expect(page.locator('.detail')).toBeVisible()
  await expect(page.locator('.tray-preview-cue')).toHaveCount(0)

  for (let i = 0; i < 9; i++) {
    await page
      .getByRole('button', { name: /^Inspect / })
      .first()
      .press('Enter')
    if (i === 2) {
      await expect(progress).toHaveAttribute('style', /width:\s*33\.3/)
    }
  }
  await expect(page.getByRole('heading', { name: 'Scene searched' })).toBeVisible()

  // 4. Advance directly to Dispatch Log -> Rudy interview and peek at 2-tab Case Pocketbook mid-interview.
  await press(/Examine log/)
  await press(/TVN 642/)
  await expect(page.getByRole('heading', { name: 'Rudy Santos' })).toBeVisible()

  await press('Field notes')
  await expect(page.getByRole('heading', { name: 'Detective’s field notes' })).toBeVisible()

  // Switch to Clues & Suspects tab and confirm live unlocked clue + suspect roster.
  await page.getByRole('tab', { name: /Clues & Suspects/ }).click()
  await expect(page.locator('.pocketbook-clues')).toContainText('Dispatch log')
  await expect(page.locator('.pocketbook-clues')).toContainText('TVN 642')
  await expect(page.locator('.pocketbook-suspects')).toContainText('Rudy Santos')
  await expect(page.locator('.pocketbook-suspects')).toContainText('Cora Lim')

  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflowX).toBeLessThanOrEqual(1)

  // Switch back to Scratchpad, jot a quick clue, see confirmation badge, and close without losing interview screen.
  await page.getByRole('tab', { name: /Scratchpad/ }).click()
  await press(/TVN 642 left at 12:08 AM/)
  await expect(page.locator('.notes-jotted')).toContainText('Added')
  await expect(page.locator('.notes-pad')).toHaveValue(/TVN 642 left at 12:08 AM/)
  await press('Close notebook')

  await expect(page.getByRole('heading', { name: 'Rudy Santos' })).toBeVisible()
  expect(errors).toEqual([])
})
