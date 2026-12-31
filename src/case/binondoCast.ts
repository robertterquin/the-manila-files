import type { BinondoState, BinondoSuspectId } from './binondo'

export type BinondoSuspect = {
  id: BinondoSuspectId
  name: string
  shortName: string
  role: string
  photo: string
  motiveOrReason: string
  statement: (f: BinondoState) => string
  evidenceLink: (f: BinondoState) => string
  timelineGap: (f: BinondoState) => string
}

export const binondoSuspects: readonly BinondoSuspect[] = [
  {
    id: 'victor',
    name: 'Victor Lim',
    shortName: 'Victor',
    role: 'Auto-supply owner',
    photo: './art/victor.webp',
    motiveOrReason: 'Feared a tax audit after Ernie noticed duplicate J-184 invoices in his counter spike.',
    statement: (f) =>
      f.victorHeard.length || f.solved.includes('audit')
        ? 'Claimed only he and Ernie held keys to the rear stockroom door.'
        : 'Not yet interviewed behind the counter.',
    evidenceLink: (f) =>
      f.solved.includes('audit')
        ? 'Counter invoice spike proves J-184 was billed twice under two different fleet codes.'
        : 'Audit the invoice spike first.',
    timelineGap: (f) =>
      f.solved.includes('alleySync')
        ? 'Did not appear in the back corridor between 1:10 AM and 1:25 AM.'
        : 'Alley entry after 1:08 AM still unchecked.',
  },
  {
    id: 'jun',
    name: 'Jun Bautista',
    shortName: 'Jun',
    role: 'Parts courier',
    photo: './art/jun.webp',
    motiveOrReason: 'Spotted by Ate Sally wearing a khaki vest outside the loading alley near 1 AM.',
    statement: (f) =>
      f.junHeard.length || f.solved.includes('delivery')
        ? 'Admitted dropping brake boxes at 1:02 AM and leaving at 1:08 AM while Ernie was alive.'
        : 'No recorded courier statement yet.',
    evidenceLink: (f) =>
      f.solved.includes('delivery')
        ? 'Alley CCTV confirms Jun drove out at 1:08 AM; Ernie mentioned expecting a fleet accountant at 1:15 AM.'
        : 'Compare alley CCTV keyframes with Jun’s delivery schedule.',
    timelineGap: (f) =>
      f.solved.includes('delivery')
        ? 'Cleared from the 1:15–1:21 AM counting-corridor entry.'
        : 'Departure time not yet confirmed on camera.',
  },
  {
    id: 'marco',
    name: 'Marco Chua',
    shortName: 'Marco',
    role: 'Fleet accountant',
    photo: './art/marco.webp',
    motiveOrReason: 'Controls fleet parts disbursements and kept spare key #3 in the counting room.',
    statement: (f) =>
      f.solved.includes('books')
        ? 'Initialed stub B-409 (M.C.) and signed ₱18,400 in duplicate J-184 fleet billings.'
        : 'Twin ledgers not yet reconciled.',
    evidenceLink: (f) =>
      f.solved.includes('alleySync')
        ? 'Clock-aligned cameras (−6 min) place his dark zip jacket unlocking the back door at 1:15 AM and leaving with the ledger at 1:21 AM.'
        : f.solved.includes('books')
          ? 'Signed the phantom ₱18,400 duplicate J-184 disbursement entries.'
          : 'No linked exhibit yet.',
    timelineGap: (f) =>
      f.solved.includes('alleySync')
        ? 'Continuous corridor sequence after −6 min correction places him inside throughout the 1:15–1:21 AM trauma window.'
        : 'Counting-corridor camera clock still needs synchronization.',
  },
  {
    id: 'dante',
    name: 'Dante Sy',
    shortName: 'Dante',
    role: 'Stockroom clerk',
    photo: './art/dante.webp',
    motiveOrReason: 'Signs daytime receiving logs and handles stockroom padlocks during business hours.',
    statement: (f) =>
      f.annexHeard.some((id) => id.startsWith('dante')) || f.solved.includes('books')
        ? 'Confirmed he received only one J-184 brake shipment; duplicate slips came straight from the fleet office.'
        : 'Not yet interviewed.',
    evidenceLink: (f) =>
      f.solved.includes('books')
        ? 'Warehouse receiving count matches one genuine brake delivery, clearing him of falsifying stock.'
        : 'Check twin ledgers against stockroom records.',
    timelineGap: (f) =>
      f.solved.includes('alleySync')
        ? 'No corridor entry recorded on camera.'
        : 'Pending camera alignment.',
  },
  {
    id: 'gina',
    name: 'Gina Mercado',
    shortName: 'Gina',
    role: 'Fleet bookkeeper',
    photo: './art/gina.webp',
    motiveOrReason: 'Works beside Marco in the Binondo fleet annex and first noticed matching J-184 vouchers.',
    statement: (f) =>
      f.annexHeard.some((id) => id.startsWith('gina')) || f.solved.includes('books')
        ? 'Confirmed she alerted Ernie to the duplicate J-184 totals and that Marco controlled final disbursement signing.'
        : 'Not yet interviewed.',
    evidenceLink: (f) =>
      f.solved.includes('books')
        ? 'Her handwritten audit flag on the annex ledger proves she warned Ernie rather than concealing the skim.'
        : 'Review annex desk records first.',
    timelineGap: (f) =>
      f.solved.includes('alleySync')
        ? 'Not placed at the loading alley or corridor overnight.'
        : 'Pending camera verification.',
  },
]

export type BinondoJournalEntry = {
  id: string
  speaker: string
  kind: 'observation' | 'inference' | 'record'
  text: string
  unlocked: (f: BinondoState) => boolean
  chapter: 1 | 2 | 3
}

export const binondoJournal: readonly BinondoJournalEntry[] = [
  {
    id: 'b-audit',
    speaker: 'Counter invoice spike · J-184',
    kind: 'record',
    text: 'Job J-184 was invoiced twice on the same night under two fleet accounts; Victor denied anyone else held a back-door key.',
    unlocked: (f) => f.solved.includes('audit'),
    chapter: 1,
  },
  {
    id: 'b-stub',
    speaker: 'Restored carbon stub B-409',
    kind: 'record',
    text: 'Aligned stub links Dock 3 estero pickup to initials “M.C.” and duplicate brake billing.',
    unlocked: (f) => f.solved.includes('stub'),
    chapter: 1,
  },
  {
    id: 'b-sally',
    speaker: 'Ate Sally · Observation',
    kind: 'observation',
    text: 'Ernie bought mami at 12:45 AM; Sally noticed a courier in a khaki vest outside the alley gate.',
    unlocked: (f) => f.solved.includes('sally'),
    chapter: 2,
  },
  {
    id: 'b-delivery',
    speaker: 'Alley CCTV + Jun Bautista',
    kind: 'observation',
    text: 'Jun unloaded parts at 1:02 AM and left at 1:08 AM; Ernie said a fleet accountant was coming at 1:15 AM.',
    unlocked: (f) => f.solved.includes('delivery'),
    chapter: 2,
  },
  {
    id: 'b-books',
    speaker: 'Twin ledgers · ₱18,400 skim',
    kind: 'inference',
    text: 'Dante logged one shipment while Marco Chua (M.C.) signed ₱18,400 in phantom duplicate J-184 disbursements.',
    unlocked: (f) => f.solved.includes('books'),
    chapter: 3,
  },
  {
    id: 'b-sync',
    speaker: 'Aligned cameras (−6 min)',
    kind: 'observation',
    text: 'Trash cart (1:12/1:18) and tricycle (1:24/1:30) prove back-door clock is +6 min fast, placing Marco entering at 1:15 AM and leaving with the ledger at 1:21 AM.',
    unlocked: (f) => f.solved.includes('alleySync'),
    chapter: 3,
  },
  {
    id: 'b-lab',
    speaker: 'Dr. Ana Soriano · ML-25-0122',
    kind: 'record',
    text: 'Blunt impact from a heavy brass padlock rules out a shelf collapse and falls inside 1:10–1:25 AM, but cannot name the assailant alone.',
    unlocked: (f) => f.solved.includes('alleySync'),
    chapter: 3,
  },
]

export function openBinondoNote(f: BinondoState): { question: string; nextStep: string } {
  if (!f.solved.includes('audit') || !f.solved.includes('stub'))
    return {
      question: 'Bakit doble ang resibong J-184 sa Binondo at kanino ang inisyal sa B-409?',
      nextStep: 'Audit invoice J-184 with Victor Lim and align torn carbon stub B-409.',
    }
  if (!f.solved.includes('sally') || !f.solved.includes('delivery'))
    return {
      question: 'Sino ang nakita ni Ate Sally sa eskinita at anong oras umalis ang delivery?',
      nextStep: 'Interview Ate Sally and check the alley CCTV with courier Jun Bautista.',
    }
  if (!f.solved.includes('books') || !f.solved.includes('alleySync'))
    return {
      question: 'Sino ang gumamit ng spare key #3 nang 1:15 AM at kumuha ng ledger?',
      nextStep: 'Reconcile the twin ledgers and align the alley and counting-room clocks.',
    }
  if (!f.closed)
    return {
      question: 'Kumpleto na ba ang tatlong patunay laban sa may sala?',
      nextStep: 'Review the Suspects & Lab tabs and submit your final assessment.',
    }
  return {
    question: 'Case 02 closed · Intramuros permit lead uncovered.',
    nextStep: 'A municipal garage permit inside Ernie’s ledger points straight to Intramuros.',
  }
}

export const binondoLabReport = {
  examiner: 'Dr. Ana Soriano',
  title: 'Medico-Legal Report · ML-25-0122',
  photo: './art/ana.webp',
  victim: 'Ernie Tan (56, auto-supply bookkeeper)',
  timeWindow: 'Between 1:10 AM and 1:25 AM, 22 January 2025',
  summaryStandard:
    'Single concentrated blunt-force impact to the temporal ridge matching the dense rectangular edge of a heavy brass padlock, inconsistent with falling cardboard stockroom cartons.',
  summaryReduced:
    'Concentrated impact injury matching a dense heavy object such as a brass padlock, ruling out accidental falling stockroom boxes.',
  establishes: [
    'Impact geometry rules out an accidental stockroom shelving collapse.',
    'Estimated time window (1:10–1:25 AM) falls squarely after Jun Bautista’s 1:08 AM departure.',
  ],
  cannotEstablish: [
    'Medical findings alone cannot prove who held spare key #3.',
    'Identity requires pairing this report with the −6 min synchronized corridor camera sequence.',
  ],
} as const
