import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'

export type LoupePos = { x: number; y: number; u: number; v: number }

export function useSearchViewport({
  viewport,
  image,
  ready,
  paused,
  still,
  onHint,
  onPinchStart,
}: {
  viewport: HTMLDivElement | null
  image: RefObject<HTMLImageElement | null>
  ready: boolean
  paused: boolean
  still: boolean
  onHint?: () => void
  onPinchStart?: () => void
}) {
  const pinch = useRef<{ dist: number; zoom: number } | null>(null)
  const pendingFocus = useRef<{ x: number; y: number } | null>(null)
  const zoomRef = useRef(1)
  const hintRef = useRef(onHint)
  hintRef.current = onHint
  const pinchStartRef = useRef(onPinchStart)
  pinchStartRef.current = onPinchStart
  const resizeRef = useRef<(scale: number) => void>(() => {})
  const [zoom, setZoom] = useState(1)
  const [loupeOn, setLoupeOn] = useState(false)
  const [loupePos, setLoupePos] = useState<LoupePos | null>(null)
  const [wideTray, setWideTray] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= 1024,
  )

  useEffect(() => {
    zoomRef.current = zoom
  }, [zoom])

  useEffect(() => {
    const onResize = () => setWideTray(window.innerWidth >= 1024)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || !ready || e.ctrlKey || e.metaKey || e.altKey) return
      const target = e.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable)
        return
      if (e.key === 'l' || e.key === 'L') {
        setLoupeOn((v) => !v)
        setLoupePos(null)
      } else if (e.key === 'h' || e.key === 'H') {
        hintRef.current?.()
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault()
        resizeRef.current(zoomRef.current + 0.5)
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault()
        resizeRef.current(zoomRef.current - 0.5)
      } else if (e.key === '0') {
        resizeRef.current(1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [paused, ready])

  useLayoutEffect(() => {
    const target = pendingFocus.current
    const el = image.current
    if (!target || !viewport || !el || typeof viewport.scrollTo !== 'function') return
    pendingFocus.current = null
    viewport.scrollTo({
      left: el.parentElement!.offsetLeft + target.x * el.clientWidth - viewport.clientWidth / 2,
      top: el.parentElement!.offsetTop + target.y * el.clientHeight - viewport.clientHeight / 2,
      behavior: 'instant',
    })
  }, [zoom, viewport, image])

  function focusAt(x: number, y: number) {
    const v = viewport
    const img = image.current
    if (!v || !img || typeof v.scrollTo !== 'function') return
    v.scrollTo({
      left: img.parentElement!.offsetLeft + x * img.clientWidth - v.clientWidth / 2,
      top: img.parentElement!.offsetTop + y * img.clientHeight - v.clientHeight / 2,
      behavior: still ? 'instant' : 'smooth',
    })
  }

  function resize(scale: number) {
    const clamped = Math.max(1, Math.min(3, Math.round(scale * 4) / 4))
    const v = viewport
    const img = image.current
    if (!v || !img || !img.clientWidth || !img.clientHeight) {
      setZoom(clamped)
      return
    }
    const x = (v.scrollLeft + v.clientWidth / 2 - img.parentElement!.offsetLeft) / img.clientWidth
    const y = (v.scrollTop + v.clientHeight / 2 - img.parentElement!.offsetTop) / img.clientHeight
    pendingFocus.current = { x, y }
    setZoom(clamped)
  }
  resizeRef.current = resize

  useEffect(() => {
    if (!viewport || !ready || paused) return
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey && !(Math.abs(e.deltaY) >= 24 && Math.abs(e.deltaX) === 0))
        return
      e.preventDefault()
      const step = e.deltaY < 0 ? 0.25 : -0.25
      const next = Math.max(1, Math.min(3, Math.round((zoomRef.current + step) * 4) / 4))
      if (next === zoomRef.current) return
      const img = image.current
      if (!img) {
        setZoom(next)
        return
      }
      const rect = img.getBoundingClientRect()
      const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
      const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
      pendingFocus.current = { x, y }
      setZoom(next)
    }
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        pinchStartRef.current?.()
        setLoupePos(null)
        const [a, b] = [e.touches[0], e.touches[1]]
        pinch.current = {
          dist: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
          zoom: zoomRef.current,
        }
      }
    }
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinch.current && pinch.current.dist > 10) {
        e.preventDefault()
        const [a, b] = [e.touches[0], e.touches[1]]
        const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
        const next = Math.max(
          1,
          Math.min(3, Math.round(pinch.current.zoom * (dist / pinch.current.dist) * 4) / 4),
        )
        setZoom(next)
      }
    }
    const onTouchEnd = () => {
      pinch.current = null
    }
    viewport.addEventListener('wheel', onWheel, { passive: false })
    viewport.addEventListener('touchstart', onTouchStart, { passive: true })
    viewport.addEventListener('touchmove', onTouchMove, { passive: false })
    viewport.addEventListener('touchend', onTouchEnd)
    viewport.addEventListener('touchcancel', onTouchEnd)
    return () => {
      viewport.removeEventListener('wheel', onWheel)
      viewport.removeEventListener('touchstart', onTouchStart)
      viewport.removeEventListener('touchmove', onTouchMove)
      viewport.removeEventListener('touchend', onTouchEnd)
      viewport.removeEventListener('touchcancel', onTouchEnd)
    }
  }, [viewport, image, ready, paused])

  return {
    zoom,
    resize,
    focusAt,
    loupeOn,
    setLoupeOn,
    loupePos,
    setLoupePos,
    wideTray,
  }
}
