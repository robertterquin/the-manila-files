import type { CaseId } from './season'

export type CareerRank = {
  tier: 1 | 2 | 3 | 4 | 5
  code: string
  title: string
  minStars: number
  citation: string
}

export const careerRanks: readonly CareerRank[] = [
  {
    tier: 1,
    code: 'RANK I',
    title: 'Probationary Detective',
    minStars: 0,
    citation: 'Assigned to night-shift field inquiries across Quiapo and Binondo.',
  },
  {
    tier: 2,
    code: 'RANK II',
    title: 'Field Investigator',
    minStars: 10,
    citation: 'Trusted with independent witness interviews and forensic paper audits.',
  },
  {
    tier: 3,
    code: 'RANK III',
    title: 'Senior Detective',
    minStars: 25,
    citation: 'Cleared to cross-examine multi-district billing and camera trails.',
  },
  {
    tier: 4,
    code: 'RANK IV',
    title: 'Homicide Lead',
    minStars: 50,
    citation: 'Commanding Metro Manila after-dark case reconstructions.',
  },
  {
    tier: 5,
    code: 'RANK V',
    title: 'Manila Chief Inspector',
    minStars: 75,
    citation: 'Season 01 master investigator — highest precinct commendation.',
  },
]

export function careerRank(stars: number): CareerRank {
  const safe = Math.max(0, Math.floor(stars))
  let current = careerRanks[0]
  for (const rank of careerRanks) {
    if (safe >= rank.minStars) current = rank
  }
  return current
}

export function nextCareerRank(stars: number): CareerRank | null {
  const current = careerRank(stars)
  return careerRanks.find((r) => r.minStars > current.minStars) ?? null
}

export function careerRankProgress(stars: number) {
  const safe = Math.max(0, Math.floor(stars))
  const current = careerRank(safe)
  const next = nextCareerRank(safe)
  if (!next) return { current, next: null, pct: 100, remaining: 0 }
  const span = Math.max(1, next.minStars - current.minStars)
  const pct = Math.max(0, Math.min(100, Math.round(((safe - current.minStars) / span) * 100)))
  return { current, next, pct, remaining: Math.max(0, next.minStars - safe) }
}

export const challengeIds = ['clean-sweep', 'no-hints', 'night-shift'] as const
export type ChallengeId = (typeof challengeIds)[number]

export type ChallengeMeta = {
  id: ChallengeId
  label: string
  rule: string
}

export const challengeMeta: Record<ChallengeId, ChallengeMeta> = {
  'clean-sweep': {
    id: 'clean-sweep',
    label: 'Clean Sweep',
    rule: 'Clear all 9 objects with zero misses.',
  },
  'no-hints': {
    id: 'no-hints',
    label: 'No-Hint Run',
    rule: 'Clear all 9 objects without using a hint.',
  },
  'night-shift': {
    id: 'night-shift',
    label: 'Night Shift',
    rule: 'Clear all 9 objects in under 60 seconds.',
  },
}

export type ChallengeMap = Record<string, ChallengeId[]>

export const challengeStorageKey = 'manila-files:challenges:v1'
export const totalSeasonChallengeRibbons = 24 * challengeIds.length

export function challengeKey(caseId: CaseId, scene: string) {
  return `${caseId}:${scene}`
}

export function evaluateRoundChallenges(round: {
  queue: readonly unknown[]
  misses: number
  hintsSpent: number
  elapsed: number
}): ChallengeId[] {
  if (round.queue.length > 0) return []
  const earned: ChallengeId[] = []
  if (round.misses === 0) earned.push('clean-sweep')
  if (round.hintsSpent === 0) earned.push('no-hints')
  if (round.elapsed < 60_000) earned.push('night-shift')
  return earned
}

export function loadChallenges(): ChallengeMap {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(challengeStorageKey) || '{}')
    if (!parsed || typeof parsed !== 'object') return {}
    const out: ChallengeMap = {}
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(v)) {
        const clean = v.filter((id): id is ChallengeId =>
          challengeIds.includes(id as ChallengeId),
        )
        if (clean.length) out[k] = Array.from(new Set(clean))
      }
    }
    return out
  } catch {
    return {}
  }
}

export function saveChallenges(map: ChallengeMap) {
  try {
    window.localStorage.setItem(challengeStorageKey, JSON.stringify(map))
  } catch {
    /* Ignore storage restrictions. */
  }
}

export function recordChallengeRun(
  caseId: CaseId,
  scene: string,
  round: {
    queue: readonly unknown[]
    misses: number
    hintsSpent: number
    elapsed: number
  },
): { earned: ChallengeId[]; newlyUnlocked: ChallengeId[]; all: ChallengeMap } {
  const earned = evaluateRoundChallenges(round)
  const all = loadChallenges()
  if (!earned.length) return { earned, newlyUnlocked: [], all }
  const key = challengeKey(caseId, scene)
  const existing = all[key] ?? []
  const newlyUnlocked = earned.filter((id) => !existing.includes(id))
  if (newlyUnlocked.length) {
    all[key] = [...existing, ...newlyUnlocked]
    saveChallenges(all)
  }
  return { earned, newlyUnlocked, all }
}

export function countChallengeRibbons(map: ChallengeMap) {
  const earned = Object.values(map).reduce((sum, list) => sum + list.length, 0)
  return { earned, total: totalSeasonChallengeRibbons }
}
