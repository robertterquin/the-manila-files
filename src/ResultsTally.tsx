import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'

function reducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function AnimatedPoints({ value, instant = false }: { value: number; instant?: boolean }) {
  const skip = instant || reducedMotion() || value <= 0
  const [shown, setShown] = useState(skip ? value : 0)

  useEffect(() => {
    if (skip) return
    let raf = 0
    const start = performance.now()
    const duration = 560
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setShown(Math.round(value * eased))
      if (t < 1) raf = window.requestAnimationFrame(step)
    }
    raf = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(raf)
  }, [value, skip])

  return (
    <div className="points">
      {(skip ? value : shown).toLocaleString('en-US')} <small>pts</small>
    </div>
  )
}

export function MasteryStars({ count }: { count: number }) {
  return (
    <div className="medals" aria-label={count + ' mastery stars'}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={count >= n ? 'lit star-burst' : ''}
          style={count >= n ? { animationDelay: (n - 1) * 105 + 'ms' } : undefined}
        />
      ))}
    </div>
  )
}
