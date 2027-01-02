import { useEffect, useState, type RefObject } from 'react'

type Props = {
  speaker: string
  text: string
  translation?: string
  showTranslation: boolean
  instant?: boolean
  reaction?: boolean
  blockRef?: RefObject<HTMLQuoteElement | null>
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function SpokenLine({
  speaker,
  text,
  translation,
  showTranslation,
  instant = false,
  reaction = false,
  blockRef,
}: Props) {
  const skipAnim = instant || prefersReducedMotion()
  const [state, setState] = useState({ text, shown: skipAnim ? text.length : 0 })
  const shown = skipAnim ? text.length : state.text === text ? state.shown : 0
  const typing = !skipAnim && shown < text.length

  useEffect(() => {
    if (skipAnim) return
    const id = window.setInterval(() => {
      setState((cur) => {
        const base = cur.text === text ? cur.shown : 0
        if (base >= text.length) {
          window.clearInterval(id)
          return cur
        }
        return { text, shown: Math.min(text.length, base + 2) }
      })
    }, 16)
    return () => window.clearInterval(id)
  }, [text, skipAnim])

  const revealAll = () => {
    if (typing) setState({ text, shown: text.length })
  }

  return (
    <blockquote
      ref={blockRef}
      tabIndex={typing ? 0 : undefined}
      role={typing ? 'button' : undefined}
      aria-label={typing ? 'Reveal full dialogue line' : undefined}
      className={
        'spoken-quote' + (typing ? ' is-typing' : '') + (reaction ? ' is-reaction' : '')
      }
      title={typing ? 'Click or press Enter to finish line immediately' : undefined}
      onClick={revealAll}
      onKeyDown={(e) => {
        if (typing && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          revealAll()
        }
      }}
    >
      <b aria-hidden="true">{speaker}</b>
      <span aria-hidden="true">
        “{text.slice(0, shown)}
        {typing && <span className="type-cursor" aria-hidden="true" />}”
      </span>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {speaker}: {text}
        {showTranslation && translation ? ` — ${translation}` : ''}
      </span>
      {showTranslation && translation && <em aria-hidden="true">{translation}</em>}
    </blockquote>
  )
}
