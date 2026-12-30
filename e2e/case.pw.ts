import { expect, test } from '@playwright/test'

test('complete every chapter, review evidence without a second payment, and submit the case', async ({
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
  await press('Mute sounds')
  await press('Start investigation')
  await press('Open case 01')
  await press('Search the terminal')
  await search()
  await expect(card('Pares counter').getByRole('button', { name: 'Locked' })).toBeDisabled()
  await location('Driver’s cab')
  await press(/Match the receipt/)
  await press('The price alone')
  await expect(page.getByRole('status')).toContainText('serial')
  await press('Matching serial number and order')
  await press(/Check dispatch record/)
  await press(/TVN 642/)
  await press('Ask about the jeep')
  await press('Compare with the log')
  await press('Continue investigation')
  await expect(page.locator('.stars')).toHaveText('0')
  await location('Pares counter')
  await location('Cashier’s shelf')
  await press(/Compare street and counter records/)
  await press('Migs drove the fare and left before the later encounter')
  await press(/Interview Tess/)
  await press('Nestor’s order and request for extra broth')
  await expect(page.locator('.stars')).toHaveText('0')
  await location('Repair bay')
  await expect(button(/Reconcile the repair charges/)).toBeDisabled()
  await location('Garage office')
  await press(/Align the camera clocks/)
  await press('Subtract four minutes from the garage clock')
  await press(/Reconcile the repair charges/)
  await press('One job was charged twice in the signed reconciliation')
  await expect(page.locator('.stars')).toHaveText('0')
  await page.reload()
  await press('Continue')
  await press(/Align the camera clocks/)
  await press('Subtract four minutes from the garage clock')
  await expect(page.locator('.stars')).toHaveText('0')
  await press('Submit final assessment')
  await press('Migs')
  await press('Submit assessment')
  await expect(page.getByRole('status')).toContainText('not supported')
  await press('Cora')
  for (const checkbox of await page.getByRole('checkbox').all()) await checkbox.check()
  await press('Submit assessment')
  await expect(page.getByText('Case 01 / Closed')).toBeVisible()
  expect(errors).toEqual([])
})
