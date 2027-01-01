import type { ActionId, FileState } from './investigation'

export const portraitIds = ['det-1', 'det-2', 'det-3', 'det-4'] as const
export type PortraitId = (typeof portraitIds)[number]

export const detectivePortraits: Record<
  PortraitId,
  { label: string; division: string; badge: string }
> = {
  'det-1': { label: 'Field Lead', division: 'Quiapo Desk', badge: 'Q-04' },
  'det-2': { label: 'Night Shift', division: 'Homicide Unit', badge: 'H-11' },
  'det-3': { label: 'Forensic Liaison', division: 'Case Review', badge: 'F-07' },
  'det-4': { label: 'District Rover', division: 'Manila North', badge: 'M-19' },
}

export const districts = [
  {
    id: 'quiapo',
    name: 'Quiapo',
    status: 'active',
    caseCode: 'Case 01 · Huling Biyahe',
    summary: 'A jeepney terminal, a late-night paresan and a repair garage along one wet block.',
  },
  {
    id: 'binondo',
    name: 'Binondo',
    status: 'active',
    caseCode: 'Case 02 · Kambal na Tala',
    summary:
      'Follow the reused J-184 repair slip across the Pasig River to Tan & Sons Auto Supply.',
  },
  {
    id: 'intramuros',
    name: 'Intramuros',
    status: 'active',
    caseCode: 'Case 03 · Selyo ng Lungsod',
    summary:
      'Trace the municipal fleet seal behind the J-184 billing ring to the Intramuros permits annex.',
  },
  {
    id: 'tondo',
    name: 'Tondo',
    status: 'active',
    caseCode: 'Case 04 · Huling Pantalan',
    summary:
      'Follow the waterfront chassis manifest to Pier 14 in Manila North Harbor for the Season 01 Finale.',
  },
] as const

export const suspectIds = ['rudy', 'migs', 'cora', 'ben', 'luz'] as const
export type SuspectId = (typeof suspectIds)[number]

export type SuspectRecord = {
  id: SuspectId
  name: string
  shortName: string
  role: string
  photo: string
  motiveOrReason: string
  statement: (f: FileState) => string
  evidenceLink: (f: FileState) => string
  timelineGap: (f: FileState) => string
}

export const suspects: readonly SuspectRecord[] = [
  {
    id: 'rudy',
    name: 'Rudy Santos',
    shortName: 'Rudy',
    role: 'Terminal dispatcher',
    photo: './art/rudy.webp',
    motiveOrReason: 'Controls the handwritten departure log and held Nestor’s ignition key.',
    statement: (f) =>
      f.heard.includes(2)
        ? 'Claimed TVN 642 stayed parked after 10 p.m., then admitted hiding Migs’s off-book fare.'
        : 'Not yet questioned about the midnight entry.',
    evidenceLink: (f) =>
      f.matched
        ? 'Handwritten log records TVN 642 leaving at 12:08 AM without naming a driver.'
        : 'Dispatch log pending comparison.',
    timelineGap: (f) =>
      f.solved?.includes('street')
        ? 'Remained at the dispatch booth during the 12:19 AM key return; hid the fare out of fear.'
        : 'Unresolved why he denied the 12:08 AM trip.',
  },
  {
    id: 'migs',
    name: 'Migs Rivera',
    shortName: 'Migs',
    role: 'Relief driver',
    photo: './art/migs.webp',
    motiveOrReason: 'Sometimes takes the wheel while Nestor eats across the street.',
    statement: (f) =>
      f.migsHeard?.length || f.solved?.includes('street')
        ? 'Admitted taking TVN 642 on an unauthorized fare at 12:08 AM and returning it at 12:19 AM.'
        : 'No recorded statement yet.',
    evidenceLink: (f) =>
      f.solved?.includes('street')
        ? 'Street CCTV shows him leaving on foot at 12:19 AM while Nestor stands beside the jeep.'
        : 'Compare street and counter cameras to trace the 12:08 AM driver.',
    timelineGap: (f) =>
      f.solved?.includes('street')
        ? 'Left the terminal before the 12:21–12:22 AM passage encounter.'
        : 'Unverified whether he stayed near the jeep after returning.',
  },
  {
    id: 'cora',
    name: 'Cora Lim',
    shortName: 'Cora',
    role: 'Garage cashier',
    photo: './art/cora.webp',
    motiveOrReason: 'Records driver deductions and pays repair invoices at the garage office.',
    statement: (f) =>
      f.solved?.includes('charges')
        ? 'Signed the ₱2,400 posting reconciliation for single brake job J-184.'
        : 'Garage records not yet examined.',
    evidenceLink: (f) =>
      f.solved?.includes('sync')
        ? 'Clock-aligned garage & street frames place her striped blouse in the passage at 12:21–12:22 AM with papers.'
        : f.solved?.includes('charges')
          ? 'Signed the duplicate J-184 deduction that Nestor was disputing.'
          : 'No linked exhibit yet.',
    timelineGap: (f) =>
      f.solved?.includes('sync')
        ? 'No gap between cameras after −4 min correction; enters at 12:21 AM and exits carrying papers at 12:22 AM.'
        : 'Garage camera clock still needs synchronization with the street feed.',
  },
  {
    id: 'ben',
    name: 'Ben Flores',
    shortName: 'Ben',
    role: 'Garage foreman',
    photo: './art/ben.webp',
    motiveOrReason: 'His initials appear on repair job J-184 that Nestor challenged.',
    statement: (f) =>
      f.garageHeard?.some((id) => id.startsWith('ben')) || f.solved?.includes('charges')
        ? 'Confirmed he authorized only one brake service (₱1,200) and gave Nestor the driver copy.'
        : 'Not yet interviewed at the garage.',
    evidenceLink: (f) =>
      f.solved?.includes('charges')
        ? 'Original job card J-184 shows one ₱1,200 brake service initialed by Ben.'
        : 'Compare original job card against the deduction ledger.',
    timelineGap: (f) =>
      f.solved?.includes('charges')
        ? 'No access to final payroll posting; reconciliation was signed by the cashier.'
        : 'Pending review of garage repair records.',
  },
  {
    id: 'luz',
    name: 'Luz Ramos',
    shortName: 'Luz',
    role: 'Fleet operator',
    photo: './art/luz.webp',
    motiveOrReason: 'Nestor threatened to bring the repair-deduction dispute to the other drivers.',
    statement: (f) =>
      f.garageHeard?.some((id) => id.startsWith('luz')) || f.solved?.includes('charges')
        ? 'Admitted knowing Nestor disputed the deduction and confirmed Ben only approved one repair.'
        : 'Not yet interviewed at the garage.',
    evidenceLink: (f) =>
      f.solved?.includes('charges')
        ? 'Confirmed the cashier’s office handled reconciliation and posting.'
        : 'Review garage office deductions first.',
    timelineGap: (f) =>
      f.solved?.includes('sync')
        ? 'Not placed in the passage between 12:20 AM and 12:24 AM.'
        : 'Presence near the terminal after midnight not yet checked.',
  },
]

export type TranscriptEntry = {
  id: string
  speaker: string
  kind: 'observation' | 'inference' | 'record'
  text: string
  unlocked: (f: FileState) => boolean
  chapter: 1 | 2 | 3
}

export const evidenceJournal: readonly TranscriptEntry[] = [
  {
    id: 'obs-log',
    speaker: 'Dispatch log',
    kind: 'record',
    text: 'TVN 642 left the terminal at 12:08 AM on 18 Jan. No driver name is recorded.',
    unlocked: (f) => f.matched,
    chapter: 1,
  },
  {
    id: 'inf-rudy',
    speaker: 'Rudy Santos · Contradiction',
    kind: 'inference',
    text: 'Rudy’s claim that TVN 642 stayed parked after 10 PM conflicts with his own 12:08 AM entry.',
    unlocked: (f) => f.matched && f.heard.includes(2),
    chapter: 1,
  },
  {
    id: 'obs-receipt',
    speaker: 'Pink sales slip',
    kind: 'record',
    text: 'Restored serial 013764 (Pares + drink, ₱80) links the cab receipt directly to Paresan ni Tess.',
    unlocked: (f) => !!f.solved?.includes('receipt'),
    chapter: 1,
  },
  {
    id: 'obs-tess',
    speaker: 'Aling Tess · Observation',
    kind: 'observation',
    text: 'Nestor ate alone around midnight and asked for extra broth; Tess did not note an exact minute.',
    unlocked: (f) => !!f.solved?.includes('tess'),
    chapter: 2,
  },
  {
    id: 'obs-migs',
    speaker: 'Street & counter CCTV + Migs',
    kind: 'observation',
    text: 'At 12:08 AM Nestor is still at the counter while Migs drives TVN 642. Migs returns at 12:19 AM and walks away.',
    unlocked: (f) => !!f.solved?.includes('street'),
    chapter: 2,
  },
  {
    id: 'inf-motive',
    speaker: 'Repair reconciliation J-184',
    kind: 'inference',
    text: 'Ben authorized one ₱1,200 brake job; Cora signed a ₱2,400 double deduction that Nestor planned to expose.',
    unlocked: (f) => !!f.solved?.includes('charges'),
    chapter: 3,
  },
  {
    id: 'obs-sync',
    speaker: 'Aligned cameras (−4 min)',
    kind: 'observation',
    text: 'Pushcart (12:20/12:24) and bicycle (12:23/12:27) prove garage time is +4 min fast, placing Cora in the passage at 12:21–12:22 AM.',
    unlocked: (f) => !!f.solved?.includes('sync'),
    chapter: 3,
  },
  {
    id: 'obs-lab',
    speaker: 'Dr. Ana Soriano · Medico-legal',
    kind: 'record',
    text: 'Impact pattern rules out a simple fall; findings support a deliberate strike with a heavy narrow tool, but cannot alone name the assailant.',
    unlocked: (f) => !!f.solved?.includes('sync'),
    chapter: 3,
  },
]

export function openCaseNote(f: FileState): { question: string; nextStep: string } {
  if (!f.matched || !f.heard.includes(2))
    return {
      question: 'Sino ang nagmaneho ng TVN 642 nang 12:08 AM?',
      nextStep: 'Match the plate in the dispatch log and confront Rudy Santos.',
    }
  if (!f.solved?.includes('receipt'))
    return {
      question: 'Saan galing ang pink na resibo sa ilalim ng pitaka ni Nestor?',
      nextStep: 'Search the driver’s cab and align the creased sales slip.',
    }
  if (!f.solved?.includes('tess') || !f.solved?.includes('street'))
    return {
      question: 'Nasaan si Nestor habang umaalis ang jeep niya nang 12:08 AM?',
      nextStep: 'Interview Aling Tess and compare street and counter CCTV with Migs.',
    }
  if (!f.solved?.includes('charges'))
    return {
      question: 'Bakit nakikipagtalo si Nestor tungkol sa repair deduction niya?',
      nextStep: 'Reconcile job J-184 and question Ben Flores and Luz Ramos.',
    }
  if (!f.solved?.includes('sync'))
    return {
      question: 'Sino ang pumasok sa pasilyo nang 12:21–12:22 AM?',
      nextStep: 'Align the garage and street clocks and review Dr. Soriano’s lab report.',
    }
  if (!f.closed)
    return {
      question: 'Handa na ba ang tatlong patunay para sa pagsasara ng kaso?',
      nextStep: 'Review the Suspects board and submit your final assessment.',
    }
  return {
    question: 'Case 01 closed · Follow-up lead recorded.',
    nextStep: 'Another operator’s receipt reuses job number J-184 — a lead for Binondo.',
  }
}

export const labReport = {
  examiner: 'Dr. Ana Soriano',
  title: 'Medico-Legal Report · ML-25-0118',
  photo: './art/ana.webp',
  victim: 'Nestor Reyes (48, jeepney driver)',
  timeWindow: 'Between 12:20 AM and 12:24 AM, 18 January 2025',
  summaryStandard:
    'Focused blunt-force impact to the rear-left parietal region caused by a rigid, narrow metal bar consistent with a wheel brace or lug wrench.',
  summaryReduced:
    'Focused impact injury consistent with a rigid narrow tool (such as a lug wrench), rather than accidental contact with the curb.',
  establishes: [
    'The trajectory and focal contact area rule out a simple slip or curb fall.',
    'The timing aligns with the narrow window between Migs’s 12:19 AM departure and Tess’s 12:24 AM call for help.',
  ],
  cannotEstablish: [
    'Medical findings alone cannot identify who held the weapon.',
    'Identity and opportunity must be established through the synchronized street and garage cameras.',
  ],
} as const

export type AccusationFeedback = {
  liaTaglish: string
  liaEnglish: string
  reopenAction: ActionId | 'log'
  reopenLabel: string
}

export function diagnoseAccusation(suspect: string, findings: string[]): AccusationFeedback {
  if (suspect === 'migs') {
    return {
      liaTaglish: 'Pagbalik ng jeep nang 12:19 AM, saan dumaan si Migs? Tingnan natin ulit ang kuha.',
      liaEnglish:
        'When the jeep returned at 12:19 AM, where did Migs go? Let’s reopen the return clip and check his exit.',
      reopenAction: 'street',
      reopenLabel: 'Reopen 12:19 AM return clip',
    }
  }
  if (suspect === 'rudy') {
    return {
      liaTaglish:
        'Nagsinungaling si Rudy sa logbook, pero hindi ibig sabihin siya ang nanakit. Balikan natin ang oras sa CCTV.',
      liaEnglish:
        'Rudy lied about the logbook to cover the fare, not the assault. Reopen the street and counter records.',
      reopenAction: 'street',
      reopenLabel: 'Reopen street & counter review',
    }
  }
  if (suspect === 'ben' || suspect === 'luz') {
    return {
      liaTaglish:
        'May kaugnayan sila sa garahe, pero sino ang pumirma sa dobleng kaltas at pumasok sa pasilyo?',
      liaEnglish:
        'They are connected to the garage, but who actually signed the duplicate deduction and entered the passage?',
      reopenAction: 'charges',
      reopenLabel: 'Reopen J-184 reconciliation',
    }
  }
  if (!findings.includes('fare')) {
    return {
      liaTaglish: 'Kailangan muna nating ihiwalay ang biyahe ni Migs bago ang nangyari sa pasilyo.',
      liaEnglish: 'We must explicitly separate Migs’s off-book fare from the later encounter.',
      reopenAction: 'street',
      reopenLabel: 'Reopen street & counter review',
    }
  }
  if (!findings.includes('identity')) {
    return {
      liaTaglish: 'Wala pang patunay sa oras ng camera. Balikan natin ang sabayang clock alignment.',
      liaEnglish: 'The camera alignment and passage identification still need to be cited.',
      reopenAction: 'sync',
      reopenLabel: 'Reopen camera clock alignment',
    }
  }
  if (!findings.includes('motive')) {
    return {
      liaTaglish: 'Bakit niya kinuha ang mga papel ni Nestor? Balikan natin ang J-184 reconciliation.',
      liaEnglish: 'Why were Nestor’s papers taken? Reopen the J-184 charge reconciliation.',
      reopenAction: 'charges',
      reopenLabel: 'Reopen J-184 reconciliation',
    }
  }
  return {
    liaTaglish:
      'May kasamang hindi suportadong pahayag. Piliin lang ang eksaktong tatlong patunay mula sa ebidensya.',
    liaEnglish:
      'One of your selected statements is contradicted by the file. Choose only the exact three evidence-backed findings.',
    reopenAction: 'sync',
    reopenLabel: 'Review evidence records',
  }
}
