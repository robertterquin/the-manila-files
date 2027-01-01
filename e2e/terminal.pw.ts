import { expect, test } from '@playwright/test'

// Points picked by sight in the 1,672 × 941 photograph, independent of the game's hit boxes.
const scene = [
  ['Umbrella', 585, 654],
  ['Wall clock', 1520, 143],
  ['License plate', 206, 555],
  ['Scissors', 1317, 467],
  ['Orange cat', 900, 391],
  ['Walkie-talkie', 1422, 545],
  ['Flip-flop', 736, 785],
  ['Rosary', 1348, 274],
  ['Dispatch log', 1189, 681],
] as const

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
  await press('Profile and medals')
  await press('Edit badge')
  await page.getByLabel('Detective’s surname').fill('Ramos')
  await press('Save detective badge')
  await press('Done')
  await press('Search the terminal')
  await press('Pause')
  const stopped = await page.locator('.stats span').innerText()
  await press('Settings')
  await press('Done')
  await press('How to play')
  await press('Got it')
  await expect(page.getByRole('heading', { name: 'Paused' })).toBeVisible()
  await expect(page.locator('.stats span')).toHaveText(stopped)
  await press('Resume')
  for (const [i, [label, u, v]] of scene.entries()) {
    if (i === 2) await resume()
    await expect(page.locator('.count')).toHaveText(i + ' / 9')
    await expect(page.getByText('Loading scene…')).toHaveCount(0)
    await expect(page.locator('.objects').getByText(label, { exact: true })).toBeInViewport({
      ratio: 0.95,
    })
    const photo = page.getByRole('img', { name: /Quiapo terminal/ })
    const point = async () => {
      const rect = await photo.boundingBox()
      if (!rect) throw new Error('Search photograph is missing')
      return { x: rect.x + (rect.width * u) / 1672, y: rect.y + (rect.height * v) / 941 }
    }
    const width = page.viewportSize()!.width
    let { x, y } = await point()
    for (let step = 0; step < 5 && (x < 10 || x > width - 10); step++) {
      await press(x < 10 ? 'Pan left' : 'Pan right')
      ;({ x, y } = await point())
    }
    expect(x, label).toBeGreaterThan(0)
    expect(x, label).toBeLessThan(width)
    if (hasTouch) await page.touchscreen.tap(x, y)
    else await page.mouse.click(x, y)
  }
  await expect(page.locator('.stars')).toHaveText('1')
  await expect(page.getByText(/Accuracy 1000/)).toBeVisible()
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

test('object previews are free and the search can be completed by keyboard', async ({
  page,
  hasTouch,
}) => {
  await page.goto('/')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  for (const title of [
    'Mute sounds',
    'Start investigation',
    'Search the terminal',
  ]) {
    if (hasTouch) await button(title).tap()
    else await button(title).press('Enter')
  }
  await expect(button('Hint, 3 remaining')).toBeEnabled()
  if (hasTouch) await button('Umbrella').tap()
  else await button('Umbrella').focus()
  await expect(page.getByRole('status')).toContainText('Payong')
  await expect(page.locator('.detail svg')).toBeInViewport()
  await expect(button('Hint, 3 remaining')).toBeEnabled()
  await expect(page.locator('.count')).toHaveText('0 / 9')
  for (const [label] of scene) {
    await button('Inspect ' + label).press('Enter')
  }
  await expect(page.getByRole('heading', { name: 'Scene searched' })).toBeVisible()
  await expect(page.getByText(/Accuracy 1000 · Hints 1500/)).toBeVisible()
})
