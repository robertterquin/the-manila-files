import { expect, test } from '@playwright/test'

test('open Case 03 Intramuros from districts map, solve all three chapters, bonus differences, and unlock Tondo finale lead', async ({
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

  await press('Mute sounds')
  await press('Case files')
  await press(/Intramuros · Selyo ng Lungsod/)
  await expect(page.getByRole('heading', { name: 'City Seal' })).toBeVisible()
  await press('Search the permits counter')
  await search()
  await press(/Open full case board/)

  // Chapter 1: Printshop + Strip P-908 alignment + Nora & F-412 seal audit.
  await location('Back printshop')
  await press(/Align torn proof strip P-908/)
  await press('Align torn strip')
  await expect(page.getByText(/Tear aligned/)).toBeVisible()
  await press('Counterfeit die #09 orders were approved by “R.N.” and tied to vault keycard V-02')
  await press(/Audit permit F-412 & interview Nora/)
  await press(/Dry-seal die #04/)
  await press(/Dry-seal die #09/)
  await press(/Next: Question Nora/)
  await press('Ask about the unlocked dry-seal cabinet')
  await expect(page.getByText(/left the dry-seal cabinet unlatched/)).toBeVisible()
  await press('Franchise F-412 carries unauthorized brass die #09 instead of the counter’s die #04')
  await expect(page.locator('.stars')).toHaveText('0')

  // Chapter 2: Kapehan + Courtyard + Rosa 3-route branching + Tomas CCTV.
  await location('Wall-side kapehan')
  await location('Stone courtyard')
  await press(/Interview Aling Rosa/)
  await press('Ask who wheeled cartons into the courtyard')
  await press('Ask when Mang Arturo bought barako coffee')
  await press(/Press: Insist on exact clock seconds/)
  await press(/Check 1:10 AM ticket K-214/)
  await expect(page.getByRole('region', { name: 'Rosa transcript notes' })).toContainText(
    'observation',
  )
  await press(
    'Arturo bought barako at 1:10 AM (K-214), a denim-jacketed printer wheeled cartons in, and a dark sedan idled at 1:35 AM',
  )
  await press(/Review courtyard CCTV & interview Tomas/)
  await press('Mark delivery arrival')
  await press('Next Intramuros event')
  await press(/^Mark /)
  await press(/Next: Question Tomas/)
  await press('Ask why Mang Arturo stayed in the courtyard')
  await expect(page.getByText(/second-floor official at 1:35 AM/)).toBeVisible()
  await press('Mention Rosa saw your denim jacket')
  await press(
    'Tomas delivered booklets at 1:22 AM and rode out at 1:29 AM while Arturo waited for a second-floor official',
  )
  await expect(page.locator('.stars')).toHaveText('0')

  // Chapter 3: Licensing office + Basement vault + +5 min clock sync + Dual registries.
  await location('Licensing office')
  await location('Basement vault')
  await press(/Align courtyard & basement vault clocks/)
  for (let i = 0; i < 5; i++) await press('Add one minute')
  await expect(page.getByText('Both Intramuros event clocks agree.', { exact: true })).toBeVisible()
  await expect(page.getByText(/ML-25-0126 unlocked/)).toBeVisible()
  await press('Verify clock alignment')
  await press(/Reconcile dual registries & interview staff/)
  await page.getByRole('tab', { name: /Question staff & answer/ }).click()
  await press('Ask Elena about the ₱145,000 discrepancy')
  await page.getByRole('tab', { name: /Noel Dalisay/ }).click()
  await press('Ask who holds override keycard V-02')
  await expect(page.getByText(/executive override keycard V-02/)).toBeVisible()
  await press('Atty. Rafael Navarro (R.N.) skimmed ₱145,000 across phantom clearances F-412–F-414')

  // Lab & Suspects tabs.
  await page.getByRole('tab', { name: 'Lab' }).click()
  await expect(page.getByText(/ML-25-0126/)).toBeVisible()
  await page.getByRole('tab', { name: 'Suspects' }).click()
  await expect(page.getByText('Atty. Rafael Navarro')).toBeVisible()
  await page.getByRole('tab', { name: 'Case file' }).click()

  // Accusation: failed Tomas follow-up + valid Rafael closure + Tondo finale epilogue.
  await press('Submit final assessment')
  await press('Tomas')
  await press('Submit assessment')
  await expect(page.getByRole('status')).toContainText('1:29 AM')
  await press(/Reopen 1:29 AM courtyard exit clip/)
  await expect(
    page.getByRole('heading', { name: 'Review courtyard CCTV & interview Tomas' }),
  ).toBeVisible()
  await press('Return to case board')
  await press('Submit final assessment')
  await press('Rafael')
  await page
    .getByRole('checkbox', {
      name: 'Tomas Reyes rode out of the courtyard at 1:29 AM before the 1:38 AM vault entry',
    })
    .check()
  await page
    .getByRole('checkbox', {
      name: 'Aligned cameras (+5 min) place Atty. Navarro entering with keycard V-02 at 1:38 AM and exiting with the Ombudsman folder at 1:46 AM',
    })
    .check()
  await page
    .getByRole('checkbox', {
      name: 'Dual registries prove Atty. Rafael Navarro (R.N.) skimmed ₱145,000 via phantom clearances under die #09',
    })
    .check()
  await press('Submit assessment')
  await expect(page.getByText('Case 03 / Closed')).toBeVisible()
  await press('Hand the restored Ombudsman folder to Elena Villanueva')
  await press('Inspect the waterfront manifest clipped behind Navarro’s ledger')
  await expect(page.getByText(/Case 04 \(Tondo — Finale\)/)).toBeVisible()
  await expect(page.getByText(/Pier 14, Tondo/)).toBeVisible()
  await press('Review case file')
  await expect(page.getByText(/Mastery 6 \/ 45 ★/)).toBeVisible()

  // Stage 03 Spot the Differences bonus on recordsdiff.webp -> Mastery 7 / 45 ★.
  await bonusCard('Spot the Differences').getByRole('button', { name: 'Play bonus' }).click()
  for (let i = 0; i < 6; i++) {
    await page
      .getByRole('button', { name: /^Inspect difference / })
      .first()
      .press('Enter')
  }
  await expect(page.getByText('Stage 03 · Bonus complete')).toBeVisible()
  await expect(page.getByText(/permits counter differences logged/)).toBeVisible()
  await press('Investigation board')
  await expect(page.getByText(/Mastery 7 \/ 45 ★/)).toBeVisible()
  expect(errors).toEqual([])
})
