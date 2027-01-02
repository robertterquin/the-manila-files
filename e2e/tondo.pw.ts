import { expect, test } from '@playwright/test'

test('open Case 04 Tondo from Manila District Map, solve all three chapters, bonus differences, and complete Season 01 Finale', async ({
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
  await press('Map pin Tondo (Case 04 · Huling Pantalan)')
  await expect(page.getByRole('heading', { name: 'Last Pier' })).toBeVisible()
  await press('Search Pier 14 gatehouse')
  await search()
  await press(/Open full case board/)

  // Chapter 1: Customs Bay 7 + Torn seal tag C-414 alignment + Mang Cardo & Waybill W-714 audit.
  await location('Customs Bay 7')
  await press(/Align torn seal tag C-414/)
  await press('Align torn tag')
  await expect(page.getByText(/Tear aligned/)).toBeVisible()
  await press(
    'Container CH-414 was released under initials “C.D.R.” and linked to Berth 4 override RFID P-01',
  )
  await press(/Audit waybill W-714 & interview Cardo/)
  await press(/PPA Seal #14/)
  await press(/Intramuros Die #09/)
  await press(/Next: Question Cardo/)
  await press('Ask about flatbed truck NCB-814 at 1:52 AM')
  await expect(page.getByText(/waved it past the weighbridge/)).toBeVisible()
  await press('Waybill W-714 reused counterfeit Intramuros Die #09 to bypass gate inspection')
  await expect(page.locator('.stars')).toHaveText('0')

  // Chapter 2: Carenderia + Container apron + Cecil 3-route branching + Bong apron CCTV.
  await location('Pier-side carenderia')
  await location('Container apron')
  await press(/Interview Aling Cecil/)
  await press('Ask about the Bay 7 forklift run')
  await press('Ask who passed the carenderia after 2:00 AM')
  await press(/Press: Demand the exact minute/)
  await press(/Check 1:55 AM order pad/)
  await expect(page.getByRole('region', { name: 'Cecil transcript notes' })).toContainText(
    'observation',
  )
  await press(
    'Capt. Danny clutched red seal tag C-414 at 1:55 AM and radioed Berth 4 to hold MV Lakambini',
  )
  await press(/Review apron CCTV & interview Bong/)
  await press('Mark crate delivery')
  await press('Next Pier 14 event')
  await press(/^Mark /)
  await press(/Next: Question Bong/)
  await press('Ask what Capt. Danny did when crate CH-414 arrived')
  await expect(page.getByText(/pulled red seal tag C-414/)).toBeVisible()
  await press('Mention Aling Cecil saw you return before 2:11 AM')
  await press(
    'Bong hauled crate CH-414 at 2:04 AM and returned empty-handed to the repair shed by 2:10 AM',
  )
  await expect(page.locator('.stars')).toHaveText('0')

  // Chapter 3: Del Rosario brokerage + Berth 4 control room + +7 min Berth 4 sync + Dual manifests.
  await location('Del Rosario brokerage')
  await location('Berth 4 control room')
  await press(/Align apron & Berth 4 clocks/)
  for (let i = 0; i < 7; i++) await press('Add one minute')
  await expect(page.getByText('Both Pier 14 harbor clocks agree.', { exact: true })).toBeVisible()
  await expect(page.getByText(/ML-25-0201 unlocked/)).toBeVisible()
  await press('Verify clock alignment')
  await press(/Reconcile dual manifests & interview staff/)
  await page.getByRole('tab', { name: /Question staff & answer/ }).click()
  await press('Ask Gerry about the ₱320,000 manifest swap')
  await page.getByRole('tab', { name: /Capt\. Arturo Valenzuela/ }).click()
  await press('Ask about the 2:12 AM Harbor Star searchlight & VHF call')
  await expect(page.getByText(/Harbor Star swept Berth 4/)).toBeVisible()
  await press(
    'Atty. Clarissa Del Rosario (C.D.R.) swapped M-414 (₱480,000 chassis) for M-414-R (₱160,000 scrap) hiding ₱320,000 linked to J-184, B-409, and F-412',
  )

  // Lab & Suspects tabs.
  await page.getByRole('tab', { name: 'Lab' }).click()
  await expect(page.getByText(/ML-25-0201/)).toBeVisible()
  await page.getByRole('tab', { name: 'Suspects' }).click()
  await expect(page.getByText('Atty. Clarissa Del Rosario')).toBeVisible()
  await page.getByRole('tab', { name: 'Case file' }).click()

  // Accusation: failed Bong follow-up + valid Atty. Clarissa closure + Season 01 dawn epilogue.
  await press('Submit final assessment')
  await press('Bong')
  await press('Submit assessment')
  await expect(page.getByRole('status')).toContainText('2:10 AM')
  await press(/Reopen 2:10 AM apron CCTV clip/)
  await expect(
    page.getByRole('heading', { name: 'Review apron CCTV & interview Bong' }),
  ).toBeVisible()
  await press('Return to case board')
  await press('Submit final assessment')
  await press('Clarissa')
  await page
    .getByRole('checkbox', {
      name: 'Bong Pascual returned empty-handed to the repair shed at 2:10 AM before RFID P-01 unlocked Berth 4',
    })
    .check()
  await page
    .getByRole('checkbox', {
      name: 'Aligned cameras (+7 min) place Atty. Clarissa entering via RFID P-01 at 2:13 AM and exiting with red seal packet C-414 at 2:16 AM',
    })
    .check()
  await page
    .getByRole('checkbox', {
      name: 'Dual manifests prove Atty. Clarissa Del Rosario (C.D.R.) concealed ₱320,000 in forged-plate chassis linking J-184, B-409, and F-412',
    })
    .check()
  await press('Submit assessment')
  await expect(page.getByText('Case 04 / Season 01 · After Dark Complete')).toBeVisible()
  await press('Seal the Season 01 indictment packet with Gerry Ocampo')
  await press('Tie the Season 01 dossier ribbon as sunrise breaks over Manila Bay')
  await expect(page.getByText(/Season 01 · After Dark — Complete/)).toBeVisible()
  await press('Review case file')
  await expect(page.getByText(/Mastery 6 \/ 45 ★/)).toBeVisible()

  // Stage 03 Spot the Differences bonus on piergatediff.webp -> Mastery 7 / 45 ★.
  await bonusCard('Spot the Differences').getByRole('button', { name: 'Play bonus' }).click()
  for (let i = 0; i < 5; i++) {
    await page
      .getByRole('button', { name: /^Inspect difference / })
      .first()
      .press('Enter')
  }
  await expect(page.getByText('Stage 03 · Bonus complete')).toBeVisible()
  await expect(page.getByText(/Pier 14 gatehouse differences logged/)).toBeVisible()
  await press('Investigation board')
  await expect(page.getByText(/Mastery 7 \/ 45 ★/)).toBeVisible()
  expect(errors).toEqual([])
})
