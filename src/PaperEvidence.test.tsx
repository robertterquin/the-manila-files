// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { ChargeEvidence, ReceiptEvidence } from './PaperEvidence'

describe('PaperEvidence', () => {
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
    vi.unstubAllGlobals()
  })

  test('ReceiptEvidence aligns crease and distinguishes matching vs transposed serials', async () => {
    await act(async () => {
      root.render(<ReceiptEvidence tapControls={true} />)
    })

    expect(host.textContent).toContain('Folded along crease')
    const snap = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Snap crease into alignment"]',
    )!
    await act(async () => {
      snap.click()
    })
    expect(host.textContent).toContain('Crease aligned')
    expect(host.querySelector('.creased-slip')?.classList.contains('is-aligned')).toBe(true)

    const fields = Array.from(host.querySelectorAll<HTMLButtonElement>('button.exhibit-field'))
    // Order: cab (013764), Stall duplicate A (013764), Stall duplicate B (013746)
    expect(fields).toHaveLength(3)

    await act(async () => {
      fields[0].click()
      fields[2].click()
    })
    expect(host.querySelector('.link-banner')?.classList.contains('is-linked')).toBe(false)
    expect(host.querySelector('.link-banner')?.textContent).toContain('Digits transposed (64 vs 46)')

    await act(async () => {
      fields[1].click()
    })
    expect(host.querySelector('.link-banner')?.classList.contains('is-linked')).toBe(true)
    expect(host.querySelector('.link-banner')?.textContent).toContain('identical serial #013764')
  })

  test('ChargeEvidence links a ₱1,200 job card figure with a ₱2,400 double-billed total', async () => {
    const onLinkedChange = vi.fn()
    const onContinue = vi.fn()
    await act(async () => {
      root.render(<ChargeEvidence onLinkedChange={onLinkedChange} onContinue={onContinue} />)
    })

    const banner = () => host.querySelector('.link-banner')!
    expect(banner().classList.contains('is-linked')).toBe(false)

    const fields = Array.from(host.querySelectorAll<HTMLButtonElement>('button.exhibit-field'))
    const job1200 = fields.find((b) => b.textContent?.includes('₱1,200.00'))!
    const recon2400 = fields.find((b) => b.textContent?.includes('₱2,400.00'))!

    await act(async () => {
      job1200.click()
      recon2400.click()
    })

    expect(banner().classList.contains('is-linked')).toBe(true)
    expect(banner().textContent).toContain('Contradiction linked')
    expect(job1200.classList.contains('linked')).toBe(true)
    expect(job1200.classList.contains('is-flagged')).toBe(false)
    expect(recon2400.classList.contains('linked')).toBe(true)
    expect(recon2400.classList.contains('is-flagged')).toBe(true)
    expect(onLinkedChange).toHaveBeenLastCalledWith(true)

    await act(async () => {
      host.querySelector<HTMLButtonElement>('.audit-next-cta')!.click()
    })
    expect(onContinue).toHaveBeenCalledTimes(1)
  })
})
