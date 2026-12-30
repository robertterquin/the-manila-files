import { mastery } from './search'

export const bonusIds = ['differences', 'reconstruction', 'timeAttack'] as const
export type BonusId = (typeof bonusIds)[number]

export type BonusMeta = {
  id: BonusId
  stageNumber: string
  chapter: 1 | 2 | 3
  title: string
  subtitle: string
  photo: string
  requires: readonly ['terminal' | 'counter' | 'garage', 'cab' | 'shelf' | 'office']
}

export const bonusMeta: Record<BonusId, BonusMeta> = {
  differences: {
    id: 'differences',
    stageNumber: '03',
    chapter: 1,
    title: 'Spot the Differences',
    subtitle: 'Compare two views of the Quiapo terminal curb. Find six subtle changes.',
    photo: './art/terminal.webp',
    requires: ['terminal', 'cab'],
  },
  reconstruction: {
    id: 'reconstruction',
    stageNumber: '06',
    chapter: 2,
    title: 'Photo Reconstruction',
    subtitle: 'Return nine scrambled pieces of the carinderia storefront photo to position.',
    photo: './art/counter.webp',
    requires: ['counter', 'shelf'],
  },
  timeAttack: {
    id: 'timeAttack',
    stageNumber: '09',
    chapter: 3,
    title: 'Time Attack',
    subtitle: 'Find as many garage items as possible in 45 seconds, or play Relaxed (12 finds).',
    photo: './art/garage.webp',
    requires: ['garage', 'office'],
  },
}

export type DifferenceSpot = {
  id: string
  label: string
  filipino: string
  box: readonly [left: number, top: number, right: number, bottom: number]
}

// Six clean, pixel-aligned edits composited onto terminaldiff.webp (1672 × 941).
export const terminalDifferences: readonly DifferenceSpot[] = [
  { id: 'mug', label: 'Enamel mug color', filipino: 'Kulay ng tasa', box: [1193, 532, 1291, 612] },
  { id: 'bucket', label: 'Pail color', filipino: 'Kulay ng balde', box: [699, 532, 777, 653] },
  {
    id: 'slipper',
    label: 'Flip-flop color',
    filipino: 'Kulay ng tsinelas',
    box: [679, 756, 792, 815],
  },
  { id: 'clock', label: 'Wall clock hands', filipino: 'Orasan sa dingding', box: [1417, 39, 1621, 250] },
  { id: 'ball', label: 'Basketball color', filipino: 'Kulay ng bola', box: [954, 755, 1102, 908] },
  { id: 'umbrella', label: 'Umbrella color', filipino: 'Kulay ng payong', box: [539, 425, 663, 878] },
]

export const maxMasteryStars = 45

export type Commendation = {
  stars: 15 | 30 | 45
  title: string
  subtitle: string
  citation: string
}

export const commendations: readonly Commendation[] = [
  {
    stars: 15,
    title: 'Quiapo Field Commendation',
    subtitle: '15 Mastery Stars',
    citation: 'Recognized for sharp observational discipline across Quiapo’s first leads.',
  },
  {
    stars: 30,
    title: 'Senior Investigator Citation',
    subtitle: '30 Mastery Stars',
    citation: 'Awarded for consistent accuracy and mastery across scenes and forensic reviews.',
  },
  {
    stars: 45,
    title: 'Master of the Manila Files',
    subtitle: '45 Mastery Stars',
    citation: 'Every main search and optional bonus stage in Case 01 perfected to five stars.',
  },
]

export function bonusFindScore(params: {
  findPoints: number
  elapsedMs: number
  misses: number
  hintsSpent: number
}) {
  const speed = Math.max(0, 12000 - 100 * Math.floor(Math.max(0, params.elapsedMs) / 1000))
  const accuracy = params.misses === 0 ? 1000 : 0
  const unused = 500 * Math.max(0, 3 - params.hintsSpent)
  return {
    speed,
    accuracy,
    unused,
    total: params.findPoints + speed + accuracy + unused,
  }
}

export function timeAttackScore(finds: number, mode: 'timed' | 'relaxed') {
  const cleared = mode === 'timed' ? finds >= 3 : finds >= 12
  return {
    cleared,
    points: cleared ? finds * 2500 : 0,
  }
}

export function bonusMastery(score: number) {
  return mastery(score)
}
