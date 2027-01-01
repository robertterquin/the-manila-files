import { maxMasteryStars } from './bonus'
import { binondoMaxMasteryStars } from './binondoBonus'
import { binondoEarnedStars, type BinondoState } from './binondo'
import { intramurosMaxMasteryStars } from './intramurosBonus'
import { intramurosEarnedStars, type IntramurosState } from './intramuros'
import { earnedStars, type FileState } from './investigation'
import { tondoMaxMasteryStars } from './tondoBonus'
import { tondoEarnedStars, type TondoState } from './tondo'

export type CaseId = 'quiapo' | 'binondo' | 'intramuros' | 'tondo'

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
  {
    id: 'intramuros' as const,
    code: 'Case 03 · Intramuros',
    title: 'Selyo ng Lungsod',
    district: 'Intramuros',
    photo: './art/records.webp',
    maxStars: intramurosMaxMasteryStars,
    premise:
      'Trace the municipal fleet seal behind the phantom garages after a senior archivist dies inside the Intramuros permit vault.',
  },
  {
    id: 'tondo' as const,
    code: 'Case 04 · Tondo',
    title: 'Huling Pantalan',
    district: 'Tondo',
    photo: './art/piergate.webp',
    maxStars: tondoMaxMasteryStars,
    premise:
      'Follow the Pier 14 waterfront manifest to Manila North Harbor to dismantle the Season 01 smuggling syndicate.',
  },
] as const

export const seasonMaxStars = seasonCases.reduce((sum, c) => sum + c.maxStars, 0)

export function seasonMasteryStars(
  case1: FileState | null,
  case2: BinondoState | null,
  case3: IntramurosState | null = null,
  case4: TondoState | null = null,
) {
  return (
    (case1 ? earnedStars(case1) : 0) +
    (case2 ? binondoEarnedStars(case2) : 0) +
    (case3 ? intramurosEarnedStars(case3) : 0) +
    (case4 ? tondoEarnedStars(case4) : 0)
  )
}
