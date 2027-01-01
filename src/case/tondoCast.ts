import type { TondoState, TondoSuspectId } from './tondo'

export type TondoSuspect = {
  id: TondoSuspectId
  name: string
  shortName: string
  role: string
  photo: string
  motiveOrReason: string
  statement: (f: TondoState) => string
  evidenceLink: (f: TondoState) => string
  timelineGap: (f: TondoState) => string
}

export const tondoSuspects: readonly TondoSuspect[] = [
  {
    id: 'cardo',
    name: 'Mang Cardo Magtanggol',
    shortName: 'Cardo',
    role: 'Night gate watchman',
    photo: './art/cardo.webp',
    motiveOrReason:
      'Logged truck plate NCB-814 into Pier 14 at 1:52 AM carrying an unauthorized Die #09 rush sticker.',
    statement: (f) =>
      f.cardoHeard.length || f.solved.includes('waybill')
        ? 'Admitted lifting the boom for NCB-814 because waybill W-714 carried a municipal fleet stamp he assumed was official.'
        : 'Not yet questioned at the Pier 14 gatehouse.',
    evidenceLink: (f) =>
      f.solved.includes('waybill')
        ? 'Waybill W-714 reused Intramuros counterfeit Die #09 to bypass gate inspection.'
        : 'Audit Gate 14 waybill W-714 first.',
    timelineGap: (f) =>
      f.solved.includes('berthSync')
        ? 'Remained at the Gate 14 weighbridge throughout the 2:12–2:18 AM Berth 4 window.'
        : 'Overnight Berth 4 movement not yet verified.',
  },
  {
    id: 'bong',
    name: 'Bong Pascual',
    shortName: 'Bong',
    role: 'Bay 7 forklift foreman',
    photo: './art/bong.webp',
    motiveOrReason:
      'Hauled crate CH-414 from Customs Bay 7 out toward Berth 4 at 2:04 AM on a rushed night dispatch.',
    statement: (f) =>
      f.bongHeard.length || f.solved.includes('apronCam')
        ? 'Admitted delivering crate CH-414 on a brokerage rush slip and returning straight to the repair shed by 2:10 AM.'
        : 'No recorded Bay 7 statement yet.',
    evidenceLink: (f) =>
      f.solved.includes('apronCam')
        ? 'Apron CCTV confirms Bong parked the forklift and cleared the apron at 2:10 AM while Capt. Danny stood unharmed.'
        : 'Compare apron CCTV frames with Bong’s delivery timeline.',
    timelineGap: (f) =>
      f.solved.includes('apronCam')
        ? 'Cleared prior to the 2:13 AM RFID P-01 unlock on Berth 4.'
        : 'Forklift return time not yet verified on camera.',
  },
  {
    id: 'clarissa',
    name: 'Atty. Clarissa Del Rosario',
    shortName: 'Clarissa',
    role: 'Customs brokerage head',
    photo: './art/clarissa.webp',
    motiveOrReason:
      'Architect of the Season 01 Manila syndicate linking Quiapo J-184, Binondo B-409, and Intramuros F-412 to Pier 14 exports.',
    statement: (f) =>
      f.solved.includes('manifest')
        ? 'Initialed forged scrap-iron manifest M-414-R (C.D.R.), concealing ₱320,000 in forged-plate jeepney chassis.'
        : 'Brokerage manifests not yet reconciled.',
    evidenceLink: (f) =>
      f.solved.includes('berthSync')
        ? 'Clock-aligned cameras (+7 min) log her RFID override P-01 entering Berth 4 at 2:13 AM and exiting with the red seal packet at 2:16 AM.'
        : f.solved.includes('manifest')
          ? 'Substituted ₱160,000 scrap declaration for Gerry’s ₱480,000 chassis valuation.'
          : 'No linked exhibit yet.',
    timelineGap: (f) =>
      f.solved.includes('berthSync')
        ? 'Continuous Berth 4 sequence after +7 min correction places her on the apron across Dr. Soriano’s 2:12–2:18 AM trauma window.'
        : 'Berth 4 camera clock still needs synchronization.',
  },
  {
    id: 'gerry',
    name: 'Gerry Ocampo',
    shortName: 'Gerry',
    role: 'Night dispatch clerk',
    photo: './art/gerry.webp',
    motiveOrReason:
      'Prepared original customs manifest M-414 and had access to the Berth 4 control console and VHF radio.',
    statement: (f) =>
      f.brokerageHeard.some((id) => id.startsWith('gerry')) || f.solved.includes('manifest')
        ? 'Confirmed he alerted Capt. Danny after discovering Atty. Clarissa replaced M-414 with scrap manifest M-414-R.'
        : 'Not yet interviewed.',
    evidenceLink: (f) =>
      f.solved.includes('manifest')
        ? 'His unedited ₱480,000 manifest M-414 exposed Clarissa’s ₱320,000 customs skim.'
        : 'Reconcile the dual customs manifests first.',
    timelineGap: (f) =>
      f.solved.includes('berthSync')
        ? 'Remained on the control room VHF log and never used RFID badge P-01.'
        : 'Pending Berth 4 camera verification.',
  },
  {
    id: 'arturo',
    name: 'Capt. Arturo Valenzuela',
    shortName: 'Arturo',
    role: 'MV Lakambini master',
    photo: './art/arturo.webp',
    motiveOrReason:
      'Pressed Capt. Danny to sign sailing clearance before the 2:30 AM ebb tide to avoid port demurrage.',
    statement: (f) =>
      f.brokerageHeard.some((id) => id.startsWith('arturo')) || f.solved.includes('manifest')
        ? 'Admitted arguing over the tide deadline over VHF radio, but never stepped off MV Lakambini’s bridge.'
        : 'Not yet interviewed.',
    evidenceLink: (f) =>
      f.solved.includes('berthSync')
        ? 'Bridge VHF timestamps and synchronized Berth 4 cameras show he stayed aboard MV Lakambini throughout 2:10–2:20 AM.'
        : 'Check VHF bridge logs and Berth 4 surveillance.',
    timelineGap: (f) =>
      f.solved.includes('berthSync')
        ? 'Cleared by synchronized Harbor Star and gantry camera events.'
        : 'Pending camera alignment.',
  },
]

export type TondoJournalEntry = {
  id: string
  speaker: string
  kind: 'observation' | 'inference' | 'record'
  text: string
  unlocked: (f: TondoState) => boolean
  chapter: 1 | 2 | 3
}

export const tondoJournal: readonly TondoJournalEntry[] = [
  {
    id: 'c4-waybill',
    speaker: 'Waybill W-714 · Die #09',
    kind: 'record',
    text: 'Flatbed NCB-814 entered Pier 14 at 1:52 AM using Intramuros counterfeit Die #09 to haul unmanifested jeepney chassis into Bay 7.',
    unlocked: (f) => f.solved.includes('waybill'),
    chapter: 1,
  },
  {
    id: 'c4-seals',
    speaker: 'Restored seal tag C-414',
    kind: 'record',
    text: 'Aligned red customs seal tag links container CH-414 to brokerage initials “C.D.R.” and Berth 4 override RFID badge P-01.',
    unlocked: (f) => f.solved.includes('seals'),
    chapter: 1,
  },
  {
    id: 'c4-cecil',
    speaker: 'Aling Cecil · Observation',
    kind: 'observation',
    text: 'Capt. Danny drank black coffee at 1:55 AM clutching red seal tag C-414 and radioed Berth 4 to hold MV Lakambini before the 2:30 AM tide.',
    unlocked: (f) => f.solved.includes('cecil'),
    chapter: 2,
  },
  {
    id: 'c4-apron',
    speaker: 'Apron CCTV + Bong Pascual',
    kind: 'observation',
    text: 'Bong hauled crate CH-414 to Berth 4 at 2:04 AM and walked back to the repair shed empty-handed at 2:10 AM while Capt. Danny stood unharmed.',
    unlocked: (f) => f.solved.includes('apronCam'),
    chapter: 2,
  },
  {
    id: 'c4-manifest',
    speaker: 'Dual manifests · ₱320,000 skim',
    kind: 'inference',
    text: 'Gerry logged ₱480,000 in forged-plate chassis on M-414; Atty. Clarissa Del Rosario (C.D.R.) swapped in ₱160,000 scrap filing M-414-R tied to J-184, B-409, and F-412.',
    unlocked: (f) => f.solved.includes('manifest'),
    chapter: 3,
  },
  {
    id: 'c4-sync',
    speaker: 'Aligned cameras (+7 min)',
    kind: 'observation',
    text: 'Tugboat searchlight (2:12/2:05) and gantry crane transit (2:18/2:11) prove Berth 4 CCTV runs 7 minutes slow, placing Clarissa swiping P-01 at 2:13 AM and fleeing with the red seal packet at 2:16 AM.',
    unlocked: (f) => f.solved.includes('berthSync'),
    chapter: 3,
  },
  {
    id: 'c4-lab',
    speaker: 'Dr. Ana Soriano · ML-25-0201',
    kind: 'record',
    text: 'Twin-jaw steel impact impression matches a heavy container-seal bolt cutter inside 2:12–2:18 AM, ruling out an accidental slip on wet berth concrete.',
    unlocked: (f) => f.solved.includes('berthSync'),
    chapter: 3,
  },
]

export function openTondoNote(f: TondoState): { question: string; nextStep: string } {
  if (!f.solved.includes('waybill') || !f.solved.includes('seals'))
    return {
      question: 'Bakit nakapasok ang trak NCB-814 gamit ang selyo #09 at kaninong inisyal ang C.D.R.?',
      nextStep: 'Audit Gate 14 waybill W-714 with Mang Cardo and align torn customs seal tag C-414.',
    }
  if (!f.solved.includes('cecil') || !f.solved.includes('apronCam'))
    return {
      question: 'Anong oras bumalik si Bong mula sa Berth 4 at bakit nagmadali si Capt. Danny?',
      nextStep: 'Interview Aling Cecil at the pier carenderia and review apron CCTV with Bong Pascual.',
    }
  if (!f.solved.includes('manifest') || !f.solved.includes('berthSync'))
    return {
      question: 'Sino ang gumamit ng RFID badge P-01 sa Berth 4 nang 2:13 AM para kunin ang selyo C-414?',
      nextStep: 'Reconcile manifests M-414 vs. M-414-R and synchronize the apron and Berth 4 cameras.',
    }
  if (!f.closed)
    return {
      question: 'Handa na ba ang huling tatlong patunay para isara ang Season 01?',
      nextStep: 'Review the Suspects & Lab tabs and submit your final Season 01 assessment.',
    }
  return {
    question: 'Season 01 closed · Manila Fleet Syndicate dismantled.',
    nextStep: 'From Quiapo to Pier 14, every ring in the J-184 smuggling pipeline is in custody.',
  }
}

export const tondoLabReport = {
  examiner: 'Dr. Ana Soriano',
  title: 'Medico-Legal Report · ML-25-0201',
  photo: './art/ana.webp',
  victim: 'Capt. Danilo “Danny” Magsaysay (54, Pier 14 Port Inspector)',
  timeWindow: 'Between 2:12 AM and 2:18 AM, 1 February 2025',
  summaryStandard:
    'Twin-edged linear blunt impact across the right occipital ridge matching the heavy hardened steel jaws of a 36-inch container-seal bolt cutter, ruling out a wet-apron fall.',
  summaryReduced:
    'Concentrated twin-edge tool impact matching a heavy steel container-seal bolt cutter, ruling out an accidental slip on the rain-slicked pier.',
  establishes: [
    'Symmetrical steel-jaw contact geometry rules out an accidental fall against a bollard or crate.',
    'Estimated trauma window (2:12–2:18 AM) falls strictly after Bong Pascual’s 2:10 AM apron exit.',
  ],
  cannotEstablish: [
    'Medical findings alone cannot prove who held override RFID keycard P-01.',
    'Identity requires pairing this report with the +7 min synchronized Berth 4 camera sequence.',
  ],
} as const
