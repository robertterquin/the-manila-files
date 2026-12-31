import { useEffect, useRef } from 'react'

type Drop = {
  x: number
  y: number
  len: number
  speed: number
  alpha: number
  width: number
  layer: 0 | 1 | 2
}

type Ripple = {
  x: number
  y: number
  r: number
  maxR: number
  alpha: number
}

function reducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function NoirRain({ disabled = false }: { disabled?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (disabled || reducedMotion()) return
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let dpr = 1
    let raf = 0
    let last = performance.now()
    const drops: Drop[] = []
    const ripples: Ripple[] = []

    const seed = () => {
      drops.length = 0
      ripples.length = 0
      const count = Math.max(70, Math.min(180, Math.round((width * height) / 9500)))
      for (let i = 0; i < count; i++) {
        const roll = Math.random()
        const layer: 0 | 1 | 2 = roll < 0.5 ? 0 : roll < 0.85 ? 1 : 2
        drops.push({
          x: Math.random() * (width + 180) - 60,
          y: Math.random() * height,
          len: layer === 0 ? 14 + Math.random() * 14 : layer === 1 ? 26 + Math.random() * 20 : 44 + Math.random() * 26,
          speed: layer === 0 ? 320 + Math.random() * 140 : layer === 1 ? 560 + Math.random() * 210 : 880 + Math.random() * 260,
          alpha: layer === 0 ? 0.08 + Math.random() * 0.07 : layer === 1 ? 0.14 + Math.random() * 0.11 : 0.22 + Math.random() * 0.14,
          width: layer === 0 ? 0.7 : layer === 1 ? 1.05 : 1.5,
          layer,
        })
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, Math.round(rect.width))
      height = Math.max(1, Math.round(rect.height))
      dpr = Math.min(1.5, window.devicePixelRatio || 1)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seed()
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const windX = -0.17

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - last) / 1000))
      last = now
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height)
        const lampX = width * 0.67
        const lampY = height * 0.36

        // Draw 3-layer slanted raindrops catching warm Quiapo streetlamp light near right horizon.
        ctx.lineCap = 'round'
        for (const d of drops) {
          d.y += d.speed * dt
          d.x += d.speed * windX * dt
          if (d.y - d.len > height) {
            // Spawn subtle wet-road splash ripple along lower road surface.
            if (d.layer >= 1 && ripples.length < 22 && Math.random() < 0.28) {
              ripples.push({
                x: Math.max(20, Math.min(width - 20, d.x)),
                y: height * (0.76 + Math.random() * 0.21),
                r: 1.5,
                maxR: 10 + Math.random() * 14,
                alpha: 0.22 + Math.random() * 0.14,
              })
            }
            d.y = -d.len - Math.random() * 60
            d.x = Math.random() * (width + 220)
          } else if (d.x < -80) {
            d.x = width + 80
          }

          const distLamp = Math.hypot((d.x - lampX) / (width * 0.42), (d.y - lampY) / (height * 0.55))
          const warmth = Math.max(0, 1 - distLamp)
          const r = Math.round(186 + warmth * 69)
          const g = Math.round(206 + warmth * 14)
          const b = Math.round(220 - warmth * 105)
          const a = d.alpha * (0.82 + warmth * 0.55)

          const x2 = d.x + d.len * windX
          const y2 = d.y + d.len
          const grad = ctx.createLinearGradient(d.x, d.y, x2, y2)
          grad.addColorStop(0, `rgba(${r},${g},${b},0)`)
          grad.addColorStop(0.7, `rgba(${r},${g},${b},${a.toFixed(3)})`)
          grad.addColorStop(1, `rgba(${r},${g},${b},${(a * 0.35).toFixed(3)})`)

          ctx.strokeStyle = grad
          ctx.lineWidth = d.width
          ctx.beginPath()
          ctx.moveTo(d.x, d.y)
          ctx.lineTo(x2, y2)
          ctx.stroke()
        }

        // Draw perspective wet-asphalt splash ripples along lower road.
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i]
          rp.r += 26 * dt
          const life = 1 - rp.r / rp.maxR
          if (life <= 0) {
            ripples.splice(i, 1)
            continue
          }
          ctx.strokeStyle = `rgba(255, 224, 152, ${(rp.alpha * life).toFixed(3)})`
          ctx.lineWidth = 0.9
          ctx.beginPath()
          ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.28, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
      }
      raf = window.requestAnimationFrame(frame)
    }

    raf = window.requestAnimationFrame(frame)
    return () => {
      window.cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [disabled])

  if (disabled) return null
  return <canvas ref={canvasRef} className="noir-rain-canvas" aria-hidden="true" />
}
