import { FileCheck } from 'lucide-react'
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
  return (
    <section className="present-shelf" aria-label="Present exhibit">
      <div className="present-head">
        <FileCheck size={14} />
        <span>Present exhibit</span>
      </div>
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
    </section>
  )
}
