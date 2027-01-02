import { expect, test } from '@playwright/test'
import { center, sceneFirst, sceneNames, type Scene } from '../src/case/terminal'

test('pointer and touch taps accurately locate targets across scenes 2 through 6 including zoom', async ({
  page,
  hasTouch,
}) => {
  test.setTimeout(150_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  const button = (name: string | RegExp) =>
    page.getByRole('button', { name, exact: typeof name === 'string' })
  const press = async (name: string | RegExp) => {
    const target = button(name)
    if (hasTouch) await target.tap()
    else await target.click()
  }
  const card = (name: string) =>
    page.locator('.location-card').filter({ has: page.getByRole('heading', { name, exact: true }) })

  async function tapSceneByPixels(scene: Scene, testZoom = false) {
    const photo = page.locator('.frame img')
    await expect(page.getByText('Loading scene…')).toHaveCount(0)
    const items = sceneFirst(scene)
    for (const [i, id] of items.entries()) {
      await expect(page.locator('.count')).toHaveText(i + ' / 9')
      if (testZoom && i === 4) {
        await press('Zoom in')
      }
      const pos = center(id)
      const viewport = page.locator('.viewport')
      const point = async () => {
        const rect = await photo.boundingBox()
        if (!rect) throw new Error('Missing photo bounding box for ' + scene)
        return { x: rect.x + rect.width * pos.x, y: rect.y + rect.height * pos.y }
      }
      // Scroll viewport directly to keep target comfortably inside the visible field box.
      const fieldBox = await viewport.boundingBox()
      if (!fieldBox) throw new Error('Missing viewport box')
      await viewport.evaluate(
        (el, target) => {
          const img = el.querySelector('img')!
          el.scrollTo({
            left: Math.max(0, img.parentElement!.offsetLeft + target.x * img.clientWidth - el.clientWidth / 2),
            top: Math.max(0, img.parentElement!.offsetTop + target.y * img.clientHeight - el.clientHeight / 2),
            behavior: 'instant',
          })
        },
        pos,
      )
      const { x, y } = await point()
      expect(x, scene + ':' + id).toBeGreaterThan(fieldBox.x)
      expect(x, scene + ':' + id).toBeLessThan(fieldBox.x + fieldBox.width)
      expect(y, scene + ':' + id).toBeGreaterThan(fieldBox.y)
      expect(y, scene + ':' + id).toBeLessThan(fieldBox.y + fieldBox.height)
      if (hasTouch) await page.touchscreen.tap(x, y)
      else await page.mouse.click(x, y)
    }
    await expect(page.getByRole('heading', { name: 'Scene searched' })).toBeVisible()
    await expect(page.getByText(/Accuracy 1000/)).toBeVisible()
    await press('Investigation board')
  }

  async function openLocation(scene: Scene, testZoom = false) {
    const btn = card(sceneNames[scene]).getByRole('button', { name: 'Search scene', exact: true })
    if (hasTouch) await btn.tap()
    else await btn.click()
    await tapSceneByPixels(scene, testZoom)
  }

  await press('Mute sounds')
  await press('Start investigation')
  await press('Search the terminal')
  // Quick keyboard pass on terminal (visual coordinates already covered in terminal.pw.ts).
  await expect(page.getByText('Loading scene…')).toHaveCount(0)
  for (let i = 0; i < 9; i++) {
    await page
      .getByRole('button', { name: /^Inspect / })
      .first()
      .press('Enter')
  }
  await press('Investigation board')
  await press(/Open full case board/)

  // Scene 2: Driver's cab (including zoom-in hit accuracy).
  await openLocation('cab', true)
  await press(/Match the receipt/)
  await press('Matching serial number and order')
  await press(/Check dispatch record/)
  await press(/TVN 642/)
  await press('Ask about the jeep')
  await press('Compare with the log')
  await press('Continue investigation')

  // Scenes 3 & 4: Pares counter and Cashier's shelf.
  await openLocation('counter')
  await openLocation('shelf')
  await press(/Interview Tess/)
  await press('Nestor’s order and request for extra broth')
  await press(/Compare street and counter records/)
  await press(/Continue to Step 2: Question Migs/)
  await press('Migs drove the fare and left before the later encounter')

  // Scenes 5 & 6: Repair bay and Garage office.
  await openLocation('garage')
  await openLocation('office')
  expect(errors).toEqual([])
})
