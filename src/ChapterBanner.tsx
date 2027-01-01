import { useEffect, useState } from 'react'
import { BookmarkCheck, FlaskConical, ShieldAlert, X } from 'lucide-react'
import { sound } from './audio'

export type MilestoneKind = 'chapter' | 'lab' | 'finale'

export type MilestoneSpec = {
  id: string
  unlocked: boolean
  tag: string
  title: string
  subtitle: string
  kind: MilestoneKind
}

const seenByCase = new Map<string, Set<string>>()

export function resetMilestoneMemory() {
  seenByCase.clear()
}

export function useMilestoneBanner(
  caseKey: string,
  milestones: readonly MilestoneSpec[],
  opts?: { soundOn?: boolean; sfxVolume?: number; still?: boolean },
) {
  const [active, setActive] = useState<MilestoneSpec | null>(null)
  const signature = milestones.map((m) => (m.unlocked ? '1' : '0')).join('')

  useEffect(() => {
    const anyUnlocked = milestones.some((m) => m.unlocked)
    let seen = seenByCase.get(caseKey)

    if (!seen) {
      seen = new Set(milestones.filter((m) => m.unlocked).map((m) => m.id))
      seenByCase.set(caseKey, seen)
      return
    }

    if (!anyUnlocked) {
      seen.clear()
      return
    }

    let newest: MilestoneSpec | null = null
    for (const m of milestones) {
      if (m.unlocked && !seen.has(m.id)) {
        seen.add(m.id)
        newest = m
      }
    }

    if (newest) {
      setActive(newest)
      if (opts?.soundOn) {
        sound('paper', true, (opts.sfxVolume ?? 0.8) * 0.75)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseKey, signature])

  useEffect(() => {
    if (!active) return
    const ms = opts?.still ? 3000 : 4400
    const t = window.setTimeout(() => setActive(null), ms)
    return () => window.clearTimeout(t)
  }, [active, opts?.still])

  return {
    milestone: active,
    dismissMilestone: () => setActive(null),
  }
}

export function ChapterBanner({
  milestone,
  onDismiss,
}: {
  milestone: MilestoneSpec | null
  onDismiss: () => void
}) {
  if (!milestone) return null
  const Icon =
    milestone.kind === 'lab'
      ? FlaskConical
      : milestone.kind === 'finale'
        ? ShieldAlert
        : BookmarkCheck

  return (
    <aside
      className={'chapter-banner is-' + milestone.kind}
      role="region"
      aria-live="polite"
      aria-label={`${milestone.tag}: ${milestone.title}`}
      onClick={onDismiss}
    >
      <span className="chapter-banner-icon" aria-hidden="true">
        <Icon size={18} />
      </span>
      <div className="chapter-banner-copy">
        <small>{milestone.tag}</small>
        <h3>{milestone.title}</h3>
        <p>{milestone.subtitle}</p>
      </div>
      <button
        type="button"
        className="chapter-banner-close"
        aria-label="Dismiss chapter notice"
        onClick={(e) => {
          e.stopPropagation()
          onDismiss()
        }}
      >
        <X size={15} />
      </button>
    </aside>
  )
}
