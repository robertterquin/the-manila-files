// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { AnimatedPoints, MasteryStars } from './ResultsTally'

describe('ResultsTally', () => {
  let host: HTMLDivElement
  let root: Root

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    host.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  test('AnimatedPoints renders formatted score immediately in instant mode and handles zero', async () => {
    await act(async () => {
      root.render(<AnimatedPoints value={12450} instant={true} />)
    })
    expect(host.querySelector('.points')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      '12,450 pts',
    )

    await act(async () => {
      root.render(<AnimatedPoints value={0} />)
    })
    expect(host.querySelector('.points')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('0 pts')
  })

  test('AnimatedPoints eases score across animation frames to its final value', async () => {
    const frames: FrameRequestCallback[] = []
    vi.spyOn(performance, 'now').mockReturnValue(1000)
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      frames.push(cb)
      return frames.length
    })
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {})

    await act(async () => {
      root.render(<AnimatedPoints value={4000} />)
    })
    expect(host.querySelector('.points')?.textContent).toContain('0')
    expect(frames.length).toBeGreaterThan(0)

    await act(async () => {
      frames[0](1560)
    })
    expect(host.querySelector('.points')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      '4,000 pts',
    )
  })

  test('MasteryStars exposes star aria-label and lights the matching burst count', async () => {
    for (const count of [0, 3, 5]) {
      await act(async () => {
        root.render(<MasteryStars count={count} />)
      })
      const medals = host.querySelector('.medals')!
      expect(medals.getAttribute('aria-label')).toBe(`${count} mastery stars`)
      const lit = medals.querySelectorAll('svg.lit.star-burst')
      expect(lit).toHaveLength(count)
    }
  })
})
