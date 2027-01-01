import { expect, test } from '@playwright/test'
import { createEnvelope } from '../src/case/storage'
import { openBonus, recordBonusScore, start, updateRound, visit } from '../src/case/investigation'
import { advance, pick } from '../src/case/search'

function buildRemoteBackup() {
  let f = start('Ramos', 'det-3')
  let r = f.round
  for (const id of r.queue) r = pick(advance(r, 12000), id)
  f = { ...updateRound({ ...f, stage: 'search' }, r), stage: 'hub' }
  f = visit(f, 'cab')
  r = f.round
  for (const id of r.queue) r = pick(advance(r, 12000), id)
  f = { ...updateRound({ ...f, stage: 'search' }, r), stage: 'hub' }
  f = { ...recordBonusScore(openBonus(f, 'differences'), 'differences', 25000), stage: 'hub' }
  return createEnvelope(f, 5)
}

test('import conflict merge preserves highest progress and recovers from IndexedDB if localStorage clears', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  const button = (name: string | RegExp) =>
    page.getByRole('button', { name, exact: typeof name === 'string' })
  const press = (name: string | RegExp) => button(name).click()

  await press('Mute sounds')
  await press('Start investigation')
  await press('Profile and medals')
  await press('Edit badge')
  await page.getByLabel('Detective’s surname').fill('Santos')
  await press('Save detective badge')
  await press('Done')
  await press('Search the terminal')
  await expect(page.getByText('Loading scene…')).toHaveCount(0)
  for (let i = 0; i < 9; i++) {
    await page
      .getByRole('button', { name: /^Inspect / })
      .first()
      .press('Enter')
  }
  await press('Investigation board')
  await press('Main menu')

  // Open Account & save sync, import a conflicting higher-progress backup, and merge.
  await press('Account and save sync')
  const backup = buildRemoteBackup()
  await page.getByLabel('Import save backup').setInputFiles({
    name: 'remote-backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup), 'utf8'),
  })
  const conflictRegion = page.getByRole('region', { name: 'Save conflict resolution' })
  await expect(conflictRegion).toBeVisible()
  await expect(conflictRegion.getByText('Det. Santos', { exact: true })).toBeVisible()
  await expect(conflictRegion.getByText('Det. Ramos', { exact: true })).toBeVisible()
  await press(/Merge highest progress/)
  await expect(page.getByRole('status')).toContainText('merged')
  await press('Done')

  await press('Continue')
  await expect(page.getByText(/Mastery 3 \/ 45 ★/)).toBeVisible()

  // Clear localStorage only and reload: IndexedDB recovery should restore the merged save cleanly.
  await page.evaluate(() => window.localStorage.clear())
  await page.reload()
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible({ timeout: 10_000 })
  await press('Continue')
  await expect(page.getByText(/Mastery 3 \/ 45 ★/)).toBeVisible()
  expect(errors).toEqual([])
})

test('slow-network image loading pauses timer cleanly until the scene is ready', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route('**/art/terminal.webp', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 700))
    await route.continue()
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Mute sounds', exact: true }).click()
  await page.getByRole('button', { name: 'Start investigation', exact: true }).click()
  await page.getByRole('button', { name: 'Search the terminal', exact: true }).click()

  await expect(page.getByText('Loading scene…')).toBeVisible()
  await expect(page.locator('.stats span')).toHaveText('00:00')
  await expect(page.getByText('Loading scene…')).toHaveCount(0, { timeout: 10_000 })
  expect(errors).toEqual([])
})
