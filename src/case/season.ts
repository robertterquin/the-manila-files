import { maxMasteryStars } from './bonus'
import { binondoMaxMasteryStars } from './binondoBonus'
import { binondoEarnedStars, type BinondoState } from './binondo'
import { earnedStars, type FileState } from './investigation'

export type CaseId = 'quiapo' | 'binondo'

export const seasonCases = [
  {
    id: 'quiapo' as const,
    code: 'Case 01 · Quiapo',
    title: 'Huling Biyahe',
    district: 'Quiapo',
    photo: './art/terminal.webp',
    maxStars: maxMasteryStars,
    premise: 'A jeepney driver is found beside TVN 642 after midnight while his dispatcher denies the vehicle moved.',
  },
  {
    id: 'binondo' as const,
    code: 'Case 02 · Binondo',
    title: 'Kambal na Tala',
    district: 'Binondo',
    photo: './art/storefront.webp',
    maxStars: binondoMaxMasteryStars,
    premise:
      'Follow the reused J-184 repair slip across the Pasig River after an auto-supply bookkeeper dies auditing duplicate fleet invoices.',
  },
] as const

export const seasonMaxStars = seasonCases.reduce((sum, c) => sum + c.maxStars, 0)

export function seasonMasteryStars(case1: FileState | null, case2: BinondoState | null) {
  return (case1 ? earnedStars(case1) : 0) + (case2 ? binondoEarnedStars(case2) : 0)
}
