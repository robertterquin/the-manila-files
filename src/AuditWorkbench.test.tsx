// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { AuditWorkbench } from './AuditWorkbench'
import { WaybillAuditEvidence } from './TondoExhibits'

function WorkbenchHarness() {
  const [linked, setLinked] = useState(false)
  return (
    <AuditWorkbench
      step1Label="Compare waybills"
      step2Label="Question Cardo & answer"
      linked={linked}
      linkedSummary="Waybill W-714 reused counterfeit Intramuros Die #09."
      exhibits={(goStep2) => (
        <WaybillAuditEvidence onLinkedChange={setLinked} onContinue={goStep2} />
      )}
      interview={<div data-testid="witness-box">Mang Cardo interview</div>}
      finding={<div data-testid="finding-box">Choose case finding</div>}
    />
  )
}

describe('AuditWorkbench', () => {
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

  test('starts on Step 1, hides Step 2 panel, and lets the user skip ahead and peek back', async () => {
    await act(async () => {
      root.render(<WorkbenchHarness />)
    })

    const tabs = Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
    const panels = Array.from(host.querySelectorAll<HTMLElement>('[role="tabpanel"]'))
    expect(tabs).toHaveLength(2)
    expect(tabs[0].getAttribute('aria-selected')).toBe('true')
    expect(tabs[1].getAttribute('aria-selected')).toBe('false')
    expect(tabs[0].getAttribute('aria-controls')).toBe(panels[0].id)
    expect(panels[0].getAttribute('aria-labelledby')).toBe(tabs[0].id)
    expect(panels[0].hidden).toBe(false)
    expect(panels[1].hidden).toBe(true)

    await act(async () => {
      tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    })
    expect(tabs[1].getAttribute('aria-selected')).toBe('true')
    expect(panels[1].hidden).toBe(false)

    await act(async () => {
      tabs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }))
    })
    expect(tabs[0].getAttribute('aria-selected')).toBe('true')
    expect(panels[0].hidden).toBe(false)

    const skipBtn = host.querySelector<HTMLButtonElement>('.audit-skip-btn')!
    expect(skipBtn.textContent).toContain('Continue to Step 2: Question Cardo & answer')

    await act(async () => {
      skipBtn.click()
    })

    expect(tabs[1].getAttribute('aria-selected')).toBe('true')
    expect(panels[0].hidden).toBe(true)
    expect(panels[1].hidden).toBe(false)
    expect(host.querySelector('.audit-peek-bar')?.classList.contains('is-verified')).toBe(false)
    expect(host.querySelector('[data-testid="witness-box"]')?.textContent).toContain('Mang Cardo')

    const peekBtn = host.querySelector<HTMLButtonElement>('.audit-peek-btn')!
    await act(async () => {
      peekBtn.click()
    })

    expect(tabs[0].getAttribute('aria-selected')).toBe('true')
    expect(panels[0].hidden).toBe(false)
    expect(panels[1].hidden).toBe(true)
  })

  test('linking exhibits marks Step 1 done, advances via Next CTA, and preserves linked state on peek back', async () => {
    await act(async () => {
      root.render(<WorkbenchHarness />)
    })

    const fields = Array.from(host.querySelectorAll<HTMLButtonElement>('button.exhibit-field'))
    const genuine = fields.find((b) => b.textContent?.includes('PPA Seal #14'))!
    const forged = fields.find((b) => b.textContent?.includes('Intramuros Die #09'))!

    await act(async () => {
      genuine.click()
      forged.click()
    })

    const tabs = Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
    expect(tabs[0].classList.contains('is-done')).toBe(true)
    expect(host.querySelector('.audit-skip-btn')).toBeNull()

    const nextCta = host.querySelector<HTMLButtonElement>('.audit-next-cta')!
    expect(nextCta.textContent).toContain('Next: Question Cardo')

    await act(async () => {
      nextCta.click()
    })

    const panels = Array.from(host.querySelectorAll<HTMLElement>('[role="tabpanel"]'))
    expect(panels[0].hidden).toBe(true)
    expect(panels[1].hidden).toBe(false)
    const peekBar = host.querySelector('.audit-peek-bar')!
    expect(peekBar.classList.contains('is-verified')).toBe(true)
    expect(peekBar.textContent).toContain('Step 1 verified:')
    expect(peekBar.textContent).toContain('Waybill W-714 reused counterfeit Intramuros Die #09.')

    // Peek back at Step 1 and confirm the linked stamps stayed selected in memory.
    await act(async () => {
      host.querySelector<HTMLButtonElement>('.audit-peek-btn')!.click()
    })
    expect(panels[0].hidden).toBe(false)
    expect(host.querySelector('.audit-top-prompt')?.classList.contains('is-linked')).toBe(true)
    expect(forged.classList.contains('is-flagged')).toBe(true)
  })

  test('inline object-creating onLinkedChange callback does not trigger an infinite re-render loop', async () => {
    let renders = 0
    function InlineCallbackHarness() {
      renders += 1
      const [map, setMap] = useState<Record<string, boolean>>({})
      return (
        <AuditWorkbench
          step1Label="Compare waybills"
          step2Label="Question Cardo & answer"
          linked={!!map.waybill}
          exhibits={(goStep2) => (
            <WaybillAuditEvidence
              onLinkedChange={(v) => setMap((cur) => ({ ...cur, waybill: v }))}
              onContinue={goStep2}
            />
          )}
          interview={<div>Cardo</div>}
          finding={<div>Finding</div>}
        />
      )
    }

    await act(async () => {
      root.render(<InlineCallbackHarness />)
    })
    expect(renders).toBeLessThanOrEqual(4)
  })
})
