import type { BonusId, Commendation, DifferenceSpot } from './bonus'
import type { BinondoScene } from './binondo'

export type BinondoBonusMeta = {
  id: BonusId
  stageNumber: string
  chapter: 1 | 2 | 3
  title: string
  subtitle: string
  photo: string
  requires: readonly [BinondoScene, BinondoScene]
}

export const binondoBonusMeta: Record<BonusId, BinondoBonusMeta> = {
  differences: {
    id: 'differences',
    stageNumber: '03',
    chapter: 1,
    title: 'Spot the Differences',
    subtitle: 'Compare two views of the Tan & Sons auto supply counter. Find six subtle changes.',
    photo: './art/storefront.webp',
    requires: ['storefront', 'stockroom'],
  },
  reconstruction: {
    id: 'reconstruction',
    stageNumber: '06',
    chapter: 2,
    title: 'Photo Reconstruction',
    subtitle: 'Return nine scrambled pieces of the Binondo corner panciteria photo to position.',
    photo: './art/teahouse.webp',
    requires: ['teahouse', 'alley'],
  },
  timeAttack: {
    id: 'timeAttack',
    stageNumber: '09',
    chapter: 3,
    title: 'Time Attack',
    subtitle:
      'Find as many counting-room items as possible in 45 seconds, or play Relaxed (12 finds).',
    photo: './art/counting.webp',
    requires: ['annex', 'counting'],
  },
}

// Six pixel-aligned color edits composited onto storefrontdiff.webp (1672 × 941).
export const storefrontDifferences: readonly DifferenceSpot[] = [
  { id: 'mug', label: 'Tea mug color', filipino: 'Kulay ng tasa', box: [1214, 575, 1320, 660] },
  {
    id: 'tape',
    label: 'Tape measure color',
    filipino: 'Kulay ng metro',
    box: [686, 720, 756, 788],
  },
  {
    id: 'spike',
    label: 'Receipt stack color',
    filipino: 'Kulay ng mga resibo',
    box: [724, 616, 872, 744],
  },
  {
    id: 'pitcher',
    label: 'Pitcher lid color',
    filipino: 'Kulay ng takip ng pitsel',
    box: [1225, 478, 1335, 572],
  },
  {
    id: 'clip',
    label: 'Clipboard color',
    filipino: 'Kulay ng klipbord',
    box: [484, 628, 682, 758],
  },
  {
    id: 'calendar',
    label: 'Wall calendar header',
    filipino: 'Kulay ng kalendaryo',
    box: [524, 238, 631, 412],
  },
]

export const binondoMaxMasteryStars = 45

export const binondoCommendations: readonly Commendation[] = [
  {
    stars: 15,
    title: 'Binondo Ledger Commendation',
    subtitle: '15 Mastery Stars',
    citation: 'Recognized for sharp audit instincts across Binondo’s auto-supply leads.',
  },
  {
    stars: 30,
    title: 'Estero Alley Citation',
    subtitle: '30 Mastery Stars',
    citation: 'Awarded for rigorous cross-checking of receipts, witnesses, and alley cameras.',
  },
  {
    stars: 45,
    title: 'Master of Kambal na Tala',
    subtitle: '45 Mastery Stars',
    citation: 'Every main search and optional bonus stage in Case 02 perfected to five stars.',
  },
]
