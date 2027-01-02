import { create } from 'zustand'
import { mastery } from './search'
import { portraitIds, type PortraitId } from './cast'
import { bonusIds, type BonusId } from './bonus'
import { binondoBonusMeta } from './binondoBonus'

export const binondoScenes = [
  'storefront',
  'stockroom',
  'teahouse',
  'alley',
  'annex',
  'counting',
] as const
export type BinondoScene = (typeof binondoScenes)[number]

export const binondoSceneNames: Record<BinondoScene, string> = {
  storefront: 'Auto supply counter',
  stockroom: 'Rear stockroom',
  teahouse: 'Corner panciteria',
  alley: 'Estero loading alley',
  annex: 'Fleet annex desk',
  counting: 'Counting room',
}

export const binondoPhotos: Record<BinondoScene, string> = {
  storefront: './art/storefront.webp',
  stockroom: './art/stockroom.webp',
  teahouse: './art/teahouse.webp',
  alley: './art/alley.webp',
  annex: './art/annex.webp',
  counting: './art/counting.webp',
}

export const binondoActionIds = ['audit', 'stub', 'sally', 'delivery', 'books', 'alleySync'] as const
export type BinondoActionId = (typeof binondoActionIds)[number]

export const binondoActionScene: Record<BinondoActionId, BinondoScene> = {
  audit: 'storefront',
  stub: 'stockroom',
  sally: 'teahouse',
  delivery: 'alley',
  books: 'counting',
  alleySync: 'counting',
}

export const binondoSuspectIds = ['victor', 'jun', 'marco', 'dante', 'gina'] as const
export type BinondoSuspectId = (typeof binondoSuspectIds)[number]

export const binondoStages = [
  'brief',
  'search',
  'results',
  'hub',
  'action',
  'bonus',
  'accuse',
  'ending',
] as const
export type BinondoStage = (typeof binondoStages)[number]

export type BinondoRound = {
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

export type BinondoState = {
  name: string
  portrait?: PortraitId
  stage: BinondoStage
  scene: BinondoScene
  round: BinondoRound
  sceneScores: Partial<Record<BinondoScene, number>>
  sceneBest: Partial<Record<BinondoScene, number>>
  bonusScores?: Partial<Record<BonusId, number>>
  bonusBest?: Partial<Record<BonusId, number>>
  bonusStage?: BonusId
  paid: BinondoActionId[]
  solved: BinondoActionId[]
  action?: BinondoActionId
  closed: boolean
  victorHeard: number[]
  sallyRoute?: 'who' | 'stub' | 'when'
  sallyTone?: 'respectful' | 'pressed'
  sallyHeard: number[]
  junHeard: number[]
  annexHeard: string[]
  pinned: string[]
  labReviewed: boolean
  epilogueStep: number
}

export const binondoSaveKey = 'manila-files:case02:v1'

export function emptyBinondoRound(queue: readonly string[]): BinondoRound {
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

export function startBinondo(
  name: string,
  firstQueue: readonly string[],
  portrait?: PortraitId,
): BinondoState {
  return {
    name: name.trim().slice(0, 24) || 'Cruz',
    ...(portrait ? { portrait } : {}),
    stage: 'brief',
    scene: 'storefront',
    round: emptyBinondoRound(firstQueue),
    sceneScores: {},
    sceneBest: {},
    paid: [],
    solved: [],
    closed: false,
    victorHeard: [],
    sallyHeard: [],
    junHeard: [],
    annexHeard: [],
    pinned: [],
    labReviewed: false,
    epilogueStep: 0,
  }
}

export const binondoScoreFor = (f: BinondoState, scene: BinondoScene = f.scene) =>
  f.sceneScores[scene] ?? 0

export const binondoBonusScoreFor = (f: BinondoState, id: BonusId) => f.bonusScores?.[id] ?? 0

export const binondoEarnedStars = (f: BinondoState) =>
  binondoScenes.reduce((sum, s) => sum + mastery(binondoScoreFor(f, s)), 0) +
  bonusIds.reduce((sum, id) => sum + mastery(binondoBonusScoreFor(f, id)), 0)

export const binondoStars = (f: BinondoState) => binondoEarnedStars(f) - f.paid.length

export const binondoBonusAvailable = (f: BinondoState, id: BonusId) =>
  binondoBonusMeta[id].requires.every((scene) => binondoScoreFor(f, scene) > 0)

export function openBinondoBonus(f: BinondoState, id: BonusId): BinondoState {
  if (f.stage !== 'hub' || !binondoBonusAvailable(f, id)) return f
  return { ...f, stage: 'bonus', bonusStage: id }
}

export function recordBinondoBonusScore(
  f: BinondoState,
  id: BonusId,
  points: number,
): BinondoState {
  if (f.stage !== 'bonus' || f.bonusStage !== id || !Number.isFinite(points) || points <= 0)
    return f
  return {
    ...f,
    bonusScores: { ...f.bonusScores, [id]: binondoBonusScoreFor(f, id) + points },
    bonusBest: { ...f.bonusBest, [id]: Math.max(points, f.bonusBest?.[id] ?? 0) },
  }
}

export const binondoSolved = (f: BinondoState, id: BinondoActionId) => f.solved.includes(id)

export function binondoAvailable(f: BinondoState, scene: BinondoScene): boolean {
  switch (scene) {
    case 'storefront':
      return true
    case 'stockroom':
      return binondoScoreFor(f, 'storefront') > 0
    case 'teahouse':
      return binondoSolved(f, 'audit') && binondoSolved(f, 'stub')
    case 'alley':
      return binondoScoreFor(f, 'teahouse') > 0
    case 'annex':
      return binondoSolved(f, 'sally') && binondoSolved(f, 'delivery')
    case 'counting':
      return binondoScoreFor(f, 'annex') > 0
  }
}

export const binondoCanAccuse = (f: BinondoState) =>
  binondoActionIds.every((id) => binondoSolved(f, id))

export function binondoBonus(r: BinondoRound) {
  const speed = Math.max(0, 12000 - 100 * Math.floor(r.elapsed / 1000))
  const accuracy = r.misses ? 0 : 1000
  const unused = 500 * Math.max(0, 3 - r.hintsSpent)
  return { speed, accuracy, unused }
}

export function binondoTotal(r: BinondoRound) {
  if (r.queue.length) return r.points
  const { speed, accuracy, unused } = binondoBonus(r)
  return r.points + speed + accuracy + unused
}

export function advanceBinondoRound(r: BinondoRound, ms: number): BinondoRound {
  if (!r.queue.length || ms <= 0 || !Number.isFinite(ms)) return r
  const elapsed = r.elapsed + ms
  const refill = Math.floor(elapsed / 30000) - Math.floor(r.elapsed / 30000)
  const expired = r.lastFind !== null && elapsed - r.lastFind > 4000
  return { ...r, elapsed, streak: expired ? 0 : r.streak, hints: Math.min(3, r.hints + refill) }
}

export function hintBinondoRound(r: BinondoRound): BinondoRound {
  if (!r.queue.length || !r.hints || r.elapsed < r.frozenUntil) return r
  return { ...r, hints: r.hints - 1, hintsSpent: r.hintsSpent + 1, streak: 0, lastFind: null }
}

export function pickBinondoRound(r: BinondoRound, id: string | null, visible = 4): BinondoRound {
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

export function updateBinondoRound(f: BinondoState, round: BinondoRound): BinondoState {
  if (f.stage !== 'search' || !f.round.queue.length) return f
  if (round.queue.length) return { ...f, round }
  const result = binondoTotal(round)
  return {
    ...f,
    stage: 'results',
    round,
    sceneScores: { ...f.sceneScores, [f.scene]: binondoScoreFor(f, f.scene) + result },
    sceneBest: { ...f.sceneBest, [f.scene]: Math.max(result, f.sceneBest[f.scene] ?? 0) },
  }
}

export function visitBinondo(
  f: BinondoState,
  scene: BinondoScene,
  queue: readonly string[],
): BinondoState {
  if (!binondoAvailable(f, scene) || !['hub', 'results'].includes(f.stage)) return f
  return { ...f, scene, stage: 'search', round: emptyBinondoRound(queue) }
}

export function abandonBinondoSearch(f: BinondoState): BinondoState {
  if (f.stage !== 'search' || binondoScoreFor(f, 'storefront') <= 0) return f
  return { ...f, stage: 'hub', round: emptyBinondoRound([]) }
}

export function openBinondoAction(f: BinondoState, action: BinondoActionId): BinondoState {
  if (f.stage !== 'hub' || !binondoScoreFor(f, binondoActionScene[action])) return f
  if (!f.paid.includes(action) && binondoStars(f) < 1) return f
  return {
    ...f,
    stage: 'action',
    action,
    paid: f.paid.includes(action) ? f.paid : [...f.paid, action],
  }
}

const binondoCorrectAnswers: Record<BinondoActionId, string> = {
  audit: 'duplicate-invoice',
  stub: 'dock3-mc',
  sally: 'khaki-vest',
  delivery: 'jun-left',
  books: 'marco-skimmed',
  alleySync: 'minus6',
}

export function solveBinondoAction(f: BinondoState, answer: string): BinondoState {
  if (f.stage !== 'action' || !f.action || answer !== binondoCorrectAnswers[f.action]) return f
  return {
    ...f,
    stage: 'hub',
    solved: f.solved.includes(f.action) ? f.solved : [...f.solved, f.action],
  }
}

export function accuseBinondo(
  f: BinondoState,
  suspect: string,
  findings: string[],
): BinondoState {
  if (
    f.stage !== 'accuse' ||
    !binondoCanAccuse(f) ||
    suspect !== 'marco' ||
    findings.length !== 3 ||
    !['courier', 'keySync', 'ledger'].every((id) => findings.includes(id))
  )
    return f
  return { ...f, stage: 'ending', closed: true }
}

export type BinondoAccusationFeedback = {
  liaTaglish: string
  liaEnglish: string
  reopenAction: BinondoActionId
  reopenLabel: string
}

export function diagnoseBinondoAccusation(
  suspect: string,
  findings: string[],
): BinondoAccusationFeedback {
  if (suspect === 'jun') {
    return {
      liaTaglish: 'Umalis ang delivery van ni Jun nang 1:08 AM—bago pa pumasok ang pumatay nang 1:15 AM.',
      liaEnglish:
        'Jun’s delivery van left the alley at 1:08 AM—before the 1:15 AM entry. Reopen the alley camera record.',
      reopenAction: 'delivery',
      reopenLabel: 'Reopen 1:08 AM courier exit clip',
    }
  }
  if (suspect === 'victor') {
    return {
      liaTaglish:
        'Nagsinungaling si Victor tungkol sa bilang ng susi, pero kaninong inisyal ang nasa B-409 at dobleng ledger?',
      liaEnglish:
        'Victor hid the spare key count, but whose initials appear on stub B-409 and the twin ledger?',
      reopenAction: 'books',
      reopenLabel: 'Reopen twin ledger reconciliation',
    }
  }
  if (suspect === 'dante' || suspect === 'gina') {
    return {
      liaTaglish:
        'Sino ang may hawak ng spare key #3 at pumirma sa ₱18,400 na dobleng J-184 disbursement?',
      liaEnglish:
        'Who held spare key #3 and signed the ₱18,400 duplicate J-184 disbursement? Check the ledger and camera sync.',
      reopenAction: 'books',
      reopenLabel: 'Reopen twin ledger reconciliation',
    }
  }
  if (!findings.includes('courier')) {
    return {
      liaTaglish: 'Ihiwalay muna natin ang 1:08 AM na pag-alis ni Jun sa mas huling pagpasok sa stockroom.',
      liaEnglish: 'We must rule out Jun’s 1:08 AM departure before placing the culprit at 1:15 AM.',
      reopenAction: 'delivery',
      reopenLabel: 'Reopen alley CCTV & courier record',
    }
  }
  if (!findings.includes('keySync')) {
    return {
      liaTaglish: 'Kailangan nating isama ang −6 minutong clock alignment sa likod ng tindahan.',
      liaEnglish: 'Cite the −6 minute camera clock alignment placing Marco at 1:15–1:21 AM.',
      reopenAction: 'alleySync',
      reopenLabel: 'Reopen camera clock alignment',
    }
  }
  if (!findings.includes('ledger')) {
    return {
      liaTaglish: 'Bakit kinuha ni Marco ang audited ledger? Balikan natin ang twin ledger ng J-184.',
      liaEnglish: 'Cite the duplicate J-184 twin ledger signed by M.C. to establish motive.',
      reopenAction: 'books',
      reopenLabel: 'Reopen twin ledger reconciliation',
    }
  }
  return {
    liaTaglish: 'May maling pahayag na napili. Piliin lang ang eksaktong tatlong patunay mula sa ebidensya.',
    liaEnglish:
      'One selected statement contradicts the file. Choose only the exact three evidence-backed findings.',
    reopenAction: 'alleySync',
    reopenLabel: 'Review evidence records',
  }
}

function validScoreMap(raw: unknown, allowed: readonly string[]): boolean {
  if (raw === undefined) return true
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false
  return Object.entries(raw as Record<string, unknown>).every(
    ([k, v]) => allowed.includes(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0,
  )
}

export function decodeBinondo(raw: string | null): BinondoState | null {
  try {
    const f = JSON.parse(raw ?? 'null') as BinondoState
    if (
      !f ||
      typeof f.name !== 'string' ||
      !binondoStages.includes(f.stage) ||
      !binondoScenes.includes(f.scene) ||
      typeof f.closed !== 'boolean' ||
      typeof f.labReviewed !== 'boolean'
    )
      return null
    if (f.portrait !== undefined && !portraitIds.includes(f.portrait)) return null
    if (!Array.isArray(f.paid) || !Array.isArray(f.solved)) return null
    if (new Set(f.paid).size !== f.paid.length || new Set(f.solved).size !== f.solved.length)
      return null
    if (f.paid.some((id) => !binondoActionIds.includes(id))) return null
    if (f.solved.some((id) => !binondoActionIds.includes(id) || !f.paid.includes(id))) return null
    if (
      !f.sceneScores ||
      !validScoreMap(f.sceneScores, binondoScenes) ||
      !validScoreMap(f.sceneBest, binondoScenes) ||
      !validScoreMap(f.bonusScores, bonusIds) ||
      !validScoreMap(f.bonusBest, bonusIds)
    )
      return null
    if (
      !Array.isArray(f.victorHeard) ||
      !Array.isArray(f.sallyHeard) ||
      !Array.isArray(f.junHeard) ||
      !Array.isArray(f.annexHeard) ||
      !Array.isArray(f.pinned)
    )
      return null
    if (f.stage === 'action' && (!f.action || !f.paid.includes(f.action))) return null
    if (f.bonusStage !== undefined && !bonusIds.includes(f.bonusStage)) return null
    if (f.stage === 'bonus' && (!f.bonusStage || !binondoBonusAvailable(f, f.bonusStage)))
      return null
    if ((f.closed || ['accuse', 'ending'].includes(f.stage)) && !binondoCanAccuse(f)) return null
    if (binondoStars(f) < 0) return null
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

type Case2Store = {
  file: BinondoState | null
  write: (file: BinondoState | null, save?: boolean) => void
}

function restoreBinondo(): BinondoState | null {
  try {
    return decodeBinondo(window.localStorage.getItem(binondoSaveKey))
  } catch {
    return null
  }
}

export const useCase2 = create<Case2Store>((set) => ({
  file: restoreBinondo(),
  write(file, save = true) {
    if (!save) {
      set({ file })
      return
    }
    try {
      if (file) window.localStorage.setItem(binondoSaveKey, JSON.stringify(file))
      else window.localStorage.removeItem(binondoSaveKey)
    } catch {
      /* Session-only fallback. */
    }
    set({ file })
  },
}))
