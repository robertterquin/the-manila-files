import type { AccuseFindingGroup, StoryStep } from '../GuidedBoard'
import {
  binondoCanAccuse,
  binondoScoreFor,
  binondoSolved,
  binondoStars,
  type BinondoActionId,
  type BinondoScene,
  type BinondoState,
} from './binondo'
import {
  intramurosCanAccuse,
  intramurosScoreFor,
  intramurosSolved,
  intramurosStars,
  type IntramurosActionId,
  type IntramurosScene,
  type IntramurosState,
} from './intramuros'
import {
  canAccuse,
  isSolved,
  rudyDone,
  scoreFor,
  stars,
  type ActionId,
  type FileState,
} from './investigation'
import type { Scene } from './terminal'
import {
  tondoCanAccuse,
  tondoScoreFor,
  tondoSolved,
  tondoStars,
  type TondoActionId,
  type TondoScene,
  type TondoState,
} from './tondo'

export type ActionGuide = {
  plainGoal: string
  hint: string
}

export type GuidedStep<S extends string, A extends string> = {
  badge: string
  title: string
  location: string
  photo: string
  recap: string
  summary: string
  cta: string
  kind: 'search' | 'action' | 'lead' | 'accuse' | 'ending'
  scene?: S
  action?: A
}

/* -------------------------------------------------------------------------- */
/* Case 01 · Quiapo                                                           */
/* -------------------------------------------------------------------------- */

export const quiapoActionGuides: Record<ActionId, ActionGuide> = {
  receipt: {
    plainGoal: 'Align the folded pink slip so you can read its serial number and see where Nestor ate.',
    hint: 'Tap “Align crease” (or slide the lower half) to reveal serial 013764 — it matches Paresan ni Tess’s duplicate receipt book, proving Nestor ate across the street.',
  },
  tess: {
    plainGoal: 'Ask Aling Tess what Nestor ordered around midnight so we can spot him on the counter camera.',
    hint: 'Aling Tess remembers Nestor’s pares order and asking for extra broth — she never checked the exact minute on a clock.',
  },
  street: {
    plainGoal: 'Compare the street and counter cameras to see who actually drove Nestor’s jeep at 12:08 AM and when they left.',
    hint: 'At 12:08 AM Nestor is still eating while Migs drives the jeep. By 12:19 AM Migs hands the jeep back and walks away — clearing Migs from the later attack.',
  },
  charges: {
    plainGoal: 'Compare the original brake job card (₱1,200) against the payroll sheet (₱2,400) to spot the double charge.',
    hint: 'Ben only approved ONE ₱1,200 brake repair (J-184), but Cora signed a ₱2,400 deduction — charging Nestor twice for the same job.',
  },
  sync: {
    plainGoal: 'Fix the garage camera’s wrong clock so both cameras show the same time for the pushcart and bicycle.',
    hint: 'Look at the table: Street says 12:20 AM for the pushcart, while Garage says 12:24 AM. The garage clock is 4 minutes fast — tap “−” four times until it reads −4 min.',
  },
}

export const quiapoAccuseGroups: readonly AccuseFindingGroup[] = [
  {
    step: 'Step 1',
    title: 'Clear the decoy suspect',
    prompt: 'Pick the 1 true statement about the midnight jeepney trip.',
    options: [
      ['fare', 'Migs left after the unauthorized fare'],
      ['log', 'The dispatch log alone names the driver'],
    ],
  },
  {
    step: 'Step 2',
    title: 'Prove the motive',
    prompt: 'Pick the 1 true statement about why Nestor argued with the culprit.',
    options: [
      ['motive', 'The signed reconciliation charged one job twice'],
      ['repairs', 'Two separate repairs appear on the original job card'],
    ],
  },
  {
    step: 'Step 3',
    title: 'Prove they were at the scene',
    prompt: 'Pick the 1 true statement from the camera timeline.',
    options: [
      ['identity', 'Both camera events align; passage review identifies the same person'],
      ['clock', 'The garage clock already agrees with the street clock'],
    ],
  },
]

export function quiapoStorySteps(f: FileState): readonly StoryStep[] {
  const ch1 = rudyDone(f) && isSolved(f, 'receipt')
  const ch2 = isSolved(f, 'tess') && isSolved(f, 'street')
  const ch3 = isSolved(f, 'charges') && isSolved(f, 'sync')
  return [
    { id: 'c1', chapter: '1', title: 'Midnight trip', done: ch1, active: !ch1 },
    { id: 'c2', chapter: '2', title: 'The alibi', done: ch2, active: ch1 && !ch2 },
    { id: 'c3', chapter: '3', title: 'Double charge', done: ch3, active: ch1 && ch2 && !ch3 },
    {
      id: 'solve',
      chapter: '★',
      title: 'Solve case',
      done: !!f.closed,
      active: ch1 && ch2 && ch3 && !f.closed,
    },
  ]
}

export function quiapoNextLead(f: FileState): GuidedStep<Scene, ActionId> {
  if (f.closed) {
    return {
      badge: 'Case 01 solved',
      title: 'Quiapo case closed',
      location: 'Quiapo Terminal · Sunrise',
      photo: './art/ending.webp',
      recap: 'Cora Lim’s duplicate J-184 brake deduction and aligned passage footage closed Nestor’s case.',
      summary: 'Cora Lim is charged, and a duplicate repair slip points across the river to Binondo.',
      cta: 'Review case conclusion',
      kind: 'ending',
    }
  }
  if (canAccuse(f)) {
    return {
      badge: 'Ready to solve',
      title: 'Name the Quiapo culprit',
      location: 'Case 01 · Final 3-step check',
      photo: './art/office.webp',
      recap: 'Migs walked away at 12:19 AM, Cora doubled repair J-184, and the −4 min clock sync places her in the passage at 12:21 AM.',
      summary: 'Every Quiapo clue is logged! Put the pieces together in 3 quick steps.',
      cta: 'Solve Case 01',
      kind: 'accuse',
    }
  }
  const hasStar = stars(f) >= 1
  if (!rudyDone(f) && (f.unlocked || hasStar)) {
    return {
      badge: 'Chapter 1 · Next lead',
      title: f.matched ? 'Question Rudy Santos' : 'Check the dispatch log',
      location: 'Quiapo Jeepney Terminal',
      photo: './art/rudy.webp',
      recap: 'We photographed Nestor’s plate (TVN 642) and recovered the terminal departure logbook.',
      summary: 'Rudy claims Nestor’s jeep stayed parked all night. Check the logbook and question him.',
      cta: f.matched ? 'Continue: Talk to Rudy' : 'Continue: Check dispatch log',
      kind: 'lead',
    }
  }
  if (scoreFor(f, 'cab') === 0) {
    return {
      badge: 'Chapter 1 · Search',
      title: 'Search Nestor’s driver’s cab',
      location: 'Jeepney TVN 642 · Quiapo',
      photo: './art/cab.webp',
      recap: 'The dispatch log proves TVN 642 left at 12:08 AM even though Rudy swore it stayed parked.',
      summary: 'Rudy lied about the midnight trip. Search Nestor’s cab for a clue about where he went.',
      cta: 'Continue: Search driver’s cab',
      kind: 'search',
      scene: 'cab',
    }
  }
  if (!isSolved(f, 'receipt') && (f.paid?.includes('receipt') || hasStar)) {
    return {
      badge: 'Chapter 1 · Clue',
      title: 'Trace the pink meal slip',
      location: 'Evidence Desk · Cab Receipt',
      photo: './art/cab.webp',
      recap: 'Inside Nestor’s cab, we found a creased pink receipt from a nearby pares stall.',
      summary: 'You recovered a folded pink receipt from the cab. Align the crease to trace it.',
      cta: 'Continue: Check pink receipt',
      kind: 'action',
      action: 'receipt',
    }
  }
  if (scoreFor(f, 'counter') === 0) {
    return {
      badge: 'Chapter 2 · Search',
      title: 'Search Paresan ni Tess',
      location: 'Across Quiapo Terminal',
      photo: './art/counter.webp',
      recap: 'Receipt serial 013764 matches Paresan ni Tess across the street, giving Nestor an alibi during the 12:08 AM trip.',
      summary: 'The pink receipt came from Paresan ni Tess across the street. Search the counter.',
      cta: 'Continue: Search pares stall',
      kind: 'search',
      scene: 'counter',
    }
  }
  if (scoreFor(f, 'shelf') === 0) {
    return {
      badge: 'Chapter 2 · Search',
      title: 'Search the stall’s back shelf',
      location: 'Paresan ni Tess · Quiapo',
      photo: './art/shelf.webp',
      recap: 'We checked the front counter for Nestor’s meal order. Next, grab the street camera remote from the back shelf.',
      summary: 'Search the back shelf to recover the street camera remote and shift roster.',
      cta: 'Continue: Search back shelf',
      kind: 'search',
      scene: 'shelf',
    }
  }
  if (!isSolved(f, 'tess') && (f.paid?.includes('tess') || hasStar)) {
    return {
      badge: 'Chapter 2 · Witness',
      title: 'Talk to Aling Tess',
      location: 'Paresan ni Tess · Quiapo',
      photo: './art/tess.webp',
      recap: 'Both stall areas are searched. Aling Tess served Nestor around midnight and can help us spot him on video.',
      summary: 'Question Aling Tess about when Nestor ate at the stall and what he asked for.',
      cta: 'Continue: Talk to Tess',
      kind: 'action',
      action: 'tess',
    }
  }
  if (!isSolved(f, 'street') && (f.paid?.includes('street') || hasStar)) {
    return {
      badge: 'Chapter 2 · CCTV',
      title: 'Check street & counter CCTV',
      location: 'Quiapo Street · Migs Rivera',
      photo: './art/migs.webp',
      recap: 'Aling Tess remembers Nestor eating pares with extra broth. Now match both cameras to see who actually drove TVN 642.',
      summary: 'Compare street and counter cameras with Migs to separate his fare from the attack.',
      cta: 'Continue: Check street CCTV',
      kind: 'action',
      action: 'street',
    }
  }
  if (scoreFor(f, 'garage') === 0) {
    return {
      badge: 'Chapter 3 · Search',
      title: 'Search the repair garage',
      location: 'Route Maintenance Bay · Quiapo',
      photo: './art/garage.webp',
      recap: 'Street footage cleared Migs — he handed the jeep back and walked away at 12:19 AM. The real motive lies in Nestor’s repair dispute.',
      summary: 'Migs walked away safely at 12:19 AM. Search the repair garage to trace Nestor’s dispute.',
      cta: 'Continue: Search repair garage',
      kind: 'search',
      scene: 'garage',
    }
  }
  if (scoreFor(f, 'office') === 0) {
    return {
      badge: 'Chapter 3 · Search',
      title: 'Search the garage office',
      location: 'Cashier & Dispatch Office · Quiapo',
      photo: './art/office.webp',
      recap: 'The repair bay shows only one brake job (J-184). Check the cashier’s office for the deduction ledger and passage CCTV.',
      summary: 'Search the garage office for the signed payroll sheets and passage camera feed.',
      cta: 'Continue: Search garage office',
      kind: 'search',
      scene: 'office',
    }
  }
  if (!isSolved(f, 'charges') && (f.paid?.includes('charges') || hasStar)) {
    return {
      badge: 'Chapter 3 · Motive',
      title: 'Check the J-184 double charge',
      location: 'Garage Office · Ben & Luz',
      photo: './art/cora.webp',
      recap: 'We have both the mechanic’s job card and the signed payroll sheet. Compare them to see who charged Nestor twice.',
      summary: 'Compare the original brake card against the signed deduction sheet to uncover the motive.',
      cta: 'Continue: Check double charge',
      kind: 'action',
      action: 'charges',
    }
  }
  if (!isSolved(f, 'sync') && (f.paid?.includes('sync') || hasStar)) {
    return {
      badge: 'Chapter 3 · Final proof',
      title: 'Sync the garage CCTV clock',
      location: 'Garage Passage · Final Evidence',
      photo: './art/garagecam.webp',
      recap: 'Cora doubled Nestor’s J-184 brake deduction (₱2,400 vs ₱1,200). Fix the garage camera’s fast clock to confirm she entered the passage at 12:21 AM.',
      summary: 'Align the garage and street clocks so we can prove who entered the passage at 12:21 AM.',
      cta: 'Continue: Sync garage clock',
      kind: 'action',
      action: 'sync',
    }
  }
  return {
    badge: 'Earn 1 star to continue',
    title: 'Earn 1 star at the terminal',
    location: 'Quiapo Jeepney Terminal',
    photo: './art/terminal.webp',
    recap: 'You need 1 star to open the next evidence review. A quick replay earns extra mastery stars.',
    summary: 'Replay any searched location to earn a star and unlock the next evidence review.',
    cta: 'Replay terminal search',
    kind: 'search',
    scene: 'terminal',
  }
}

/* -------------------------------------------------------------------------- */
/* Case 02 · Binondo                                                          */
/* -------------------------------------------------------------------------- */

export const binondoActionGuides: Record<BinondoActionId, ActionGuide> = {
  audit: {
    plainGoal: 'Compare the Quiapo and Binondo invoices to see how the same job number (J-184) was reused.',
    hint: 'Both fleets were billed using identical job number J-184 — proving fake duplicate billing ran across both Quiapo and Binondo.',
  },
  stub: {
    plainGoal: 'Align the torn carbon delivery stub to see whose initials authorized the Dock 3 drop-off.',
    hint: 'Tap “Align tear” to reveal initials “M.C.” (Marco Chua) linked to counting-room spare key #3.',
  },
  sally: {
    plainGoal: 'Ask Ate Sally when Ernie Tan bought mami and who she noticed waiting near the alley gate.',
    hint: 'Ernie bought mami at 12:45 AM, and Ate Sally spotted a man in a khaki vest waiting near the alley gate.',
  },
  delivery: {
    plainGoal: 'Check the alley CCTV frames and talk to courier Jun to see when he left Binondo.',
    hint: 'Jun unloaded brake boxes at 1:02 AM and drove out of the alley at 1:08 AM — seven minutes before the real culprit unlocked the door.',
  },
  books: {
    plainGoal: 'Compare the real warehouse parts count (₱9,600) against Marco’s counting-room ledger (₱28,000).',
    hint: '₱28,000 minus ₱9,600 leaves ₱18,400 skimmed by Marco Chua (M.C.) using fake duplicate J-184 vouchers.',
  },
  alleySync: {
    plainGoal: 'Fix the back-corridor camera’s wrong clock so both cameras agree on the trash cart and tricycle pass.',
    hint: 'Look at the table: Alley says 1:12 AM for Trash cart, while Corridor says 1:18 AM. The corridor clock is 6 minutes fast — tap “−” six times until it reads −6 min.',
  },
}

export const binondoAccuseGroups: readonly AccuseFindingGroup[] = [
  {
    step: 'Step 1',
    title: 'Clear the decoy suspect',
    prompt: 'Pick the 1 true statement about the warehouse courier.',
    options: [
      ['courier', 'Jun Bautista left the loading alley at 1:08 AM before the 1:15 AM entry'],
      ['dante', 'Dante Sy falsified warehouse receiving counts for twenty brake sets'],
    ],
  },
  {
    step: 'Step 2',
    title: 'Prove the motive',
    prompt: 'Pick the 1 true statement about the missing money in the ledgers.',
    options: [
      [
        'ledger',
        'Twin ledgers prove Marco Chua (M.C.) skimmed ₱18,400 via phantom duplicate J-184 disbursements',
      ],
      ['keys2', 'Only two rear stockroom keys existed in total'],
    ],
  },
  {
    step: 'Step 3',
    title: 'Prove they were at the scene',
    prompt: 'Pick the 1 true statement from the synced cameras & lab report.',
    options: [
      [
        'keySync',
        'Aligned cameras (−6 min) place Marco entering with spare key #3 at 1:15 AM and leaving with the ledger at 1:21 AM',
      ],
      ['shelf', 'Dr. Soriano confirmed falling stockroom boxes caused the injury'],
    ],
  },
]

export function binondoStorySteps(f: BinondoState): readonly StoryStep[] {
  const ch1 = binondoSolved(f, 'audit') && binondoSolved(f, 'stub')
  const ch2 = binondoSolved(f, 'sally') && binondoSolved(f, 'delivery')
  const ch3 = binondoSolved(f, 'books') && binondoSolved(f, 'alleySync')
  return [
    { id: 'c1', chapter: '1', title: 'Duplicate slips', done: ch1, active: !ch1 },
    { id: 'c2', chapter: '2', title: 'Courier alibi', done: ch2, active: ch1 && !ch2 },
    { id: 'c3', chapter: '3', title: 'Twin ledgers', done: ch3, active: ch1 && ch2 && !ch3 },
    {
      id: 'solve',
      chapter: '★',
      title: 'Solve case',
      done: f.closed,
      active: ch1 && ch2 && ch3 && !f.closed,
    },
  ]
}

export function binondoNextLead(f: BinondoState): GuidedStep<BinondoScene, BinondoActionId> {
  if (f.closed) {
    return {
      badge: 'Case 02 solved',
      title: 'Binondo case closed',
      location: 'Binondo · Pasig Dawn',
      photo: './art/binondoend.webp',
      recap: 'Marco Chua’s twin ledger skim (₱18,400) and −6 min corridor CCTV closed Ernie Tan’s case.',
      summary: 'Marco Chua is charged, and a municipal seal clipped behind Ernie’s ledger points to Intramuros.',
      cta: 'Review case conclusion',
      kind: 'ending',
    }
  }
  if (binondoCanAccuse(f)) {
    return {
      badge: 'Ready to solve',
      title: 'Name the Binondo culprit',
      location: 'Case 02 · Final 3-step check',
      photo: './art/counting.webp',
      recap: 'Courier Jun left at 1:08 AM, Marco skimmed ₱18,400 via fake J-184 vouchers, and synced CCTV puts him in the corridor at 1:15 AM.',
      summary: 'All Binondo evidence is synced! Name the culprit in 3 quick steps.',
      cta: 'Solve Case 02',
      kind: 'accuse',
    }
  }
  const hasStar = binondoStars(f) >= 1
  if (binondoScoreFor(f, 'stockroom') === 0) {
    return {
      badge: 'Chapter 1 · Search',
      title: 'Search the rear stockroom',
      location: 'Tan & Sons Auto Supply · Binondo',
      photo: './art/stockroom.webp',
      recap: 'The storefront counter held another copy of Quiapo job J-184. Now inspect the rear stockroom where Ernie was found.',
      summary: 'Search the rear stockroom for the torn delivery stub and signs of who entered.',
      cta: 'Continue: Search stockroom',
      kind: 'search',
      scene: 'stockroom',
    }
  }
  if (!binondoSolved(f, 'audit') && (f.paid.includes('audit') || hasStar)) {
    return {
      badge: 'Chapter 1 · Clue',
      title: 'Audit the duplicate J-184 invoices',
      location: 'Front Counter · Victor Lim',
      photo: './art/victor.webp',
      recap: 'We recovered Binondo’s copy of J-184. Compare both fleet invoices with Victor to verify the cross-river scheme.',
      summary: 'Compare Quiapo and Binondo invoices with Victor to confirm the duplicate billing ring.',
      cta: 'Continue: Check duplicate billing',
      kind: 'action',
      action: 'audit',
    }
  }
  if (!binondoSolved(f, 'stub') && (f.paid.includes('stub') || hasStar)) {
    return {
      badge: 'Chapter 1 · Clue',
      title: 'Align torn carbon stub B-409',
      location: 'Rear Stockroom · Evidence Desk',
      photo: './art/stockroom.webp',
      recap: 'Duplicate J-184 billing spans both districts. Align torn stub B-409 to see whose initials signed the night drop-off.',
      summary: 'Align torn carbon stub B-409 to uncover whose initials ordered the Dock 3 drop-off.',
      cta: 'Continue: Check carbon stub',
      kind: 'action',
      action: 'stub',
    }
  }
  if (binondoScoreFor(f, 'teahouse') === 0) {
    return {
      badge: 'Chapter 2 · Search',
      title: 'Search the corner panciteria',
      location: 'Ongpin Side Lane · Binondo',
      photo: './art/teahouse.webp',
      recap: 'Stub B-409 carries initials “M.C.” tied to spare key #3. Next, trace Ernie’s late-night mami order across the lane.',
      summary: 'Follow Ernie’s midnight meal trail to the panciteria counter across the lane.',
      cta: 'Continue: Search panciteria',
      kind: 'search',
      scene: 'teahouse',
    }
  }
  if (binondoScoreFor(f, 'alley') === 0) {
    return {
      badge: 'Chapter 2 · Search',
      title: 'Search the estero loading alley',
      location: 'Rear Dock 3 · Binondo',
      photo: './art/alley.webp',
      recap: 'We traced Ernie’s meal at the panciteria. Now inspect the loading alley where the courier van pulled in.',
      summary: 'Search the wet estero loading alley to recover the delivery camera angle.',
      cta: 'Continue: Search estero alley',
      kind: 'search',
      scene: 'alley',
    }
  }
  if (!binondoSolved(f, 'sally') && (f.paid.includes('sally') || hasStar)) {
    return {
      badge: 'Chapter 2 · Witness',
      title: 'Talk to Ate Sally',
      location: 'Corner Panciteria · Binondo',
      photo: './art/sally.webp',
      recap: 'Both lane scenes are searched. Ate Sally served Ernie at 12:45 AM and saw someone watching the alley gate.',
      summary: 'Talk to Ate Sally about Ernie’s 12:45 AM meal and who waited near the alley gate.',
      cta: 'Continue: Talk to Ate Sally',
      kind: 'action',
      action: 'sally',
    }
  }
  if (!binondoSolved(f, 'delivery') && (f.paid.includes('delivery') || hasStar)) {
    return {
      badge: 'Chapter 2 · CCTV',
      title: 'Check alley CCTV with Jun',
      location: 'Estero Alley · Courier Jun Bautista',
      photo: './art/jun.webp',
      recap: 'Ate Sally spotted a khaki vest near the alley. Check the alley feed with courier Jun to see when he drove out.',
      summary: 'Check the alley camera and question courier Jun to verify his 1:08 AM departure.',
      cta: 'Continue: Check alley CCTV',
      kind: 'action',
      action: 'delivery',
    }
  }
  if (binondoScoreFor(f, 'annex') === 0) {
    return {
      badge: 'Chapter 3 · Search',
      title: 'Search the warehouse annex',
      location: 'Parts Storage · Binondo',
      photo: './art/annex.webp',
      recap: 'Alley footage cleared courier Jun — he left at 1:08 AM. Check the parts annex to count the real inventory.',
      summary: 'Jun left at 1:08 AM. Search the warehouse annex to check real parts inventory.',
      cta: 'Continue: Search annex',
      kind: 'search',
      scene: 'annex',
    }
  }
  if (binondoScoreFor(f, 'counting') === 0) {
    return {
      badge: 'Chapter 3 · Search',
      title: 'Search the counting room',
      location: 'Upstairs Accounting · Binondo',
      photo: './art/counting.webp',
      recap: 'Only ₱9,600 of real brake sets arrived in the annex. Search the counting room for the hidden second ledger.',
      summary: 'Search the counting room for the twin ledgers, spare key #3, and corridor CCTV.',
      cta: 'Continue: Search counting room',
      kind: 'search',
      scene: 'counting',
    }
  }
  if (!binondoSolved(f, 'books') && (f.paid.includes('books') || hasStar)) {
    return {
      badge: 'Chapter 3 · Motive',
      title: 'Compare the twin ledgers',
      location: 'Counting Room · Dante & Gina',
      photo: './art/marco.webp',
      recap: 'Both warehouse stock records and Marco’s ledger are on the desk. Expose the missing ₱18,400 skim.',
      summary: 'Compare real inventory (₱9,600) against Marco’s ledger (₱28,000) to expose the skim.',
      cta: 'Continue: Check twin ledgers',
      kind: 'action',
      action: 'books',
    }
  }
  if (!binondoSolved(f, 'alleySync') && (f.paid.includes('alleySync') || hasStar)) {
    return {
      badge: 'Chapter 3 · Final proof',
      title: 'Sync the corridor CCTV clock',
      location: 'Back Corridor · Final Evidence',
      photo: './art/backcam.webp',
      recap: 'Marco skimmed ₱18,400 using duplicate J-184 vouchers. Correct the corridor camera’s +6 min offset to place him with spare key #3.',
      summary: 'Align the estero and corridor clocks (−6 min) to place the culprit at 1:15–1:21 AM.',
      cta: 'Continue: Sync corridor clock',
      kind: 'action',
      action: 'alleySync',
    }
  }
  return {
    badge: 'Earn 1 star to continue',
    title: 'Earn 1 star at the storefront',
    location: 'Tan & Sons Auto Supply · Binondo',
    photo: './art/storefront.webp',
    recap: 'You need 1 star to unlock the next review. Replay any Binondo scene for extra stars.',
    summary: 'Replay any searched Binondo location to earn a star for the next evidence review.',
    cta: 'Replay storefront search',
    kind: 'search',
    scene: 'storefront',
  }
}

/* -------------------------------------------------------------------------- */
/* Case 03 · Intramuros                                                       */
/* -------------------------------------------------------------------------- */

export const intramurosActionGuides: Record<IntramurosActionId, ActionGuide> = {
  seal: {
    plainGoal: 'Compare a genuine counter permit (Die #04) against phantom folder F-412 (Die #09).',
    hint: 'Nora’s counter only ever received brass Die #04 — so Die #09 on permit F-412 is an unauthorized counterfeit seal.',
  },
  strip: {
    plainGoal: 'Align the torn blue printshop proof strip to reveal who ordered counterfeit Die #09.',
    hint: 'Tap “Align tear” to reveal initials “R.N.” (Atty. Rafael Navarro) tied to vault override keycard V-02.',
  },
  rosa: {
    plainGoal: 'Ask Aling Rosa when Mang Arturo got barako coffee and what she saw outside the stone gate.',
    hint: 'Arturo bought barako at 1:10 AM (ticket K-214), a denim-jacketed printer wheeled cartons in, and a dark sedan idled outside at 1:35 AM.',
  },
  courtyardCam: {
    plainGoal: 'Check courtyard CCTV and talk to printshop operator Tomas to confirm when he rode out.',
    hint: 'Tomas dropped off blank booklets at 1:22 AM and rode out on his scooter at 1:29 AM — nine minutes before keycard V-02 opened the vault.',
  },
  registry: {
    plainGoal: 'Compare City Treasury’s verified receipts (₱18,000) against Navarro’s ledger (₱163,000).',
    hint: 'Only ₱18,000 went to Treasury while Atty. Rafael Navarro (R.N.) collected ₱163,000 — skimming ₱145,000 via phantom clearances F-412–F-414.',
  },
  vaultSync: {
    plainGoal: 'Fix the basement vault camera’s slow clock so both feeds agree on the rain patrol and stray dog.',
    hint: 'Look at the table: Courtyard says 1:34 AM for Rain patrol, while Vault says 1:29 AM. The vault clock is 5 minutes slow — tap “+” five times until it reads +5 min.',
  },
}

export const intramurosAccuseGroups: readonly AccuseFindingGroup[] = [
  {
    step: 'Step 1',
    title: 'Clear the decoy suspect',
    prompt: 'Pick the 1 true statement about the night printshop delivery.',
    options: [
      [
        'printer',
        'Tomas Reyes rode out of the courtyard at 1:29 AM before the 1:38 AM vault entry',
      ],
      ['nora', 'Nora Bautista held executive override keycard V-02 and entered the vault overnight'],
    ],
  },
  {
    step: 'Step 2',
    title: 'Prove the motive',
    prompt: 'Pick the 1 true statement about the counterfeit city seal and missing fees.',
    options: [
      [
        'registry',
        'Dual registries prove Atty. Rafael Navarro (R.N.) skimmed ₱145,000 via phantom clearances under die #09',
      ],
      ['die04', 'Franchise folder F-412 carried the authorized counter dry-seal die #04'],
    ],
  },
  {
    step: 'Step 3',
    title: 'Prove they were at the scene',
    prompt: 'Pick the 1 true statement from the synced vault cameras & lab report.',
    options: [
      [
        'vaultSync',
        'Aligned cameras (+5 min) place Atty. Navarro entering with keycard V-02 at 1:38 AM and exiting with the Ombudsman folder at 1:46 AM',
      ],
      ['stairs', 'Dr. Soriano confirmed an accidental stairwell fall caused the injury'],
    ],
  },
]

export function intramurosStorySteps(f: IntramurosState): readonly StoryStep[] {
  const ch1 = intramurosSolved(f, 'seal') && intramurosSolved(f, 'strip')
  const ch2 = intramurosSolved(f, 'rosa') && intramurosSolved(f, 'courtyardCam')
  const ch3 = intramurosSolved(f, 'registry') && intramurosSolved(f, 'vaultSync')
  return [
    { id: 'c1', chapter: '1', title: 'Forged city seal', done: ch1, active: !ch1 },
    { id: 'c2', chapter: '2', title: 'Printer’s exit', done: ch2, active: ch1 && !ch2 },
    { id: 'c3', chapter: '3', title: 'Vault override', done: ch3, active: ch1 && ch2 && !ch3 },
    {
      id: 'solve',
      chapter: '★',
      title: 'Solve case',
      done: f.closed,
      active: ch1 && ch2 && ch3 && !f.closed,
    },
  ]
}

export function intramurosNextLead(
  f: IntramurosState,
): GuidedStep<IntramurosScene, IntramurosActionId> {
  if (f.closed) {
    return {
      badge: 'Case 03 solved',
      title: 'Intramuros case closed',
      location: 'Walled City · Dawn',
      photo: './art/intramurosend.webp',
      recap: 'Atty. Navarro’s forged Die #09 clearances (₱145,000 skim) and +5 min vault sync closed Mang Arturo’s case.',
      summary: 'Atty. Navarro is charged, and a Pier 14 waterfront manifest leads to Tondo.',
      cta: 'Review case conclusion',
      kind: 'ending',
    }
  }
  if (intramurosCanAccuse(f)) {
    return {
      badge: 'Ready to solve',
      title: 'Name the Intramuros culprit',
      location: 'Case 03 · Final 3-step check',
      photo: './art/vault.webp',
      recap: 'Printer Tomas rode out at 1:29 AM, Atty. Navarro skimmed ₱145,000 with counterfeit Die #09, and synced CCTV tracks keycard V-02 at 1:38 AM.',
      summary: 'All Intramuros records are synced! Name the culprit in 3 quick steps.',
      cta: 'Solve Case 03',
      kind: 'accuse',
    }
  }
  const hasStar = intramurosStars(f) >= 1
  if (intramurosScoreFor(f, 'press') === 0) {
    return {
      badge: 'Chapter 1 · Search',
      title: 'Search the back printshop',
      location: 'City Permits Annex · Intramuros',
      photo: './art/press.webp',
      recap: 'The public permits counter revealed a suspicious Die #09 stamp on folder F-412. Search the printshop to trace the fake die.',
      summary: 'Search the back printshop for the torn proof strip and spare brass die.',
      cta: 'Continue: Search printshop',
      kind: 'search',
      scene: 'press',
    }
  }
  if (!intramurosSolved(f, 'seal') && (f.paid.includes('seal') || hasStar)) {
    return {
      badge: 'Chapter 1 · Clue',
      title: 'Audit the counterfeit city seal',
      location: 'Permits Counter · Nora Bautista',
      photo: './art/nora.webp',
      recap: 'Compare genuine counter Die #04 against Die #09 with clerk Nora to prove folder F-412 was forged.',
      summary: 'Compare genuine counter Die #04 against phantom permit F-412 with Nora.',
      cta: 'Continue: Check city seal',
      kind: 'action',
      action: 'seal',
    }
  }
  if (!intramurosSolved(f, 'strip') && (f.paid.includes('strip') || hasStar)) {
    return {
      badge: 'Chapter 1 · Clue',
      title: 'Align torn proof strip P-908',
      location: 'Printshop Desk · Evidence Review',
      photo: './art/press.webp',
      recap: 'Die #09 is unauthorized. Reconnect torn blue proof strip P-908 to uncover whose initials ordered it.',
      summary: 'Align torn blue proof strip P-908 to expose who ordered counterfeit Die #09.',
      cta: 'Continue: Check print strip',
      kind: 'action',
      action: 'strip',
    }
  }
  if (intramurosScoreFor(f, 'kapehan') === 0) {
    return {
      badge: 'Chapter 2 · Search',
      title: 'Search the wall-side kapehan',
      location: 'Intramuros Gate · Midnight Coffee',
      photo: './art/kapehan.webp',
      recap: 'Proof strip P-908 links initials “R.N.” to vault keycard V-02. Next, check the kapehan where Mang Arturo bought coffee.',
      summary: 'Search the wall-side kapehan where Mang Arturo bought midnight coffee.',
      cta: 'Continue: Search kapehan',
      kind: 'search',
      scene: 'kapehan',
    }
  }
  if (intramurosScoreFor(f, 'courtyard') === 0) {
    return {
      badge: 'Chapter 2 · Search',
      title: 'Search the stone courtyard',
      location: 'Records Courtyard · Intramuros',
      photo: './art/courtyard.webp',
      recap: 'We logged Arturo’s 1:10 AM coffee ticket. Now check the wet courtyard where the printshop scooter entered.',
      summary: 'Search the stone courtyard to check the gate camera and scooter path.',
      cta: 'Continue: Search courtyard',
      kind: 'search',
      scene: 'courtyard',
    }
  }
  if (!intramurosSolved(f, 'rosa') && (f.paid.includes('rosa') || hasStar)) {
    return {
      badge: 'Chapter 2 · Witness',
      title: 'Talk to Aling Rosa',
      location: 'Wall-Side Kapehan · Intramuros',
      photo: './art/rosa.webp',
      recap: 'Aling Rosa served Arturo barako coffee at 1:10 AM and watched traffic outside the stone gate.',
      summary: 'Talk to Aling Rosa about Arturo’s 1:10 AM coffee and the dark sedan outside.',
      cta: 'Continue: Talk to Aling Rosa',
      kind: 'action',
      action: 'rosa',
    }
  }
  if (!intramurosSolved(f, 'courtyardCam') && (f.paid.includes('courtyardCam') || hasStar)) {
    return {
      badge: 'Chapter 2 · CCTV',
      title: 'Check courtyard CCTV with Tomas',
      location: 'Stone Courtyard · Tomas Reyes',
      photo: './art/tomas.webp',
      recap: 'Aling Rosa saw both the printer and a dark sedan. Review the courtyard feed with Tomas to verify his 1:29 AM exit.',
      summary: 'Review courtyard CCTV with Tomas to confirm he rode away at 1:29 AM.',
      cta: 'Continue: Check courtyard CCTV',
      kind: 'action',
      action: 'courtyardCam',
    }
  }
  if (intramurosScoreFor(f, 'chambers') === 0) {
    return {
      badge: 'Chapter 3 · Search',
      title: 'Search the licensing chambers',
      location: 'Executive Office · Intramuros',
      photo: './art/chambers.webp',
      recap: 'Courtyard footage cleared Tomas — he left at 1:29 AM. Search the licensing chambers for the dual permit books.',
      summary: 'Tomas left before the attack. Search the licensing office for the dual registries.',
      cta: 'Continue: Search licensing office',
      kind: 'search',
      scene: 'chambers',
    }
  }
  if (intramurosScoreFor(f, 'vault') === 0) {
    return {
      badge: 'Chapter 3 · Search',
      title: 'Search the basement vault',
      location: 'Records Archive · Intramuros',
      photo: './art/vault.webp',
      recap: 'The licensing office holds conflicting fee registries. Search the basement vault for keycard V-02 logs and CCTV.',
      summary: 'Search the basement vault for keycard V-02 logs and the vault CCTV monitor.',
      cta: 'Continue: Search basement vault',
      kind: 'search',
      scene: 'vault',
    }
  }
  if (!intramurosSolved(f, 'registry') && (f.paid.includes('registry') || hasStar)) {
    return {
      badge: 'Chapter 3 · Motive',
      title: 'Compare the dual registries',
      location: 'Licensing Office · Elena & Noel',
      photo: './art/rafael.webp',
      recap: 'Compare verified City Treasury deposits against Atty. Navarro’s fee ledger to expose the ₱145,000 skim.',
      summary: 'Compare Treasury receipts (₱18,000) vs. Navarro’s ledger (₱163,000) with staff.',
      cta: 'Continue: Check dual registries',
      kind: 'action',
      action: 'registry',
    }
  }
  if (!intramurosSolved(f, 'vaultSync') && (f.paid.includes('vaultSync') || hasStar)) {
    return {
      badge: 'Chapter 3 · Final proof',
      title: 'Sync the vault CCTV clock',
      location: 'Basement Vault · Final Evidence',
      photo: './art/vaultcam.webp',
      recap: 'Navarro skimmed ₱145,000 under Die #09. Fix the vault camera’s 5-minute lag (+5 min) to prove he entered with V-02 at 1:38 AM.',
      summary: 'Align the courtyard and vault clocks (+5 min) to prove who entered at 1:38 AM.',
      cta: 'Continue: Sync vault clock',
      kind: 'action',
      action: 'vaultSync',
    }
  }
  return {
    badge: 'Earn 1 star to continue',
    title: 'Earn 1 star at the permits counter',
    location: 'City Permits Office · Intramuros',
    photo: './art/records.webp',
    recap: 'You need 1 star to open the next evidence review. Replay any Intramuros scene for extra stars.',
    summary: 'Replay any searched Intramuros location to earn a star for the next review.',
    cta: 'Replay permits counter',
    kind: 'search',
    scene: 'records',
  }
}

/* -------------------------------------------------------------------------- */
/* Case 04 · Tondo (Season 01 Finale)                                         */
/* -------------------------------------------------------------------------- */

export const tondoActionGuides: Record<TondoActionId, ActionGuide> = {
  waybill: {
    plainGoal: 'Compare a genuine Port Authority gate pass against Truck NCB-814’s rush waybill.',
    hint: 'Flatbed NCB-814 slipped past Mang Cardo using the counterfeit Intramuros Die #09 sticker instead of a genuine PPA Seal #14.',
  },
  seals: {
    plainGoal: 'Align the torn red customs seal tag (C-414) to see who authorized container CH-414.',
    hint: 'Tap “Align tear” to reveal initials “C.D.R.” (Atty. Clarissa Del Rosario) tied to Berth 4 override RFID badge P-01.',
  },
  cecil: {
    plainGoal: 'Ask Aling Cecil what Capt. Danny carried at 1:55 AM and who hurried toward Berth 4.',
    hint: 'Capt. Danny gripped red seal tag C-414 while drinking coffee and radioed Berth 4 to hold MV Lakambini before the 2:30 AM tide.',
  },
  apronCam: {
    plainGoal: 'Check apron CCTV and talk to forklift foreman Bong to confirm when he cleared the pier.',
    hint: 'Bong hauled crate CH-414 at 2:04 AM and walked back to the repair shed empty-handed by 2:10 AM — three minutes before RFID P-01 unlocked Berth 4.',
  },
  manifest: {
    plainGoal: 'Compare Gerry’s original cargo manifest (₱480,000 chassis) against Clarissa’s swapped scrap filing (₱160,000).',
    hint: 'Atty. Clarissa Del Rosario (C.D.R.) hid ₱320,000 of forged-plate chassis tied directly to Quiapo J-184, Binondo B-409, and Intramuros F-412.',
  },
  berthSync: {
    plainGoal: 'Fix the Berth 4 camera’s slow clock so both harbor feeds agree on the tugboat searchlight and gantry crane.',
    hint: 'Look at the table: Apron says 2:12 AM for Tugboat searchlight, while Berth 4 says 2:05 AM. Berth 4 is 7 minutes slow — tap “+” seven times until it reads +7 min.',
  },
}

export const tondoAccuseGroups: readonly AccuseFindingGroup[] = [
  {
    step: 'Step 1',
    title: 'Clear the decoy suspect',
    prompt: 'Pick the 1 true statement about the night forklift delivery.',
    options: [
      [
        'forklift',
        'Bong Pascual returned empty-handed to the repair shed at 2:10 AM before RFID P-01 unlocked Berth 4',
      ],
      ['arturo', 'Capt. Arturo Valenzuela left MV Lakambini’s bridge at 2:14 AM carrying override badge P-01'],
    ],
  },
  {
    step: 'Step 2',
    title: 'Prove the motive',
    prompt: 'Pick the 1 true statement about the swapped customs manifest.',
    options: [
      [
        'manifest',
        'Dual manifests prove Atty. Clarissa Del Rosario (C.D.R.) concealed ₱320,000 in forged-plate chassis linking J-184, B-409, and F-412',
      ],
      ['ppa14', 'Flatbed NCB-814 entered Gate 14 with a verified Manila Port Authority Seal #14'],
    ],
  },
  {
    step: 'Step 3',
    title: 'Prove they were at the scene',
    prompt: 'Pick the 1 true statement from the synced Berth 4 cameras & lab report.',
    options: [
      [
        'berthSync',
        'Aligned cameras (+7 min) place Atty. Clarissa entering via RFID P-01 at 2:13 AM and exiting with red seal packet C-414 at 2:16 AM',
      ],
      ['slip', 'Dr. Soriano ruled the injury an accidental slip against a mooring bollard'],
    ],
  },
]

export function tondoStorySteps(f: TondoState): readonly StoryStep[] {
  const ch1 = tondoSolved(f, 'waybill') && tondoSolved(f, 'seals')
  const ch2 = tondoSolved(f, 'cecil') && tondoSolved(f, 'apronCam')
  const ch3 = tondoSolved(f, 'manifest') && tondoSolved(f, 'berthSync')
  return [
    { id: 'c1', chapter: '1', title: 'Forged gate pass', done: ch1, active: !ch1 },
    { id: 'c2', chapter: '2', title: 'Forklift exit', done: ch2, active: ch1 && !ch2 },
    { id: 'c3', chapter: '3', title: 'Berth 4 override', done: ch3, active: ch1 && ch2 && !ch3 },
    {
      id: 'solve',
      chapter: '★',
      title: 'Close Season 01',
      done: f.closed,
      active: ch1 && ch2 && ch3 && !f.closed,
    },
  ]
}

export function tondoNextLead(f: TondoState): GuidedStep<TondoScene, TondoActionId> {
  if (f.closed) {
    return {
      badge: 'Season 01 closed',
      title: 'Season 01 Syndicate Dismantled',
      location: 'Pier 14 · Manila Bay Dawn',
      photo: './art/tondoend.webp',
      recap: 'Atty. Clarissa Del Rosario’s forged waybill, ₱320,000 chassis swap, and +7 min Berth 4 CCTV closed the entire syndicate trail.',
      summary: 'Atty. Clarissa Del Rosario is charged and the entire Manila syndicate is dismantled.',
      cta: 'Review Season 01 epilogue',
      kind: 'ending',
    }
  }
  if (tondoCanAccuse(f)) {
    return {
      badge: 'Ready to close Season 01',
      title: 'Name the Syndicate Mastermind',
      location: 'Case 04 Finale · Final 3-step check',
      photo: './art/berth.webp',
      recap: 'Forklift foreman Bong returned at 2:10 AM, Clarissa hid ₱320,000 in forged chassis, and synced CCTV tracks RFID P-01 at 2:13 AM.',
      summary: 'Every Pier 14 clue is locked in! Name the syndicate mastermind in 3 quick steps.',
      cta: 'Solve Case 04 Finale',
      kind: 'accuse',
    }
  }
  const hasStar = tondoStars(f) >= 1
  if (tondoScoreFor(f, 'warehouse') === 0) {
    return {
      badge: 'Chapter 1 · Search',
      title: 'Search Customs Bay 7',
      location: 'North Harbor Pier 14 · Tondo',
      photo: './art/warehouse.webp',
      recap: 'Gate 14 logged flatbed NCB-814 entering under a suspicious seal. Search Customs Bay 7 for the cut container seal.',
      summary: 'Search Customs Bay 7 for the bolt cutter and torn red container seal tag.',
      cta: 'Continue: Search Bay 7',
      kind: 'search',
      scene: 'warehouse',
    }
  }
  if (!tondoSolved(f, 'waybill') && (f.paid.includes('waybill') || hasStar)) {
    return {
      badge: 'Chapter 1 · Clue',
      title: 'Audit Truck NCB-814’s waybill',
      location: 'Pier 14 Gatehouse · Mang Cardo',
      photo: './art/cardo.webp',
      recap: 'Compare Truck NCB-814’s rush pass against genuine Port Authority passes with guard Mang Cardo.',
      summary: 'Compare Truck NCB-814’s waybill with Mang Cardo to expose the forged Die #09 stamp.',
      cta: 'Continue: Check gate waybill',
      kind: 'action',
      action: 'waybill',
    }
  }
  if (!tondoSolved(f, 'seals') && (f.paid.includes('seals') || hasStar)) {
    return {
      badge: 'Chapter 1 · Clue',
      title: 'Align torn red seal tag C-414',
      location: 'Customs Bay 7 · Evidence Desk',
      photo: './art/warehouse.webp',
      recap: 'The truck used Intramuros’s counterfeit Die #09. Reconnect red seal tag C-414 to find whose RFID badge cleared the berth.',
      summary: 'Align torn red seal tag C-414 to see whose initials and RFID card released CH-414.',
      cta: 'Continue: Check red seal tag',
      kind: 'action',
      action: 'seals',
    }
  }
  if (tondoScoreFor(f, 'carenderia') === 0) {
    return {
      badge: 'Chapter 2 · Search',
      title: 'Search the pier carenderia',
      location: 'Pier 14 Waterfront · Tondo',
      photo: './art/carenderia.webp',
      recap: 'Seal tag C-414 reveals initials “C.D.R.” and RFID P-01. Next, trace Capt. Danny’s 1:55 AM stop at Aling Cecil’s carenderia.',
      summary: 'Search the pier-side carenderia where Capt. Danny stopped at 1:55 AM.',
      cta: 'Continue: Search carenderia',
      kind: 'search',
      scene: 'carenderia',
    }
  }
  if (tondoScoreFor(f, 'dockyard') === 0) {
    return {
      badge: 'Chapter 2 · Search',
      title: 'Search the container apron',
      location: 'Berth 4 Dockyard · Tondo',
      photo: './art/dockyard.webp',
      recap: 'We traced Capt. Danny’s stop at the carenderia. Search the wet apron to check the forklift route and camera angle.',
      summary: 'Search the wet container apron to trace the forklift run and harbor camera angle.',
      cta: 'Continue: Search container apron',
      kind: 'search',
      scene: 'dockyard',
    }
  }
  if (!tondoSolved(f, 'cecil') && (f.paid.includes('cecil') || hasStar)) {
    return {
      badge: 'Chapter 2 · Witness',
      title: 'Talk to Aling Cecil',
      location: 'Pier Carenderia · Tondo',
      photo: './art/cecil.webp',
      recap: 'Aling Cecil poured Capt. Danny’s last coffee at 1:55 AM and saw who headed toward Berth 4 before the tide.',
      summary: 'Talk to Aling Cecil about Capt. Danny’s red seal tag and who walked toward Berth 4.',
      cta: 'Continue: Talk to Aling Cecil',
      kind: 'action',
      action: 'cecil',
    }
  }
  if (!tondoSolved(f, 'apronCam') && (f.paid.includes('apronCam') || hasStar)) {
    return {
      badge: 'Chapter 2 · CCTV',
      title: 'Check apron CCTV with Bong',
      location: 'Container Apron · Bong Pascual',
      photo: './art/bong.webp',
      recap: 'Aling Cecil saw Capt. Danny holding seal C-414. Check infrared apron CCTV with Bong to verify his 2:10 AM return.',
      summary: 'Check apron CCTV with Bong to confirm he returned to the shed by 2:10 AM.',
      cta: 'Continue: Check apron CCTV',
      kind: 'action',
      action: 'apronCam',
    }
  }
  if (tondoScoreFor(f, 'brokerage') === 0) {
    return {
      badge: 'Chapter 3 · Search',
      title: 'Search Del Rosario Brokerage',
      location: 'Portside Office · Tondo',
      photo: './art/brokerage.webp',
      recap: 'Apron footage cleared Bong — he returned empty-handed at 2:10 AM. Search Del Rosario Brokerage for the swapped manifests.',
      summary: 'Bong cleared the apron early. Search Del Rosario Brokerage for the swapped manifests.',
      cta: 'Continue: Search brokerage',
      kind: 'search',
      scene: 'brokerage',
    }
  }
  if (tondoScoreFor(f, 'berth') === 0) {
    return {
      badge: 'Chapter 3 · Search',
      title: 'Search the Berth 4 control room',
      location: 'Pier 14 · Berth 4 Tower',
      photo: './art/berth.webp',
      recap: 'The brokerage office exposed two conflicting cargo filings. Search Berth 4 control for RFID P-01 logs and monitors.',
      summary: 'Search the Berth 4 control room for RFID P-01 logs and the berth CCTV monitors.',
      cta: 'Continue: Search Berth 4',
      kind: 'search',
      scene: 'berth',
    }
  }
  if (!tondoSolved(f, 'manifest') && (f.paid.includes('manifest') || hasStar)) {
    return {
      badge: 'Chapter 3 · Motive',
      title: 'Compare the dual cargo manifests',
      location: 'Brokerage · Gerry & Capt. Arturo',
      photo: './art/clarissa.webp',
      recap: 'Compare Gerry’s ₱480,000 chassis manifest against Clarissa’s ₱160,000 scrap filing linking every Season 01 case.',
      summary: 'Compare Gerry’s ₱480,000 chassis manifest against Clarissa’s ₱160,000 scrap filing.',
      cta: 'Continue: Check dual manifests',
      kind: 'action',
      action: 'manifest',
    }
  }
  if (!tondoSolved(f, 'berthSync') && (f.paid.includes('berthSync') || hasStar)) {
    return {
      badge: 'Chapter 3 · Final proof',
      title: 'Sync the Berth 4 CCTV clock',
      location: 'Berth 4 Control · Final Evidence',
      photo: './art/berthcam.webp',
      recap: 'Clarissa hid ₱320,000 in forged chassis linking Quiapo, Binondo, and Intramuros. Fix Berth 4’s +7 min clock lag to lock the timeline.',
      summary: 'Align the apron and Berth 4 clocks (+7 min) to prove who swiped RFID P-01 at 2:13 AM.',
      cta: 'Continue: Sync Berth 4 clock',
      kind: 'action',
      action: 'berthSync',
    }
  }
  return {
    badge: 'Earn 1 star to continue',
    title: 'Earn 1 star at Pier 14 Gatehouse',
    location: 'North Harbor · Tondo',
    photo: './art/piergate.webp',
    recap: 'You need 1 star to unlock the next evidence review. Replay any Pier 14 scene for extra stars.',
    summary: 'Replay any searched Pier 14 location to earn a star for the next evidence review.',
    cta: 'Replay gatehouse search',
    kind: 'search',
    scene: 'piergate',
  }
}
