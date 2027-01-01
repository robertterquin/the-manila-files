import { FileSearch, Keyboard, Search } from 'lucide-react'

type ShortcutRow = {
  keys: readonly string[]
  action: string
}

const searchShortcuts: readonly ShortcutRow[] = [
  { keys: ['L'], action: 'Toggle 2.4× optical Magnifying Loupe' },
  { keys: ['H'], action: 'Use a hint and smoothly center the target in view' },
  { keys: ['+', '-', '0'], action: 'Zoom in, zoom out, or reset photograph to 1.0×' },
  { keys: ['Wheel', 'Pinch'], action: 'Zoom smoothly into the photograph (1.0× – 3.0×)' },
  { keys: ['1.0×'], action: 'Tap zoom readout pill for instant 2.0× ↔ 1.0× toggle' },
  { keys: ['Drag', 'Arrows'], action: 'Pan horizontally and vertically across wide scenes' },
  { keys: ['Tab', 'Enter'], action: 'Focus and inspect scene objects using keyboard only' },
  { keys: ['Tap label'], action: 'Preview close-up crop and bilingual English/Filipino name (free)' },
]

const deskShortcuts: readonly ShortcutRow[] = [
  { keys: ['Click quote'], action: 'Finish typewriter witness dialogue immediately' },
  { keys: ['Tap fields'], action: 'Highlight & link matching serials or contradictory totals on paper exhibits' },
  { keys: ['Tap CCTV frame'], action: 'Tag suspects directly on active security stills' },
  { keys: ['Esc'], action: 'Pause active investigation or close the open sheet' },
  { keys: ['?'], action: 'Open or close this keyboard shortcuts sheet' },
]

export function ShortcutSheet() {
  return (
    <div className="shortcut-sheet" aria-label="Keyboard and detective controls">
      <section className="shortcut-group">
        <h3>
          <Search size={15} /> Scene Search &amp; Loupe
        </h3>
        <ul>
          {searchShortcuts.map((row) => (
            <li key={row.action}>
              <span className="shortcut-keys">
                {row.keys.map((k) => (
                  <kbd key={k}>{k}</kbd>
                ))}
              </span>
              <span>{row.action}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="shortcut-group">
        <h3>
          <FileSearch size={15} /> Investigation, Exhibits &amp; Global
        </h3>
        <ul>
          {deskShortcuts.map((row) => (
            <li key={row.action}>
              <span className="shortcut-keys">
                {row.keys.map((k) => (
                  <kbd key={k}>{k}</kbd>
                ))}
              </span>
              <span>{row.action}</span>
            </li>
          ))}
        </ul>
      </section>

      <p className="shortcut-tip">
        <Keyboard size={14} /> Press <kbd>?</kbd> anywhere outside a text box to toggle this guide.
      </p>
    </div>
  )
}
