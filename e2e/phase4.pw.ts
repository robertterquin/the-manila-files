import { expect, test } from '@playwright/test'

test('unlock and complete all three bonus stages, verify Profile mastery and audio controls', async ({
  page,
}) => {
  test.setTimeout(150_000)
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

  async function search() {
    await expect(page.getByText('Loading scene…')).toHaveCount(0)
    for (let i = 0; i < 9; i++) {
      await expect(page.locator('.count')).toHaveText(i + ' / 9')
      await page
        .getByRole('button', { name: /^Inspect / })
        .first()
        .press('Enter')
    }
    await expect(page.getByRole('heading', { name: 'Scene searched' })).toBeVisible()
    await press('Investigation board')
  }
  async function location(name: string) {
    await card(name).getByRole('button', { name: 'Search scene', exact: true }).click()
    await search()
  }

  // Audio controls: volume sliders + audio cue captions.
  await press('Settings')
  await expect(page.getByRole('slider', { name: 'Music and ambience volume' })).toBeVisible()
  await expect(page.getByRole('slider', { name: 'Effects volume' })).toBeVisible()
  await page.getByRole('switch', { name: 'Audio cue captions' }).click()
  await page.getByRole('switch', { name: 'Sound effects' }).click()
  await press('Done')

  await press('Start investigation')
  await expect(page.getByText(/Audio · Distant Quiapo traffic/)).toBeVisible()
  await press('Search the terminal')
  await search()
  await press(/Open full case board/)

  // Bonus 03 locked until Driver's cab is also searched.
  await expect(
    bonusCard('Spot the Differences').getByRole('button', { name: 'Clear both chapter scenes' }),
  ).toBeDisabled()
  await location('Driver’s cab')
  await bonusCard('Spot the Differences').getByRole('button', { name: 'Play bonus' }).click()
  for (let i = 0; i < 6; i++) {
    await page
      .getByRole('button', { name: /^Inspect difference / })
      .first()
      .press('Enter')
  }
  await expect(page.getByText('Stage 03 · Bonus complete')).toBeVisible()
  await press('Investigation board')
  await expect(page.getByText(/Mastery 3 \/ 45 ★/)).toBeVisible()

  // Profile & Commendations modal.
  await press('Profile and medals')
  await expect(page.getByText('Quiapo Field Commendation')).toBeVisible()
  await expect(page.getByText('Master of the Manila Files')).toBeVisible()
  await press('Done')

  // Complete Chapter 1 actions to unlock Chapter 2.
  await press(/Check dispatch record/)
  await press(/TVN 642/)
  await press('Ask about the jeep')
  await press('Compare with the log')
  await press('Continue investigation')
  await press(/Match the receipt/)
  await press('Matching serial number and order')

  // Chapter 2 searches + Stage 06 Photo Reconstruction.
  await location('Pares counter')
  await location('Cashier’s shelf')
  await bonusCard('Photo Reconstruction').getByRole('button', { name: 'Play bonus' }).click()
  for (let n = 1; n <= 9; n++) {
    await page.getByRole('button', { name: 'Photo piece ' + n, exact: true }).click()
    await page.getByRole('button', { name: 'Grid slot ' + n, exact: true }).click()
  }
  await expect(page.getByText('Stage 06 · Bonus complete')).toBeVisible()
  await press('Investigation board')

  // Complete Chapter 2 actions to unlock Chapter 3.
  await press(/Interview Tess/)
  await press('Nestor’s order and request for extra broth')
  await press(/Compare street and counter records/)
  await press(/Continue to Step 2: Question Migs/)
  await press('Migs drove the fare and left before the later encounter')

  // Chapter 3 searches + Stage 09 Time Attack (Relaxed mode).
  await location('Repair bay')
  await location('Garage office')
  await bonusCard('Time Attack').getByRole('button', { name: 'Play bonus' }).click()
  await press(/Relaxed mode \(12 finds\)/)
  for (let i = 0; i < 12; i++) {
    await page
      .getByRole('button', { name: /^Inspect / })
      .first()
      .press('Enter')
  }
  await expect(page.getByRole('heading', { name: 'Challenge cleared' })).toBeVisible()
  await expect(page.getByText('30,000')).toBeVisible()
  await press('Investigation board')

  // Persistence check after reload.
  await page.reload()
  await press('Continue')
  await expect(page.getByText(/Mastery 9 \/ 45 ★/)).toBeVisible()
  expect(errors).toEqual([])
})
