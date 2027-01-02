import { expect, test } from '@playwright/test'

test('Phase 7 tactile search, exhibit linking, Present Exhibit, CCTV tagging, Midnight Timeline, and Case 01 -> 02 handoff', async ({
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

  async function search(checkTactile = false) {
    await expect(page.getByText('Loading scene…')).toHaveCount(0)
    if (checkTactile) {
      // Field tip visible on first search and cleanly dismissible.
      await expect(page.getByRole('note', { name: 'Detective Lia field tip' })).toBeVisible()
      await press('Dismiss field tip')
      await expect(page.getByRole('note', { name: 'Detective Lia field tip' })).toHaveCount(0)

      // Optical Magnifying Loupe toggle button + keyboard L shortcut.
      const loupe = button('Toggle magnifying loupe')
      await expect(loupe).toHaveAttribute('aria-pressed', 'false')
      await loupe.click()
      await expect(loupe).toHaveAttribute('aria-pressed', 'true')
      await page.keyboard.press('l')
      await expect(loupe).toHaveAttribute('aria-pressed', 'false')

      // Clickable Zoom Readout Pill toggles 1.0x <-> 2.0x.
      const zoomPill = button('Quick zoom to 2x')
      await expect(zoomPill).toHaveText('1.0×')
      await zoomPill.click()
      const resetZoom = button('Reset zoom to 1x')
      await expect(resetZoom).toHaveText('2.0×')
      await resetZoom.click()
      await expect(button('Quick zoom to 2x')).toHaveText('1.0×')
    }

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
    await search(false)
  }

  await press('Mute sounds')
  await press('Start investigation')
  await press('Search the terminal')
  await search(true)
  await press(/Open full case board/)

  // Field tip stays dismissed on subsequent scenes.
  await card('Driver’s cab').getByRole('button', { name: 'Search scene', exact: true }).click()
  await expect(page.getByText('Loading scene…')).toHaveCount(0)
  await expect(page.getByRole('note', { name: 'Detective Lia field tip' })).toHaveCount(0)
  await search(false)

  // Click-to-link matching receipt serials (013764).
  await press(/Match the receipt/)
  const receiptRegion = page.getByRole('region', { name: 'Recovered receipt and comparison slips' })
  const serialButtons = receiptRegion.getByRole('button', { name: '013764', exact: true })
  await expect(serialButtons).toHaveCount(2)
  await serialButtons.nth(0).click()
  await serialButtons.nth(1).click()
  await expect(page.getByText(/Match linked · Cab slip & Stall duplicate A/)).toBeVisible()
  await press('Matching serial number and order')

  // Present Exhibit confrontation during Rudy interview.
  await press(/Check dispatch record/)
  await press(/TVN 642/)
  await press(/Show an exhibit/)
  await press('Dispatch Log (12:08 AM)')
  await expect(page.getByText(/stepped out for coffee/)).toBeVisible()
  await press('Ask about the jeep')
  await press('Compare with the log')
  await press('Continue investigation')

  await location('Pares counter')
  await location('Cashier’s shelf')

  // Present Exhibit confrontation during Tess interview.
  await press(/Interview Tess/)
  await press(/Show an exhibit/)
  await press('Pink Slip 013764')
  await expect(page.getByText(/that’s my handwriting/i)).toBeVisible()
  await press('Ask about his order')
  await press('Nestor’s order and request for extra broth')

  // CRT CCTV HUD & direct click-on-frame tagging.
  await press(/Compare street and counter records/)
  await press('Next camera event')
  await expect(page.locator('.camera-hud').first()).toContainText('CAM-01')
  const tagBtn = page.getByRole('button', { name: 'Tag frame', exact: true })
  await expect(tagBtn).toBeVisible()
  await tagBtn.click()
  await expect(page.getByRole('button', { name: 'TAGGED', exact: true })).toBeVisible()
  await expect(page.getByText('Marked driver frames (1 / 2)')).toBeVisible()
  await press(/Continue to Step 2: Question Migs/)
  await press('Migs drove the fare and left before the later encounter')

  await location('Repair bay')
  await location('Garage office')

  // Synced CCTV lock state.
  await press(/Align the camera clocks/)
  for (let i = 0; i < 4; i++) await press('Subtract one minute')
  await expect(page.locator('.clock-match.synced')).toHaveText('Both event clocks agree.')
  await press('Verify clock alignment')

  // Click-to-link repair charge contradiction (₱1,200 vs ₱2,400).
  await press(/Reconcile the repair charges/)
  const repairRegion = page.getByRole('region', { name: 'Repair records' })
  await repairRegion.getByRole('button', { name: '₱1,200.00', exact: true }).first().click()
  await repairRegion.getByRole('button', { name: '₱2,400.00', exact: true }).last().click()
  await expect(page.getByText(/Contradiction linked · Single ₱1,200 job card/)).toBeVisible()
  await press(/Next: Question staff/)
  await press('One job was charged twice in the signed reconciliation')

  // Interactive Midnight Timeline & Evidence Filter Chips inside Evidence tab.
  await page.getByRole('tab', { name: 'Evidence' }).click()
  await expect(page.getByRole('heading', { name: 'Midnight Timeline' })).toBeVisible()
  await expect(page.getByText('5 / 5 verified')).toBeVisible()
  await page.getByRole('tab', { name: /12:21 AM/ }).click()
  await expect(page.getByText(/Cora Lim enters the side passage/)).toBeVisible()
  await page.getByRole('button', { name: /^Records \(/ }).click()
  await expect(page.getByRole('button', { name: /^Records \(/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.getByRole('button', { name: /^All \(/ }).click()

  // Interactive Suspect Corkboard tagging on Suspects tab.
  await page.getByRole('tab', { name: 'Suspects' }).click()
  const coraGroup = page.getByRole('group', { name: 'Mark status for Cora Lim' })
  await coraGroup.getByRole('button', { name: 'Prime suspect', exact: true }).click()
  await expect(coraGroup.getByRole('button', { name: 'Prime suspect', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  // Interactive Detective Field Notes scratchpad drawer.
  await press('Field notes')
  await expect(page.getByRole('heading', { name: 'Detective’s field notes' })).toBeVisible()
  await press(/TVN 642 left at 12:08 AM/)
  await expect(page.locator('.notes-pad')).toHaveValue(/TVN 642 left at 12:08 AM/)
  await press('Close notebook')

  await page.getByRole('tab', { name: 'Case file' }).click()

  // Close Case 01 and verify direct Epilogue handoff to Case 02: Binondo.
  await press('Submit final assessment')
  await press('Cora')
  await page.getByLabel(/Migs left/).check()
  await page.getByLabel(/Both camera events align/).check()
  await page.getByLabel(/charged one job twice/).check()
  await press('Submit assessment')
  await press('Help Aling Tess return Nestor’s notebook')
  await press('Inspect the loose receipt inside Nestor’s notebook')
  await press('Continue to Case 02: Binondo')
  await expect(page.getByRole('heading', { name: 'Twin Ledger' })).toBeVisible()
  await expect(page.getByText(/Case 02\s*\/\s*Kambal na Tala/)).toBeVisible()
  expect(errors).toEqual([])
})
