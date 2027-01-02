import { create } from 'zustand'
import { mastery } from './search'
import { portraitIds, type PortraitId } from './cast'
import { bonusIds, type BonusId } from './bonus'
import { tondoBonusMeta } from './tondoBonus'
import { tondoScenes, type TondoScene } from './tondoScenes'

export { tondoScenes, type TondoScene }

export const tondoSceneNames: Record<TondoScene, string> = {
  piergate: 'Pier 14 gatehouse',
  warehouse: 'Customs Bay 7',
  carenderia: 'Pier-side carenderia',
  dockyard: 'Container apron',
  brokerage: 'Del Rosario brokerage',
  berth: 'Berth 4 control room',
}

export const tondoPhotos: Record<TondoScene, string> = {
  piergate: './art/piergate.webp',
  warehouse: './art/warehouse.webp',
  carenderia: './art/carenderia.webp',
  dockyard: './art/dockyard.webp',
  brokerage: './art/brokerage.webp',
  berth: './art/berth.webp',
}

export const tondoActionIds = [
  'waybill',
  'seals',
  'cecil',
  'apronCam',
  'manifest',
  'berthSync',
] as const
export type TondoActionId = (typeof tondoActionIds)[number]

export const tondoActionScene: Record<TondoActionId, TondoScene> = {
  waybill: 'piergate',
  seals: 'warehouse',
  cecil: 'carenderia',
  apronCam: 'dockyard',
  manifest: 'berth',
  berthSync: 'berth',
}

export const tondoSuspectIds = ['cardo', 'bong', 'clarissa', 'gerry', 'arturo'] as const
export type TondoSuspectId = (typeof tondoSuspectIds)[number]

export const tondoStages = [
  'brief',
  'search',
  'results',
  'hub',
  'action',
  'bonus',
  'accuse',
  'ending',
] as const
export type TondoStage = (typeof tondoStages)[number]

export type TondoRound = {
  queue: string[]
  found: string[]
  elapsed: number
  lastFind: number | null
  streak: number
  points: number
  misses: number
  recentMisses: number[]
  frozenUntil: number
  hints: number
  hintsSpent: number
}

export type TondoState = {
  name: string
  portrait?: PortraitId
  stage: TondoStage
  scene: TondoScene
  round: TondoRound
  sceneScores: Partial<Record<TondoScene, number>>
  sceneBest: Partial<Record<TondoScene, number>>
  bonusScores?: Partial<Record<BonusId, number>>
  bonusBest?: Partial<Record<BonusId, number>>
  bonusStage?: BonusId
  paid: TondoActionId[]
  solved: TondoActionId[]
  action?: TondoActionId
  closed: boolean
  cardoHeard: number[]
  cecilRoute?: 'seals' | 'coffee' | 'truck'
  cecilTone?: 'respectful' | 'pressed'
  cecilHeard: number[]
  bongHeard: number[]
  brokerageHeard: string[]
  pinned: string[]
  labReviewed: boolean
  epilogueStep: number
}

export const tondoSaveKey = 'manila-files:case04:v1'

export function emptyTondoRound(queue: readonly string[]): TondoRound {
  return {
    queue: [...queue],
    found: [],
    elapsed: 0,
    lastFind: null,
    streak: 0,
    points: 0,
    misses: 0,
    recentMisses: [],
    frozenUntil: 0,
    hints: 3,
    hintsSpent: 0,
  }
}

export function startTondo(
  name: string,
  firstQueue: readonly string[],
  portrait?: PortraitId,
): TondoState {
  return {
    name: name.trim().slice(0, 24) || 'Cruz',
    ...(portrait ? { portrait } : {}),
    stage: 'brief',
    scene: 'piergate',
    round: emptyTondoRound(firstQueue),
    sceneScores: {},
    sceneBest: {},
    paid: [],
    solved: [],
    closed: false,
    cardoHeard: [],
    cecilHeard: [],
    bongHeard: [],
    brokerageHeard: [],
    pinned: [],
    labReviewed: false,
    epilogueStep: 0,
  }
}

export const tondoScoreFor = (f: TondoState, scene: TondoScene = f.scene) =>
  f.sceneScores[scene] ?? 0

export const tondoBonusScoreFor = (f: TondoState, id: BonusId) => f.bonusScores?.[id] ?? 0

export const tondoEarnedStars = (f: TondoState) =>
  tondoScenes.reduce((sum, s) => sum + mastery(tondoScoreFor(f, s)), 0) +
  bonusIds.reduce((sum, id) => sum + mastery(tondoBonusScoreFor(f, id)), 0)

export const tondoStars = (f: TondoState) => tondoEarnedStars(f) - f.paid.length

export const tondoSolved = (f: TondoState, id: TondoActionId) => f.solved.includes(id)

export const tondoBonusAvailable = (f: TondoState, id: BonusId) =>
  tondoBonusMeta[id].requires.every((scene) => tondoScoreFor(f, scene) > 0)

export function openTondoBonus(f: TondoState, id: BonusId): TondoState {
  if (f.stage !== 'hub' || !tondoBonusAvailable(f, id)) return f
  return { ...f, stage: 'bonus', bonusStage: id }
}

export function recordTondoBonusScore(f: TondoState, id: BonusId, points: number): TondoState {
  if (f.stage !== 'bonus' || f.bonusStage !== id || !Number.isFinite(points) || points <= 0)
    return f
  return {
    ...f,
    bonusScores: { ...f.bonusScores, [id]: tondoBonusScoreFor(f, id) + points },
    bonusBest: { ...f.bonusBest, [id]: Math.max(points, f.bonusBest?.[id] ?? 0) },
  }
}

export function tondoAvailable(f: TondoState, scene: TondoScene): boolean {
  switch (scene) {
    case 'piergate':
      return true
    case 'warehouse':
      return tondoScoreFor(f, 'piergate') > 0
    case 'carenderia':
      return tondoSolved(f, 'waybill') && tondoSolved(f, 'seals')
    case 'dockyard':
      return tondoScoreFor(f, 'carenderia') > 0
    case 'brokerage':
      return tondoSolved(f, 'cecil') && tondoSolved(f, 'apronCam')
    case 'berth':
      return tondoScoreFor(f, 'brokerage') > 0
  }
}

export const tondoCanAccuse = (f: TondoState) =>
  tondoActionIds.every((id) => tondoSolved(f, id))

export function tondoBonus(r: TondoRound) {
  const speed = Math.max(0, 12000 - 100 * Math.floor(r.elapsed / 1000))
  const accuracy = r.misses ? 0 : 1000
  const unused = 500 * Math.max(0, 3 - r.hintsSpent)
  return { speed, accuracy, unused }
}

export function tondoTotal(r: TondoRound) {
  if (r.queue.length) return r.points
  const { speed, accuracy, unused } = tondoBonus(r)
  return r.points + speed + accuracy + unused
}

export function advanceTondoRound(r: TondoRound, ms: number): TondoRound {
  if (!r.queue.length || ms <= 0 || !Number.isFinite(ms)) return r
  const elapsed = r.elapsed + ms
  const refill = Math.floor(elapsed / 30000) - Math.floor(r.elapsed / 30000)
  const expired = r.lastFind !== null && elapsed - r.lastFind > 4000
  return { ...r, elapsed, streak: expired ? 0 : r.streak, hints: Math.min(3, r.hints + refill) }
}

export function hintTondoRound(r: TondoRound): TondoRound {
  if (!r.queue.length || !r.hints || r.elapsed < r.frozenUntil) return r
  return { ...r, hints: r.hints - 1, hintsSpent: r.hintsSpent + 1, streak: 0, lastFind: null }
}

export function pickTondoRound(r: TondoRound, id: string | null, visible = 4): TondoRound {
  if (!r.queue.length || r.elapsed < r.frozenUntil) return r
  if (id !== null && !r.queue.slice(0, visible).includes(id)) return r
  if (id === null) {
    const recent = [...r.recentMisses.filter((t) => r.elapsed - t < 2000), r.elapsed]
    const freeze = recent.length >= 3
    return {
      ...r,
      streak: 0,
      lastFind: null,
      misses: r.misses + 1,
      recentMisses: freeze ? [] : recent,
      frozenUntil: freeze ? r.elapsed + 2000 : 0,
    }
  }
  const streak = Math.min(6, r.streak + 1)
  return {
    ...r,
    queue: r.queue.filter((q) => q !== id),
    found: [...r.found, id],
    points: r.points + 500 * streak,
    streak,
    lastFind: r.elapsed,
  }
}

export function updateTondoRound(f: TondoState, round: TondoRound): TondoState {
  if (f.stage !== 'search' || !f.round.queue.length) return f
  if (round.queue.length) return { ...f, round }
  const result = tondoTotal(round)
  return {
    ...f,
    stage: 'results',
    round,
    sceneScores: { ...f.sceneScores, [f.scene]: tondoScoreFor(f, f.scene) + result },
    sceneBest: { ...f.sceneBest, [f.scene]: Math.max(result, f.sceneBest[f.scene] ?? 0) },
  }
}

export function visitTondo(
  f: TondoState,
  scene: TondoScene,
  queue: readonly string[],
): TondoState {
  if (!tondoAvailable(f, scene) || !['hub', 'results'].includes(f.stage)) return f
  return { ...f, scene, stage: 'search', round: emptyTondoRound(queue) }
}

export function abandonTondoSearch(f: TondoState): TondoState {
  if (f.stage !== 'search' || tondoScoreFor(f, 'piergate') <= 0) return f
  return { ...f, stage: 'hub', round: emptyTondoRound([]) }
}

export function openTondoAction(f: TondoState, action: TondoActionId): TondoState {
  if (f.stage !== 'hub' || !tondoScoreFor(f, tondoActionScene[action])) return f
  if (!f.paid.includes(action) && tondoStars(f) < 1) return f
  return {
    ...f,
    stage: 'action',
    action,
    paid: f.paid.includes(action) ? f.paid : [...f.paid, action],
  }
}

const tondoCorrectAnswers: Record<TondoActionId, string> = {
  waybill: 'forged-sticker',
  seals: 'cdr-p01',
  cecil: 'coffee-radio',
  apronCam: 'bong-cleared',
  manifest: 'clarissa-smuggled',
  berthSync: 'plus7',
}

export function solveTondoAction(f: TondoState, answer: string): TondoState {
  if (f.stage !== 'action' || !f.action || answer !== tondoCorrectAnswers[f.action]) return f
  return {
    ...f,
    stage: 'hub',
    solved: f.solved.includes(f.action) ? f.solved : [...f.solved, f.action],
  }
}

export function accuseTondo(f: TondoState, suspect: string, findings: string[]): TondoState {
  if (
    f.stage !== 'accuse' ||
    !tondoCanAccuse(f) ||
    suspect !== 'clarissa' ||
    findings.length !== 3 ||
    !['forklift', 'berthSync', 'manifest'].every((id) => findings.includes(id))
  )
    return f
  return { ...f, stage: 'ending', closed: true }
}

export type TondoAccusationFeedback = {
  liaTaglish: string
  liaEnglish: string
  reopenAction: TondoActionId
  reopenLabel: string
}

export function diagnoseTondoAccusation(
  suspect: string,
  findings: string[],
): TondoAccusationFeedback {
  if (suspect === 'bong') {
    return {
      liaTaglish:
        'Bumalik si Bong sa repair shed nang 2:10 AM nang walang bitbit—bago pa naganap ang pag-atake sa Berth 4 nang 2:14 AM.',
      liaEnglish:
        'Bong walked back to the repair shed empty-handed at 2:10 AM—before the 2:14 AM Berth 4 confrontation. Reopen the apron CCTV.',
      reopenAction: 'apronCam',
      reopenLabel: 'Reopen 2:10 AM apron CCTV clip',
    }
  }
  if (suspect === 'cardo') {
    return {
      liaTaglish:
        'Nalusutan lang si Mang Cardo ng pekeng selyo #09 sa waybill W-714, pero sino ang nag-utos ng kargamento at gumamit ng RFID P-01?',
      liaEnglish:
        'Mang Cardo was fooled by the forged Die #09 sticker on waybill W-714, not the mastermind behind RFID P-01.',
      reopenAction: 'manifest',
      reopenLabel: 'Reopen dual manifest audit',
    }
  }
  if (suspect === 'gerry' || suspect === 'arturo') {
    return {
      liaTaglish:
        'Nananatili si Capt. Arturo sa tulay ng MV Lakambini at si Gerry pa ang nag-flag ng discrepancy. Kaninong inisyal na C.D.R. ang nasa M-414-R?',
      liaEnglish:
        'Capt. Arturo stayed on the ship bridge and Gerry flagged the discrepancy. Whose C.D.R. initials signed the forged M-414-R manifest?',
      reopenAction: 'manifest',
      reopenLabel: 'Reopen dual manifest audit',
    }
  }
  if (!findings.includes('forklift')) {
    return {
      liaTaglish:
        'Ihiwalay muna natin ang 2:10 AM na pagbalik ni Bong sa apron bago ilagay ang pumatay sa Berth 4 nang 2:13 AM.',
      liaEnglish:
        'Explicitly separate Bong Pascual’s 2:10 AM empty-handed return before placing the assailant at Berth 4.',
      reopenAction: 'apronCam',
      reopenLabel: 'Reopen apron CCTV & Bong interview',
    }
  }
  if (!findings.includes('berthSync')) {
    return {
      liaTaglish:
        'Kailangan nating banggitin ang +7 minutong clock alignment na naglalagay kay Atty. Clarissa sa Berth 4 nang 2:13–2:16 AM gamit ang RFID P-01.',
      liaEnglish:
        'Cite the +7 minute Berth 4 clock alignment placing Atty. Clarissa on the catwalk at 2:13–2:16 AM with RFID P-01.',
      reopenAction: 'berthSync',
      reopenLabel: 'Reopen Berth 4 camera alignment',
    }
  }
  if (!findings.includes('manifest')) {
    return {
      liaTaglish:
        'Bakit niya pinigil si Capt. Danny? Balikan natin ang ₱320,000 na palit-manifestong M-414-R na may pirmang C.D.R.',
      liaEnglish:
        'Cite the ₱320,000 dual-manifest customs skim (M-414 vs. M-414-R) signed C.D.R. to prove motive.',
      reopenAction: 'manifest',
      reopenLabel: 'Reopen dual manifest audit',
    }
  }
  return {
    liaTaglish:
      'May maling pahayag na napili. Piliin lang ang eksaktong tatlong patunay mula sa ebidensya ng Pier 14.',
    liaEnglish:
      'One selected statement contradicts the Pier 14 file. Choose only the exact three evidence-backed findings.',
    reopenAction: 'berthSync',
    reopenLabel: 'Review Pier 14 records',
  }
}

function validScoreMap(raw: unknown, allowed: readonly string[]): boolean {
  if (raw === undefined) return true
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false
  return Object.entries(raw as Record<string, unknown>).every(
    ([k, v]) => allowed.includes(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0,
  )
}

export function decodeTondo(raw: string | null): TondoState | null {
  try {
    const f = JSON.parse(raw ?? 'null') as TondoState
    if (
      !f ||
      typeof f.name !== 'string' ||
      !tondoStages.includes(f.stage) ||
      !tondoScenes.includes(f.scene) ||
      typeof f.closed !== 'boolean' ||
      typeof f.labReviewed !== 'boolean'
    )
      return null
    if (f.portrait !== undefined && !portraitIds.includes(f.portrait)) return null
    if (!Array.isArray(f.paid) || !Array.isArray(f.solved)) return null
    if (new Set(f.paid).size !== f.paid.length || new Set(f.solved).size !== f.solved.length)
      return null
    if (f.paid.some((id) => !tondoActionIds.includes(id))) return null
    if (f.solved.some((id) => !tondoActionIds.includes(id) || !f.paid.includes(id))) return null
    if (
      !f.sceneScores ||
      !validScoreMap(f.sceneScores, tondoScenes) ||
      !validScoreMap(f.sceneBest, tondoScenes) ||
      !validScoreMap(f.bonusScores, bonusIds) ||
      !validScoreMap(f.bonusBest, bonusIds)
    )
      return null
    if (
      !Array.isArray(f.cardoHeard) ||
      !Array.isArray(f.cecilHeard) ||
      !Array.isArray(f.bongHeard) ||
      !Array.isArray(f.brokerageHeard) ||
      !Array.isArray(f.pinned)
    )
      return null
    if (f.stage === 'action' && (!f.action || !f.paid.includes(f.action))) return null
    if (f.bonusStage !== undefined && !bonusIds.includes(f.bonusStage)) return null
    if (f.stage === 'bonus' && (!f.bonusStage || !tondoBonusAvailable(f, f.bonusStage)))
      return null
    if ((f.closed || ['accuse', 'ending'].includes(f.stage)) && !tondoCanAccuse(f)) return null
    if (tondoStars(f) < 0) return null
    if (
      !f.round ||
      !Array.isArray(f.round.queue) ||
      !Array.isArray(f.round.found) ||
      typeof f.round.elapsed !== 'number' ||
      !Number.isFinite(f.round.elapsed) ||
      typeof f.round.points !== 'number' ||
      !Number.isFinite(f.round.points) ||
      (f.stage === 'search' && f.round.queue.length === 0)
    )
      return null
    return { ...f, sceneBest: f.sceneBest ?? {} }
  } catch {
    return null
  }
}

type Case4Store = {
  file: TondoState | null
  write: (file: TondoState | null, save?: boolean) => void
}

function restoreTondo(): TondoState | null {
  try {
    return decodeTondo(window.localStorage.getItem(tondoSaveKey))
  } catch {
    return null
  }
}

export const useCase4 = create<Case4Store>((set) => ({
  file: restoreTondo(),
  write(file, save = true) {
    if (!save) {
      set({ file })
      return
    }
    try {
      if (file) window.localStorage.setItem(tondoSaveKey, JSON.stringify(file))
      else window.localStorage.removeItem(tondoSaveKey)
    } catch {
      /* Session-only fallback. */
    }
    set({ file })
  },
}))
