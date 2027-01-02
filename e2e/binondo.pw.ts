import { expect, test } from '@playwright/test'

test('open Case 02 Binondo from districts map, solve all three chapters, and unlock Intramuros lead', async ({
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
  await press('Case files')
  await press(/Binondo · Kambal na Tala/)
  await expect(page.getByRole('heading', { name: 'Twin Ledger' })).toBeVisible()
  await press('Search the counter')
  await search()
  await press(/Open full case board/)

  // Chapter 1: Stockroom + Stub B-409 alignment + Victor audit.
  await location('Rear stockroom')
  await press(/Align torn carbon stub B-409/)
  await press('Align torn stub')
  await expect(page.getByText(/Tear aligned/)).toBeVisible()
  await press('Estero Dock 3 batch J-184 was initialed “M.C.” and tied to spare key #3')
  await press(/Audit J-184 & interview Victor/)
  await press(/Fleet Q-09/)
  await press(/Fleet B-14/)
  await press(/Next: Question Victor/)
  await press('Ask who holds the rear stockroom key')
  await expect(page.getByText(/There are only two keys/)).toBeVisible()
  await press('One released brake set was invoiced twice across two fleet accounts')
  await expect(page.locator('.stars')).toHaveText('0')

  // Chapter 2: Panciteria + Alley + Sally branching + Jun CCTV.
  await location('Corner panciteria')
  await location('Estero loading alley')
  await press(/Interview Ate Sally/)
  await press('Ask who waited by the alley gate')
  await press('Ask when Ernie bought mami')
  await press(/Press: Insist on an exact timestamp/)
  await press(/Check 12:45 AM order ticket/)
  await expect(page.getByRole('region', { name: 'Sally transcript notes' })).toContainText(
    'observation',
  )
  await press('Ernie bought mami at 12:45 AM and a man in a khaki vest waited by the alley gate')
  await press(/Review alley CCTV & interview Jun/)
  await press('Mark delivery arrival')
  await press('Next Binondo event')
  await press(/^Mark /)
  await press(/Next: Question Jun/)
  await press('Ask why Ernie stayed in the stockroom')
  await expect(page.getByText(/fleet accountant was coming at 1:15 AM/)).toBeVisible()
  await press('Mention Sally saw your khaki vest')
  await press('Jun left the alley at 1:08 AM; Ernie expected a fleet accountant at 1:15 AM')
  await expect(page.locator('.stars')).toHaveText('0')

  // Chapter 3: Fleet annex + Counting room + -6 min clock sync + Twin ledgers.
  await location('Fleet annex desk')
  await location('Counting room')
  await press(/Align Estero & corridor clocks/)
  for (let i = 0; i < 6; i++) await press('Subtract one minute')
  await expect(page.getByText('Both Binondo event clocks agree.', { exact: true })).toBeVisible()
  await expect(page.getByText(/ML-25-0122 unlocked/)).toBeVisible()
  await press('Verify clock alignment')
  await press(/Reconcile twin ledgers & interview staff/)
  await page.getByRole('tab', { name: /Question staff & answer/ }).click()
  await press('Ask Dante about batch J-184 count')
  await page.getByRole('tab', { name: /Gina Mercado/ }).click()
  await press('Ask who signed disbursement vouchers as M.C.')
  await expect(page.getByText(/Marco Chua signs every parts disbursement/)).toBeVisible()
  await press('Marco Chua (M.C.) skimmed ₱18,400 via phantom duplicate J-184 disbursements')

  // Lab & Suspects tabs.
  await page.getByRole('tab', { name: 'Lab' }).click()
  await expect(page.getByText(/ML-25-0122/)).toBeVisible()
  await page.getByRole('tab', { name: 'Suspects' }).click()
  await expect(page.getByText('Marco Chua')).toBeVisible()
  await page.getByRole('tab', { name: 'Case file' }).click()

  // Accusation: failed Jun follow-up + valid Marco closure + Intramuros epilogue.
  await press('Submit final assessment')
  await press('Jun')
  await press('Submit assessment')
  await expect(page.getByRole('status')).toContainText('1:08 AM')
  await press(/Reopen 1:08 AM courier exit clip/)
  await expect(page.getByRole('heading', { name: 'Review alley CCTV & interview Jun' })).toBeVisible()
  await press('Return to case board')
  await press('Submit final assessment')
  await press('Marco')
  await page
    .getByRole('checkbox', { name: 'Jun Bautista left the loading alley at 1:08 AM before the 1:15 AM entry' })
    .check()
  await page
    .getByRole('checkbox', {
      name: 'Aligned cameras (−6 min) place Marco entering with spare key #3 at 1:15 AM and leaving with the ledger at 1:21 AM',
    })
    .check()
  await page
    .getByRole('checkbox', {
      name: 'Twin ledgers prove Marco Chua (M.C.) skimmed ₱18,400 via phantom duplicate J-184 disbursements',
    })
    .check()
  await press('Submit assessment')
  await expect(page.getByText('Case 02 / Closed')).toBeVisible()
  await press('Return Ernie’s audited ledger with Ate Sally')
  await press('Inspect the municipal seal clipped inside Ernie’s ledger')
  await expect(page.getByText(/Case 03 \(Intramuros\)/)).toBeVisible()
  await press('Review case file')
  await expect(page.getByText(/Mastery 6 \/ 45 ★/)).toBeVisible()
  expect(errors).toEqual([])
})
