import { expect, test } from '@playwright/test'

test('Phase 19: Newsreader serif voice, per-district themes, Chapter 2 Noir banner, and icon-backed status pills', async ({
  page,
}) => {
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

  // 1. Verify Quiapo district signature + Newsreader editorial serif font on Case Opening title & quote.
  await press('Mute sounds')
  await press('Start investigation')
  const quiapoView = page.locator('.case-view[data-district="quiapo"]')
  await expect(quiapoView).toBeVisible()

  const typeCheck = await page.evaluate(() => {
    const h2 = document.querySelector('.body h2')!
    const quote = document.querySelector('blockquote')!
    const view = document.querySelector('.case-view')!
    return {
      h2Font: getComputedStyle(h2).fontFamily,
      quoteFont: getComputedStyle(quote).fontFamily,
      district: getComputedStyle(view).getPropertyValue('--district').trim(),
    }
  })
  expect(typeCheck.h2Font).toContain('Newsreader')
  expect(typeCheck.quoteFont).toContain('Newsreader')
  expect(typeCheck.district).toBe('#ffcb38')

  // 2. Complete Case 01 Chapter 1 to trigger the Chapter 2 Noir Milestone Banner ("The Alibi").
  await press('Search the terminal')
  await clearNine()
  await press(/Examine log/)
  await press(/TVN 642/)
  await press('Ask about the jeep')
  await press('Compare with the log')
  await press('Continue investigation')

  await press('Continue: Search driver’s cab')
  await clearNine()
  await press('Continue: Check pink receipt')
  await press('Snap crease into alignment')
  await press('Matching serial number and order')

  const banner = page.locator('.chapter-banner.is-chapter')
  await expect(banner).toBeVisible()
  await expect(banner).toContainText('Chapter 2 unlocked')
  await expect(banner).toContainText('The Alibi')

  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflowX).toBeLessThanOrEqual(1)

  // Click-to-skip dismisses banner cleanly.
  await banner.click()
  await expect(banner).toHaveCount(0)

  // 3. Verify colorblind-safe SVG icon on Suspect corkboard stamp + live Case Pocketbook sync.
  await press(/Open full case board/)
  await expect(page.locator('.story-step[aria-current="step"]')).toHaveCount(1)
  await page.getByRole('tab', { name: 'Suspects' }).click()
  const coraGroup = page.getByRole('group', { name: 'Mark status for Cora Lim' })
  await coraGroup.getByRole('button', { name: 'Prime suspect', exact: true }).click()
  await expect(page.locator('.suspect-stamp.stamp-prime svg').first()).toBeVisible()

  await press('Field notes')
  await page.getByRole('tab', { name: /Clues & Suspects/ }).click()
  await expect(page.locator('.pocketbook-suspect .suspect-stamp.stamp-prime svg')).toBeVisible()
  await press('Close notebook')

  // 4. Verify Binondo, Intramuros & Tondo district color tokens on Case files navigation.
  const checks: readonly [string | RegExp, string, string][] = [
    [/Binondo · Kambal na Tala/, 'binondo', '#ff9c54'],
    [/Intramuros · Selyo ng Lungsod/, 'intramuros', '#e2c179'],
    ['Map pin Tondo (Case 04 · Huling Pantalan)', 'tondo', '#6bd7e2'],
  ]
  for (const [target, slug, expectedColor] of checks) {
    await press('Main menu')
    await press('Case files')
    await press(target)
    const view = page.locator(`.case-view[data-district="${slug}"]`)
    await expect(view).toBeVisible()
    const color = await view.evaluate((el) => getComputedStyle(el).getPropertyValue('--district').trim())
    expect(color).toBe(expectedColor)
  }

  expect(errors).toEqual([])
})
