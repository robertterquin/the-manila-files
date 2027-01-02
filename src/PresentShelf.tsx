import { useState } from 'react'
import { ChevronDown, ChevronUp, FileCheck } from 'lucide-react'
import { sound } from './audio'

export type PresentOption = {
  id: string
  label: string
  answer: string
  translation: string
}

export function PresentShelf({
  items,
  activeId,
  onPresent,
}: {
  items: readonly PresentOption[]
  activeId: string | null
  onPresent: (item: PresentOption) => void
}) {
  const [open, setOpen] = useState(Boolean(activeId))
  const [prevActiveId, setPrevActiveId] = useState(activeId)
  if (activeId !== prevActiveId) {
    setPrevActiveId(activeId)
    if (activeId) setOpen(true)
  }
  const expanded = open

  return (
    <section className="present-shelf" aria-label="Present exhibit">
      <button
        type="button"
        className="present-toggle"
        aria-expanded={expanded}
        onClick={() => {
          sound('paper', true, 0.4)
          setOpen((v) => !v)
        }}
      >
        <span className="present-toggle-label">
          <FileCheck size={14} />
          <span>Show an exhibit</span>
          <small>Optional · {items.length}</small>
        </span>
        {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
      </button>
      {expanded && (
        <div className="present-chips">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className={'present-chip' + (activeId === item.id ? ' active' : '')}
              aria-pressed={activeId === item.id}
              onClick={() => {
                sound('paper', true, 0.55)
                onPresent(item)
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
