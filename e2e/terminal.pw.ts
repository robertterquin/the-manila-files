import { expect, test } from '@playwright/test'
import { center, first, targets } from '../src/case/terminal'

test('a fresh guest can reopen the terminal, the paid log and the report', async ({
  context,
  hasTouch,
}) => {
  const errors: string[] = []
  let page = await context.newPage()
  async function open() {
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto('/')
  }
  async function press(name: string | RegExp) {
    const button = page.getByRole('button', { name, exact: typeof name === 'string' })
    if (hasTouch) await button.tap()
    else await button.click()
  }
  async function resume() {
    await page.close()
    page = await context.newPage()
    await open()
    await expect(page.getByText(/Det\. Ramos/)).toBeVisible()
    await press('Continue')
  }
  await open()
  await press('Mute sounds')
  await press('Start investigation')
  await page.getByLabel('Detective’s surname').fill('Ramos')
  await press('Open case 01')
  await press('Search the terminal')
  for (const [i, id] of first.entries()) {
    if (i === 2) await resume()
    await expect(page.locator('.count')).toHaveText(i + ' / 9')
    await expect(page.getByText('Loading scene…')).toHaveCount(0)
    const label = targets[id][0]
    await expect(page.locator('.objects').getByText(label, { exact: true })).toBeInViewport({
      ratio: 0.95,
    })
    // Scroll the picture if needed. Score only via the photo, never via the keyboard shortcut.
    await page.getByRole('button', { name: 'Inspect ' + label }).scrollIntoViewIfNeeded()
    const box = await page.locator('.frame img').boundingBox()
    if (!box) throw new Error('Search photograph is missing')
    const pt = center(id)
    const x = box.x + box.width * pt.x
    const y = box.y + box.height * pt.y
    if (hasTouch) await page.touchscreen.tap(x, y)
    else await page.mouse.click(x, y)
  }
  await expect(page.locator('.stars')).toHaveText('1')
  await press(/Examine log/)
  await expect(page.locator('.stars')).toHaveText('0')
  await press(/TVN 418/)
  await expect(page.getByRole('status')).toContainText('Different plate')
  await resume()
  await expect(page.locator('.stars')).toHaveText('0')
  await press(/TVN 642/)
  await press('Ask about Nestor')
  await press('Ask who kept the log')
  await press('Ask about the jeep')
  await resume()
  await expect(page.getByText(/It stayed parked after ten/)).toBeInViewport()
  await expect(page.getByRole('button', { name: 'Ask about the jeep' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('.stars')).toHaveText('0')
  await press('Compare with the log')
  await expect(page.getByRole('heading', { name: 'A contradiction' })).toBeVisible()
  await resume()
  await expect(page.getByText(/No driver is named/)).toBeVisible()
  await press('Review interview')
  await expect(page.locator('.stars')).toHaveText('0')
  expect(errors).toEqual([])
})
