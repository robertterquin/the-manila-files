import { expect, test } from '@playwright/test'

test('Phase 21-22: Daily Dispatch overlays/pause, clean Settings sliders, non-overlapping District Map pins, Suspect header, and FieldNotes ARIA', async ({
  page,
}) => {
  test.setTimeout(90_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')

  const button = (name: string | RegExp) =>
    page.getByRole('button', { name, exact: typeof name === 'string' })
  const press = (name: string | RegExp) => button(name).click()

  await press('Mute sounds')

  // 1. Settings range sliders must not inherit .sheet input padding/border box styles.
  await press('Settings')
  const sliderBox = await page.evaluate(() => {
    const range = document.querySelector<HTMLInputElement>('dialog input[type="range"]')
    if (!range) return null
    const cs = getComputedStyle(range)
    return {
      paddingTop: cs.paddingTop,
      borderTopWidth: cs.borderTopWidth,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
    }
  })
  expect(sliderBox).not.toBeNull()
  expect(sliderBox!.paddingTop).toBe('0px')
  expect(sliderBox!.borderTopWidth).toBe('0px')
  expect(sliderBox!.overflowX).toBeLessThanOrEqual(1)
  await press('Done')

  // 2. District Map pins must not overlap each other across desktop, phone, and landscape.
  await press('Case files')
  const pinCheck = await page.evaluate(() => {
    const pins = Array.from(document.querySelectorAll<HTMLElement>('.map-pin')).map((el) => {
      const r = el.getBoundingClientRect()
      return {
        label: el.textContent?.trim() ?? '',
        left: r.left,
        right: r.right,
        top: r.top,
        bottom: r.bottom,
      }
    })
    const overlaps: string[] = []
    for (let i = 0; i < pins.length; i++) {
      for (let j = i + 1; j < pins.length; j++) {
        const a = pins[i]
        const b = pins[j]
        const hit = a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1
        if (hit) overlaps.push(`${a.label} <> ${b.label}`)
      }
    }
    return { count: pins.length, overlaps }
  })
  expect(pinCheck.count).toBe(4)
  expect(pinCheck.overlaps).toEqual([])
  await press('Close')

  // 3. Daily Dispatch: Hint (.reveal), Loupe (.loupe-lens), and Pause (Escape) work cleanly.
  await press(/Daily Dispatch/)
  await expect(page.getByText('Loading scene…')).toHaveCount(0, { timeout: 15_000 })

  await press(/Use hint/)
  const revealStyle = await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('.daily-playground .reveal')
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { width: r.width, height: r.height }
  })
  expect(revealStyle).not.toBeNull()
  expect(revealStyle!.width).toBeGreaterThan(20)
  expect(revealStyle!.height).toBeGreaterThan(20)

  await press(/Enable magnifying loupe/i)
  const frameBox = await page.locator('.daily-playground .frame img').boundingBox()
  expect(frameBox).not.toBeNull()
  const mx = frameBox!.x + frameBox!.width * 0.5
  const my = frameBox!.y + frameBox!.height * 0.5
  await page.mouse.move(mx, my)
  await page.locator('.daily-playground .viewport').dispatchEvent('pointermove', {
    clientX: mx,
    clientY: my,
    pointerType: 'mouse',
    bubbles: true,
  })
  const loupeStyle = await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('.daily-playground .loupe-lens')
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { width: r.width, height: r.height, borderRadius: getComputedStyle(el).borderRadius }
  })
  expect(loupeStyle).not.toBeNull()
  expect(loupeStyle!.width).toBeGreaterThan(80)
  expect(loupeStyle!.borderRadius).toBe('50%')

  // Pan + Zoom control row must fit cleanly inside narrow 360px phone viewports without clipping.
  const zoomRow = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll<HTMLElement>('.daily-playground .zoom button'))
    if (!btns.length) return null
    const minLeft = Math.min(...btns.map((b) => b.getBoundingClientRect().left))
    const maxRight = Math.max(...btns.map((b) => b.getBoundingClientRect().right))
    return { minLeft, maxRight, width: window.innerWidth }
  })
  expect(zoomRow).not.toBeNull()
  expect(zoomRow!.minLeft).toBeGreaterThanOrEqual(-1)
  expect(zoomRow!.maxRight).toBeLessThanOrEqual(zoomRow!.width + 1)

  await press('Pause')
  await expect(page.getByRole('heading', { name: 'Paused' })).toBeVisible()
  await press('Resume')
  await expect(page.getByRole('heading', { name: 'Paused' })).toHaveCount(0)

  await press('Exit daily dispatch')

  // 4. Direct Case 04 play without Case 01 + Suspects header tag alignment + FieldNotes label nesting.
  await press('Case files')
  await press(/Tondo · Huling Pantalan/)
  await press('Search Pier 14 gatehouse')
  await expect(page.getByText('Loading scene…')).toHaveCount(0)
  for (let i = 0; i < 9; i++) {
    await page
      .getByRole('button', { name: /^Inspect / })
      .first()
      .press('Enter')
  }
  await press('Investigation board')
  await press(/Open full case board/)

  // Verify Profile & Medals is accessible even when Case 01 was never started.
  await expect(button('Profile and medals')).toBeVisible()

  // Tag a suspect Prime suspect and check .suspect-head containment.
  await page.getByRole('tab', { name: /Suspects/ }).click()
  await page.getByRole('button', { name: 'Prime suspect' }).first().click()
  const suspectCheck = await page.evaluate(() => {
    const head = document.querySelector<HTMLElement>('.suspect-card .suspect-head')
    const stamp = head?.querySelector<HTMLElement>('.suspect-stamp')
    if (!head || !stamp) return null
    const hr = head.getBoundingClientRect()
    const sr = stamp.getBoundingClientRect()
    return {
      stampFitsHead: sr.right <= hr.right + 1 && sr.left >= hr.left - 1,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
    }
  })
  expect(suspectCheck).not.toBeNull()
  expect(suspectCheck!.stampFitsHead).toBe(true)
  expect(suspectCheck!.overflowX).toBeLessThanOrEqual(1)

  // Verify Case Pocketbook label does not wrap a nested Clear button.
  await press(/Case Pocketbook|Field notes/i)
  await page.locator('.notes-quick .present-chip').first().click()
  const notesAria = await page.evaluate(() => {
    const pad = document.querySelector<HTMLTextAreaElement>('textarea.notes-pad')
    const label = pad?.id ? document.querySelector(`label[for="${CSS.escape(pad.id)}"]`) : null
    const clearBtn = document.querySelector('button[aria-label="Clear personal notes"]')
    return {
      hasForLabel: Boolean(label),
      clearInsideLabel: Boolean(label && clearBtn && label.contains(clearBtn)),
    }
  })
  expect(notesAria.hasForLabel).toBe(true)
  expect(notesAria.clearInsideLabel).toBe(false)

  expect(errors).toEqual([])
})
