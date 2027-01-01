import type { BonusId, Commendation, DifferenceSpot } from './bonus'
import type { IntramurosScene } from './intramurosScenes'

export type IntramurosBonusMeta = {
  id: BonusId
  stageNumber: string
  chapter: 1 | 2 | 3
  title: string
  subtitle: string
  photo: string
  requires: readonly [IntramurosScene, IntramurosScene]
}

export const intramurosBonusMeta: Record<BonusId, IntramurosBonusMeta> = {
  differences: {
    id: 'differences',
    stageNumber: '03',
    chapter: 1,
    title: 'Spot the Differences',
    subtitle: 'Compare two views of the Intramuros permits counter. Find six subtle changes.',
    photo: './art/records.webp',
    requires: ['records', 'press'],
  },
  reconstruction: {
    id: 'reconstruction',
    stageNumber: '06',
    chapter: 2,
    title: 'Photo Reconstruction',
    subtitle: 'Return nine scrambled pieces of the wall-side kapehan photograph to position.',
    photo: './art/kapehan.webp',
    requires: ['kapehan', 'courtyard'],
  },
  timeAttack: {
    id: 'timeAttack',
    stageNumber: '09',
    chapter: 3,
    title: 'Time Attack',
    subtitle:
      'Find as many basement vault items as possible in 45 seconds, or play Relaxed (12 finds).',
    photo: './art/vault.webp',
    requires: ['chambers', 'vault'],
  },
}

// Six pixel-aligned photographic edits composited onto recordsdiff.webp (1672 × 941).
export const recordsDifferences: readonly DifferenceSpot[] = [
  { id: 'lamp', label: 'Banker’s lamp color', filipino: 'Kulay ng lampara', box: [528, 428, 696, 515] },
  {
    id: 'folders',
    label: 'Franchise folders color',
    filipino: 'Kulay ng mga folder',
    box: [330, 548, 560, 654],
  },
  { id: 'fan', label: 'Desk fan color', filipino: 'Kulay ng bentilador', box: [1410, 412, 1638, 764] },
  {
    id: 'stapler',
    label: 'Stapler color',
    filipino: 'Kulay ng stapler',
    box: [1178, 688, 1292, 754],
  },
  {
    id: 'notepad',
    label: 'Legal pad color',
    filipino: 'Kulay ng notpad',
    box: [788, 684, 1046, 798],
  },
  {
    id: 'stampRack',
    label: 'Stamp rack color',
    filipino: 'Kulay ng lalagyan ng selyo',
    box: [1070, 572, 1218, 708],
  },
]

export const intramurosMaxMasteryStars = 45

export const intramurosCommendations: readonly Commendation[] = [
  {
    stars: 15,
    title: 'Intramuros Seal Commendation',
    subtitle: '15 Mastery Stars',
    citation: 'Recognized for forensic precision auditing municipal permits and print proofs.',
  },
  {
    stars: 30,
    title: 'Walled City Archival Citation',
    subtitle: '30 Mastery Stars',
    citation: 'Awarded for reconciling courtyard testimonies, keycard logs, and vault cameras.',
  },
  {
    stars: 45,
    title: 'Master of Selyo ng Lungsod',
    subtitle: '45 Mastery Stars',
    citation: 'Every main search and optional bonus stage in Case 03 perfected to five stars.',
  },
]
