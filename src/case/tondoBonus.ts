import type { BonusId, Commendation, DifferenceSpot } from './bonus'
import type { TondoScene } from './tondoScenes'

export type TondoBonusMeta = {
  id: BonusId
  stageNumber: string
  chapter: 1 | 2 | 3
  title: string
  subtitle: string
  photo: string
  requires: readonly [TondoScene, TondoScene]
}

export const tondoBonusMeta: Record<BonusId, TondoBonusMeta> = {
  differences: {
    id: 'differences',
    stageNumber: '03',
    chapter: 1,
    title: 'Spot the Differences',
    subtitle: 'Compare two views of the Pier 14 gatehouse. Find five subtle changes.',
    photo: './art/piergate.webp',
    requires: ['piergate', 'warehouse'],
  },
  reconstruction: {
    id: 'reconstruction',
    stageNumber: '06',
    chapter: 2,
    title: 'Photo Reconstruction',
    subtitle: 'Return nine scrambled pieces of the pier-side carenderia photograph to position.',
    photo: './art/carenderia.webp',
    requires: ['carenderia', 'dockyard'],
  },
  timeAttack: {
    id: 'timeAttack',
    stageNumber: '09',
    chapter: 3,
    title: 'Time Attack',
    subtitle:
      'Find as many Berth 4 control room items as possible in 45 seconds, or play Relaxed (12 finds).',
    photo: './art/berth.webp',
    requires: ['brokerage', 'berth'],
  },
}

// Five pixel-aligned photographic edits composited onto piergatediff.webp (1672 × 941).
export const piergateDifferences: readonly DifferenceSpot[] = [
  { id: 'cone', label: 'Traffic cone color', filipino: 'Kulay ng kono', box: [78, 520, 148, 638] },
  {
    id: 'barrier',
    label: 'Boom barrier stripes',
    filipino: 'Guhit ng harang',
    box: [156, 474, 622, 508],
  },
  {
    id: 'thermos',
    label: 'Missing stainless thermos',
    filipino: 'Nawawalang termos',
    box: [962, 532, 1016, 680],
  },
  {
    id: 'raincoat',
    label: 'Hanging raincoat color',
    filipino: 'Kulay ng kapote',
    box: [1248, 315, 1358, 646],
  },
  {
    id: 'mug',
    label: 'Coffee mug glaze',
    filipino: 'Kulay ng tasa',
    box: [1222, 662, 1312, 756],
  },
]

export const tondoMaxMasteryStars = 45

export const tondoCommendations: readonly Commendation[] = [
  {
    stars: 15,
    title: 'North Harbor Gate Citation',
    subtitle: '15 Mastery Stars',
    citation: 'Recognized for sharp cargo audits across Pier 14’s gatehouse and Customs Bay 7.',
  },
  {
    stars: 30,
    title: 'Manila Bay Berth Commendation',
    subtitle: '30 Mastery Stars',
    citation: 'Awarded for synchronizing apron sightings, RFID logs, and Berth 4 surveillance.',
  },
  {
    stars: 45,
    title: 'Master of Huling Pantalan',
    subtitle: '45 Mastery Stars',
    citation: 'Every main search and optional bonus stage in the Season 01 Finale perfected to five stars.',
  },
]
