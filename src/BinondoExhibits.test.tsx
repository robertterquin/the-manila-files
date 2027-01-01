// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import {
  InvoiceAuditEvidence,
  TornStubEvidence,
  TwinLedgerEvidence,
} from './BinondoExhibits'

describe('BinondoExhibits', () => {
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

  test('InvoiceAuditEvidence links duplicate J-184 billing across Quiapo and Binondo fleets', async () => {
    await act(async () => {
      root.render(<InvoiceAuditEvidence />)
    })

    const fields = Array.from(host.querySelectorAll<HTMLButtonElement>('button.exhibit-field'))
    const quiapo = fields.find((b) => b.textContent?.includes('Fleet Q-09'))!
    const binondo = fields.find((b) => b.textContent?.includes('Fleet B-14'))!

    expect(host.querySelector('.link-banner')?.classList.contains('is-linked')).toBe(false)

    await act(async () => {
      quiapo.click()
      binondo.click()
    })

    expect(host.querySelector('.link-banner')?.classList.contains('is-linked')).toBe(true)
    expect(host.querySelector('.link-banner')?.textContent).toContain('Duplicate linked')
  })

  test('TornStubEvidence aligns the carbon stub tear via the align control', async () => {
    await act(async () => {
      root.render(<TornStubEvidence tapControls={true} />)
    })

    expect(host.textContent).toContain('Misaligned along tear')
    expect(host.querySelector('.creased-slip')?.classList.contains('is-aligned')).toBe(false)

    const alignBtn = host.querySelector<HTMLButtonElement>('button[aria-label="Align torn stub"]')!
    await act(async () => {
      alignBtn.click()
    })

    expect(host.textContent).toContain('Tear aligned')
    expect(host.querySelector('.creased-slip')?.classList.contains('is-aligned')).toBe(true)
  })

  test('TwinLedgerEvidence links verified ₱9,600 stock against the ₱28,000 fleet payout', async () => {
    await act(async () => {
      root.render(<TwinLedgerEvidence />)
    })

    const fields = Array.from(host.querySelectorAll<HTMLButtonElement>('button.exhibit-field'))
    const shop = fields.find((b) => b.textContent?.includes('₱9,600.00'))!
    const fleet = fields.find((b) => b.textContent?.includes('₱28,000.00'))!

    await act(async () => {
      shop.click()
      fleet.click()
    })

    expect(host.querySelector('.link-banner')?.classList.contains('is-linked')).toBe(true)
    expect(host.querySelector('.link-banner')?.textContent).toContain('₱18,400 skim by M.C.')
  })
})
