import { binondoSolved, type BinondoState } from './binondo'
import { intramurosSolved, type IntramurosState } from './intramuros'
import { isSolved, type FileState } from './investigation'
import { tondoSolved, type TondoState } from './tondo'

export type SyndicateNodeId =
  | 'j184'
  | 'quiapo-lead'
  | 'marco'
  | 'binondo-seal'
  | 'rafael'
  | 'pier14'

export type SyndicateNode = {
  id: SyndicateNodeId
  caseTag: string
  title: string
  lockedTitle: string
  photo: string
  x: number
  y: number
  unlocked: boolean
  detail: string
  lockedDetail: string
  evidenceCode: string
}

export type SyndicateLink = {
  id: string
  from: SyndicateNodeId
  to: SyndicateNodeId
  label: string
  active: boolean
}

export function resolveSyndicateWeb(
  file: FileState | null,
  case2: BinondoState | null,
  case3: IntramurosState | null,
  case4: TondoState | null = null,
) {
  const c1Charges = !!(file && (isSolved(file, 'charges') || file.closed))
  const c1Closed = !!(file && (file.closed || file.stage === 'ending'))
  const c2Books = !!(case2 && (binondoSolved(case2, 'books') || case2.closed))
  const c2Closed = !!(case2 && (case2.closed || case2.stage === 'ending'))
  const c3Registry = !!(case3 && (intramurosSolved(case3, 'registry') || case3.closed))
  const c3Closed = !!(case3 && (case3.closed || case3.stage === 'ending'))
  const c4Manifest = !!(case4 && (tondoSolved(case4, 'manifest') || case4.closed))
  const c4Closed = !!(case4 && (case4.closed || case4.stage === 'ending'))

  const nodes: SyndicateNode[] = [
    {
      id: 'j184',
      caseTag: 'Case 01 · Quiapo',
      title: 'Cora Lim · Job J-184',
      lockedTitle: 'Quiapo Garage Cashier',
      photo: './art/cora.webp',
      x: 16,
      y: 26,
      unlocked: c1Charges,
      evidenceCode: 'SLIP J-184 · ₱2,400',
      detail:
        'Garage cashier Cora Lim double-deducted Nestor Reyes for single brake job J-184 (₱2,400 posted vs ₱1,200 authorized) and entered the side passage at 12:21 AM (−4 min).',
      lockedDetail: 'Reconcile garage repair job J-184 in Case 01 (Quiapo) to pin this suspect.',
    },
    {
      id: 'quiapo-lead',
      caseTag: 'Case 01 → 02 Bridge',
      title: 'Reused Fleet Code J-184',
      lockedTitle: 'Cross-River Lead',
      photo: './art/terminal.webp',
      x: 50,
      y: 22,
      unlocked: c1Closed,
      evidenceCode: 'FLEET Q-09 / B-14',
      detail:
        'An operator’s receipt recovered in Quiapo reuses identical job code J-184 for a second fleet across the Pasig River at Tan & Sons Auto Supply in Binondo.',
      lockedDetail: 'Close Case 01 (Quiapo) to expose the cross-river billing link.',
    },
    {
      id: 'marco',
      caseTag: 'Case 02 · Binondo',
      title: 'Marco Chua · Twin Ledger',
      lockedTitle: 'Binondo Counting Room',
      photo: './art/marco.webp',
      x: 84,
      y: 26,
      unlocked: c2Books,
      evidenceCode: 'STUB B-409 · ₱18,400',
      detail:
        'Fleet accountant Marco Chua (M.C.) inflated ₱9,600 of genuine parts to ₱28,000 across phantom duplicate J-184 vouchers and used spare key #3 at 1:15 AM (−6 min).',
      lockedDetail: 'Reconcile the twin ledgers in Case 02 (Binondo) to expose this node.',
    },
    {
      id: 'binondo-seal',
      caseTag: 'Case 02 → 03 Bridge',
      title: 'Municipal Fleet Clearance',
      lockedTitle: 'Stamped Annex Permit',
      photo: './art/storefront.webp',
      x: 16,
      y: 74,
      unlocked: c2Closed,
      evidenceCode: 'PERMIT F-412 · DIE #09',
      detail:
        'Clipped behind Ernie Tan’s audited Binondo ledger sits an official Intramuros fleet clearance authorizing phantom garages under unauthorized brass die #09.',
      lockedDetail: 'Close Case 02 (Binondo) to trace the municipal clearance into Intramuros.',
    },
    {
      id: 'rafael',
      caseTag: 'Case 03 · Intramuros',
      title: 'Atty. Rafael Navarro',
      lockedTitle: 'Licensing Chambers Official',
      photo: './art/rafael.webp',
      x: 50,
      y: 76,
      unlocked: c3Registry,
      evidenceCode: 'STRIP P-908 · KEYCARD V-02',
      detail:
        'Deputy Licensing Chief Atty. Rafael Navarro (R.N.) skimmed ₱145,000 across phantom clearances F-412–F-414 and used override keycard V-02 at 1:38 AM (+5 min).',
      lockedDetail: 'Reconcile the dual franchise registries in Case 03 (Intramuros) to pin this node.',
    },
    {
      id: 'pier14',
      caseTag: c4Closed ? 'Case 04 · Season 01 Closed' : 'Case 04 · Tondo Finale',
      title: c4Manifest ? 'Atty. Clarissa Del Rosario · Pier 14' : 'Pier 14 · Tondo Manifest',
      lockedTitle: 'Classified Waterfront Lead',
      photo: c4Manifest ? './art/clarissa.webp' : './art/intramurosend.webp',
      x: 84,
      y: 74,
      unlocked: c3Closed || c4Manifest,
      evidenceCode: c4Closed ? 'SEASON 01 DISMANTLED' : c4Manifest ? 'M-414-R · RFID P-01' : 'PIER 14 · TONDO',
      detail: c4Closed
        ? 'Brokerage head Atty. Clarissa Del Rosario (C.D.R.) orchestrated the entire Season 01 pipeline—concealing ₱320,000 in forged-plate chassis tied to J-184, B-409, and F-412 before entering Berth 4 via RFID P-01 at 2:13 AM (+7 min). Syndicate dismantled.'
        : c4Manifest
          ? 'Dual manifests M-414 vs. M-414-R expose Atty. Clarissa Del Rosario (C.D.R.) swapping ₱480,000 in forged-plate chassis for ₱160,000 scrap iron at Pier 14, Tondo.'
          : 'Folded behind Navarro’s chambers ledger is a waterfront customs release for surplus chassis and forged plates moving through Pier 14, Tondo — the Season 01 Finale target.',
      lockedDetail: 'Close Case 03 (Intramuros) or reconcile Pier 14 manifests in Case 04 (Tondo) to expose the mastermind.',
    },
  ]

  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n])) as Record<
    SyndicateNodeId,
    SyndicateNode
  >

  const links: SyndicateLink[] = [
    {
      id: 'l-q-bridge',
      from: 'j184',
      to: 'quiapo-lead',
      label: 'J-184 billing ring',
      active: nodeMap['j184'].unlocked && nodeMap['quiapo-lead'].unlocked,
    },
    {
      id: 'l-q-binondo',
      from: 'quiapo-lead',
      to: 'marco',
      label: 'Duplicate vouchers',
      active: nodeMap['quiapo-lead'].unlocked && nodeMap['marco'].unlocked,
    },
    {
      id: 'l-b-bridge',
      from: 'marco',
      to: 'binondo-seal',
      label: 'Municipal stamp',
      active: nodeMap['marco'].unlocked && nodeMap['binondo-seal'].unlocked,
    },
    {
      id: 'l-b-intra',
      from: 'binondo-seal',
      to: 'rafael',
      label: 'Die #09 clearance',
      active: nodeMap['binondo-seal'].unlocked && nodeMap['rafael'].unlocked,
    },
    {
      id: 'l-i-tondo',
      from: 'rafael',
      to: 'pier14',
      label: 'Pier 14 chassis',
      active: nodeMap['rafael'].unlocked && nodeMap['pier14'].unlocked,
    },
  ]

  return {
    nodes,
    links,
    unlockedCount: nodes.filter((n) => n.unlocked).length,
    totalCount: nodes.length,
  }
}
