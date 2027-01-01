// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { DualManifestEvidence, TornSealEvidence, WaybillAuditEvidence } from './TondoExhibits'

describe('TondoExhibits', () => {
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

  test('WaybillAuditEvidence links counterfeit Intramuros Die #09 on waybill W-714 against PPA Seal #14', async () => {
    await act(async () => {
      root.render(<WaybillAuditEvidence />)
    })

    const fields = Array.from(host.querySelectorAll<HTMLButtonElement>('button.exhibit-field'))
    const genuine = fields.find((b) => b.textContent?.includes('PPA Seal #14'))!
    const forged = fields.find((b) => b.textContent?.includes('Intramuros Die #09'))!

    expect(host.querySelector('.link-banner')?.classList.contains('is-linked')).toBe(false)

    await act(async () => {
      genuine.click()
      forged.click()
    })

    expect(host.querySelector('.link-banner')?.classList.contains('is-linked')).toBe(true)
    expect(host.querySelector('.link-banner')?.textContent).toContain(
      'Counterfeit gate clearance linked',
    )
  })

  test('TornSealEvidence aligns torn customs seal tag C-414 to reveal C.D.R. and RFID P-01', async () => {
    await act(async () => {
      root.render(<TornSealEvidence tapControls={true} />)
    })

    expect(host.textContent).toContain('Misaligned along tear')
    expect(host.querySelector('.creased-slip')?.classList.contains('is-aligned')).toBe(false)

    const alignBtn = host.querySelector<HTMLButtonElement>('button[aria-label="Align torn tag"]')!
    await act(async () => {
      alignBtn.click()
    })

    expect(host.textContent).toContain('Tear aligned')
    expect(host.querySelector('.creased-slip')?.classList.contains('is-aligned')).toBe(true)
    expect(host.textContent).toContain('C.D.R. · RFID P-01')
    expect(host.textContent).toContain('Override RFID P-01')
  })

  test('DualManifestEvidence links ₱480,000 original M-414 chassis valuation against ₱160,000 M-414-R filing', async () => {
    await act(async () => {
      root.render(<DualManifestEvidence />)
    })

    const fields = Array.from(host.querySelectorAll<HTMLButtonElement>('button.exhibit-field'))
    const original = fields.find((b) => b.textContent?.includes('₱480,000.00'))!
    const skim = fields.find((b) => b.textContent?.includes('₱320,000.00 hidden'))!

    await act(async () => {
      original.click()
      skim.click()
    })

    expect(host.querySelector('.link-banner')?.classList.contains('is-linked')).toBe(true)
    expect(host.querySelector('.link-banner')?.textContent).toContain(
      '₱320,000 concealed under C.D.R.',
    )
  })
})
