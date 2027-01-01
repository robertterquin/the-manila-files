import type { IntramurosState, IntramurosSuspectId } from './intramuros'

export type IntramurosSuspect = {
  id: IntramurosSuspectId
  name: string
  shortName: string
  role: string
  photo: string
  motiveOrReason: string
  statement: (f: IntramurosState) => string
  evidenceLink: (f: IntramurosState) => string
  timelineGap: (f: IntramurosState) => string
}

export const intramurosSuspects: readonly IntramurosSuspect[] = [
  {
    id: 'nora',
    name: 'Nora Bautista',
    shortName: 'Nora',
    role: 'Records clerk',
    photo: './art/nora.webp',
    motiveOrReason:
      'Feared dismissal after leaving the dry-seal cabinet unlocked before Mang Arturo pulled folder F-412.',
    statement: (f) =>
      f.noraHeard.length || f.solved.includes('seal')
        ? 'Admitted leaving the dry-seal press unlocked at 6 PM, but denied anyone from her desk returned overnight.'
        : 'Not yet interviewed behind the permits counter.',
    evidenceLink: (f) =>
      f.solved.includes('seal')
        ? 'Franchise F-412 carries unauthorized dry-seal die #09, not the counter clerk’s die #04.'
        : 'Audit franchise permit F-412 first.',
    timelineGap: (f) =>
      f.solved.includes('vaultSync')
        ? 'Never appeared in the stone courtyard or basement vault overnight.'
        : 'Overnight vault entry still unchecked.',
  },
  {
    id: 'tomas',
    name: 'Tomas Reyes',
    shortName: 'Tomas',
    role: 'Printshop operator',
    photo: './art/tomas.webp',
    motiveOrReason:
      'Spotted by Aling Rosa in a faded denim jacket wheeling bound permit cartons into the stone courtyard past 1 AM.',
    statement: (f) =>
      f.tomasHeard.length || f.solved.includes('courtyardCam')
        ? 'Admitted delivering blank forms at 1:22 AM and riding out at 1:29 AM while Arturo waited for a second-floor official.'
        : 'No recorded printshop statement yet.',
    evidenceLink: (f) =>
      f.solved.includes('courtyardCam')
        ? 'Courtyard CCTV confirms Tomas departed on his scooter at 1:29 AM; proof strip P-908 was ordered by R.N.'
        : 'Compare courtyard CCTV stills with Tomas’s delivery timeline.',
    timelineGap: (f) =>
      f.solved.includes('courtyardCam')
        ? 'Cleared from the 1:38–1:46 AM basement vault entry.'
        : 'Scooter departure time not yet verified on camera.',
  },
  {
    id: 'rafael',
    name: 'Atty. Rafael Navarro',
    shortName: 'Rafael',
    role: 'Deputy licensing chief',
    photo: './art/rafael.webp',
    motiveOrReason:
      'Authorizes municipal fleet franchises and holds override keycard V-02 for the basement archival vault.',
    statement: (f) =>
      f.solved.includes('registry')
        ? 'Initialed proof strip P-908 (R.N.) and signed ₱145,000 in phantom franchise clearances tied to J-184 garages.'
        : 'Dual registries not yet reconciled.',
    evidenceLink: (f) =>
      f.solved.includes('vaultSync')
        ? 'Clock-aligned cameras (+5 min) capture his dark zip jacket unlocking vault door V-02 at 1:38 AM and exiting with the Ombudsman folder at 1:46 AM.'
        : f.solved.includes('registry')
          ? 'Signed ₱163,000 in permit collections while remitting only ₱18,000 to city treasury.'
          : 'No linked exhibit yet.',
    timelineGap: (f) =>
      f.solved.includes('vaultSync')
        ? 'Continuous vault sequence after +5 min correction places him inside throughout Dr. Soriano’s 1:35–1:50 AM trauma window.'
        : 'Basement vault camera clock still needs synchronization.',
  },
  {
    id: 'elena',
    name: 'Elena Villanueva',
    shortName: 'Elena',
    role: 'Internal auditor',
    photo: './art/elena.webp',
    motiveOrReason:
      'Co-signed the pre-Ombudsman audit memo flagging folders F-412, F-413, and F-414 beside Mang Arturo.',
    statement: (f) =>
      f.chambersHeard.some((id) => id.startsWith('elena')) || f.solved.includes('registry')
        ? 'Confirmed she helped Arturo trace die #09 back to Navarro’s chambers and scheduled the dawn Ombudsman handoff.'
        : 'Not yet interviewed.',
    evidenceLink: (f) =>
      f.solved.includes('registry')
        ? 'Her verified ₱18,000 treasury schedule exposed Navarro’s ₱145,000 skim.'
        : 'Review licensing office records first.',
    timelineGap: (f) =>
      f.solved.includes('vaultSync')
        ? 'Never entered the basement vault or courtyard after business hours.'
        : 'Pending camera verification.',
  },
  {
    id: 'noel',
    name: 'Noel Dalisay',
    shortName: 'Noel',
    role: 'Night security guard',
    photo: './art/noel.webp',
    motiveOrReason:
      'Controls the stone courtyard gatehouse and stepped out of sight during his 1:34 AM rain patrol.',
    statement: (f) =>
      f.chambersHeard.some((id) => id.startsWith('noel')) || f.solved.includes('registry')
        ? 'Confirmed Deputy Chief Navarro carries executive override keycard V-02 bypassing the guardhouse log.'
        : 'Not yet interviewed.',
    evidenceLink: (f) =>
      f.solved.includes('vaultSync')
        ? 'Both cameras log his 1:34 AM rain patrol passing outside before Navarro unlocked V-02 at 1:38 AM.'
        : 'Check keycard roster and courtyard patrol logs.',
    timelineGap: (f) =>
      f.solved.includes('vaultSync')
        ? 'Cleared by synchronized patrol stills across both courtyard and vault cameras.'
        : 'Pending camera alignment.',
  },
]

export type IntramurosJournalEntry = {
  id: string
  speaker: string
  kind: 'observation' | 'inference' | 'record'
  text: string
  unlocked: (f: IntramurosState) => boolean
  chapter: 1 | 2 | 3
}

export const intramurosJournal: readonly IntramurosJournalEntry[] = [
  {
    id: 'c3-seal',
    speaker: 'Franchise permit F-412 · Die #09',
    kind: 'record',
    text: 'Phantom garage clearance F-412 bears unauthorized brass dry-seal die #09 instead of counter die #04, tying Quiapo and Binondo’s J-184 billing ring to Intramuros.',
    unlocked: (f) => f.solved.includes('seal'),
    chapter: 1,
  },
  {
    id: 'c3-strip',
    speaker: 'Restored print strip P-908',
    kind: 'record',
    text: 'Aligned proof strip links counterfeit die #09 orders to initials “R.N.” and basement vault override keycard V-02.',
    unlocked: (f) => f.solved.includes('strip'),
    chapter: 1,
  },
  {
    id: 'c3-rosa',
    speaker: 'Aling Rosa · Observation',
    kind: 'observation',
    text: 'Mang Arturo bought barako coffee at 1:10 AM (ticket K-214); Rosa saw a denim-jacketed printer wheel cartons in and a dark municipal sedan idle outside at 1:35 AM.',
    unlocked: (f) => f.solved.includes('rosa'),
    chapter: 2,
  },
  {
    id: 'c3-courtyard',
    speaker: 'Courtyard CCTV + Tomas Reyes',
    kind: 'observation',
    text: 'Tomas delivered blank booklets at 1:22 AM and rode out at 1:29 AM while Arturo waited for a second-floor official at 1:35 AM.',
    unlocked: (f) => f.solved.includes('courtyardCam'),
    chapter: 2,
  },
  {
    id: 'c3-registry',
    speaker: 'Dual registries · ₱145,000 skim',
    kind: 'inference',
    text: 'Treasury logged ₱18,000 in genuine franchise renewals while Atty. Rafael Navarro (R.N.) collected ₱163,000 across phantom clearances F-412–F-414.',
    unlocked: (f) => f.solved.includes('registry'),
    chapter: 3,
  },
  {
    id: 'c3-sync',
    speaker: 'Aligned cameras (+5 min)',
    kind: 'observation',
    text: 'Rain patrol (1:34/1:29) and stray dog (1:50/1:45) prove the basement vault clock runs 5 minutes slow, placing Navarro entering with V-02 at 1:38 AM and leaving with the Ombudsman folder at 1:46 AM.',
    unlocked: (f) => f.solved.includes('vaultSync'),
    chapter: 3,
  },
  {
    id: 'c3-lab',
    speaker: 'Dr. Ana Soriano · ML-25-0126',
    kind: 'record',
    text: 'Curved metallic blunt trauma matches a heavy brass dry-seal press base inside 1:35–1:50 AM, ruling out an accidental stairwell fall.',
    unlocked: (f) => f.solved.includes('vaultSync'),
    chapter: 3,
  },
]

export function openIntramurosNote(f: IntramurosState): { question: string; nextStep: string } {
  if (!f.solved.includes('seal') || !f.solved.includes('strip'))
    return {
      question: 'Bakit selyo #09 ang nakatatak sa F-412 at sino ang may inisyal na R.N.?',
      nextStep: 'Audit franchise permit F-412 with Nora Bautista and align print strip P-908.',
    }
  if (!f.solved.includes('rosa') || !f.solved.includes('courtyardCam'))
    return {
      question: 'Anong oras umalis si Tomas sa courtyard at sinong opisyal ang hinihintay ni Mang Arturo?',
      nextStep: 'Interview Aling Rosa at the kapehan and review courtyard CCTV with Tomas Reyes.',
    }
  if (!f.solved.includes('registry') || !f.solved.includes('vaultSync'))
    return {
      question: 'Sino ang gumamit ng keycard V-02 sa vault nang 1:38 AM at kumuha ng Ombudsman folder?',
      nextStep: 'Reconcile the dual franchise registries and align the courtyard and vault clocks.',
    }
  if (!f.closed)
    return {
      question: 'Kumpleto na ba ang tatlong patunay laban sa may sala sa Intramuros?',
      nextStep: 'Review the Suspects & Lab tabs and submit your final assessment.',
    }
  return {
    question: 'Case 03 closed · Tondo pier manifest uncovered.',
    nextStep: 'A waterfront manifest clipped behind Navarro’s vault ledger points straight to Pier 14, Tondo.',
  }
}

export const intramurosLabReport = {
  examiner: 'Dr. Ana Soriano',
  title: 'Medico-Legal Report · ML-25-0126',
  photo: './art/ana.webp',
  victim: 'Arturo Velasco (61, Senior Municipal Archivist)',
  timeWindow: 'Between 1:35 AM and 1:50 AM, 26 January 2025',
  summaryStandard:
    'Focused blunt impact along the left parietal ridge bearing the curved cast-iron foot contour of a heavy brass dry-seal press, ruling out a tumbling fall down the basement vault steps.',
  summaryReduced:
    'Concentrated curved impact injury matching a heavy brass office press base, ruling out an accidental fall down the vault stairs.',
  establishes: [
    'Curved metallic contact impression rules out an accidental fall on concrete stairs.',
    'Estimated trauma window (1:35–1:50 AM) falls strictly after Tomas Reyes’s 1:29 AM courtyard exit.',
  ],
  cannotEstablish: [
    'Medical findings alone cannot prove who held override keycard V-02.',
    'Identity requires pairing this report with the +5 min synchronized basement vault camera sequence.',
  ],
} as const
