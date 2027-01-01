// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import {
  DualRegistryEvidence,
  SealAuditEvidence,
  TornPermitEvidence,
} from './IntramurosExhibits'

describe('IntramurosExhibits', () => {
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

  test('SealAuditEvidence links unauthorized die #09 on permit F-412 against counter die #04', async () => {
    const onLinkedChange = vi.fn()
    const onContinue = vi.fn()
    await act(async () => {
      root.render(<SealAuditEvidence onLinkedChange={onLinkedChange} onContinue={onContinue} />)
    })

    const fields = Array.from(host.querySelectorAll<HTMLButtonElement>('button.exhibit-field'))
    const genuine = fields.find((b) => b.textContent?.includes('Dry-seal die #04'))!
    const phantom = fields.find((b) => b.textContent?.includes('Dry-seal die #09'))!

    expect(host.querySelector('.link-banner')?.classList.contains('is-linked')).toBe(false)

    await act(async () => {
      genuine.click()
      phantom.click()
    })

    expect(host.querySelector('.link-banner')?.classList.contains('is-linked')).toBe(true)
    expect(host.querySelector('.link-banner')?.textContent).toContain('Unauthorized seal linked')
    expect(genuine.querySelector('.stamp-state-tag.is-verified')?.textContent).toContain('Verified')
    expect(phantom.classList.contains('is-flagged')).toBe(true)
    expect(phantom.querySelector('.stamp-state-tag.is-flagged')?.textContent).toContain('Forged')
    expect(onLinkedChange).toHaveBeenLastCalledWith(true)

    await act(async () => {
      host.querySelector<HTMLButtonElement>('.audit-next-cta')!.click()
    })
    expect(onContinue).toHaveBeenCalledTimes(1)
  })

  test('TornPermitEvidence aligns torn proof strip P-908 via the align control', async () => {
    await act(async () => {
      root.render(<TornPermitEvidence tapControls={true} />)
    })

    expect(host.textContent).toContain('Misaligned along tear')
    expect(host.querySelector('.creased-slip')?.classList.contains('is-aligned')).toBe(false)

    const alignBtn = host.querySelector<HTMLButtonElement>('button[aria-label="Align torn strip"]')!
    await act(async () => {
      alignBtn.click()
    })

    expect(host.textContent).toContain('Tear aligned')
    expect(host.querySelector('.creased-slip')?.classList.contains('is-aligned')).toBe(true)
    expect(host.textContent).toContain('R.N. · Die #09')
    expect(host.textContent).toContain('Keycard V-02')
  })

  test('DualRegistryEvidence links ₱18,000 treasury remittance against Navarro’s ₱163,000 ledger', async () => {
    await act(async () => {
      root.render(<DualRegistryEvidence />)
    })

    const fields = Array.from(host.querySelectorAll<HTMLButtonElement>('button.exhibit-field'))
    const treasury = fields.find((b) => b.textContent?.includes('₱18,000.00'))!
    const total = fields.find((b) => b.textContent?.includes('₱163,000.00'))!

    await act(async () => {
      treasury.click()
      total.click()
    })

    expect(host.querySelector('.link-banner')?.classList.contains('is-linked')).toBe(true)
    expect(host.querySelector('.link-banner')?.textContent).toContain('₱145,000 skim signed R.N.')
  })
})
