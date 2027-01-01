import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

// Keep the pan indicator in sync with drags, keyboard focus, hints and device rotation.
export function PanControls({ viewport }: { viewport: HTMLDivElement }) {
  const [view, setView] = useState({ left: 0, width: 0, total: 0 })

  useEffect(() => {
    function measure() {
      setView({
        left: viewport.scrollLeft,
        width: viewport.clientWidth,
        total: viewport.scrollWidth,
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    if (viewport.firstElementChild) observer.observe(viewport.firstElementChild)
    viewport.addEventListener('scroll', measure)
    return () => {
      observer.disconnect()
      viewport.removeEventListener('scroll', measure)
    }
  }, [viewport])

  if (view.total <= view.width + 1) return null

  function pan(direction: number) {
    viewport.scrollBy({ left: direction * view.width * 0.72, behavior: 'instant' })
  }

  return (
    <div className="pan" role="group" aria-label="Pan across the scene">
      <button aria-label="Pan left" disabled={view.left < 1} onClick={() => pan(-1)}>
        <ChevronLeft />
      </button>
      <span className="pan-track" aria-hidden="true">
        <i
          style={{
            width: (view.width / view.total) * 100 + '%',
            left: (view.left / view.total) * 100 + '%',
          }}
        />
      </span>
      <button
        aria-label="Pan right"
        disabled={view.left + view.width >= view.total - 1}
        onClick={() => pan(1)}
      >
        <ChevronRight />
      </button>
    </div>
  )
}
