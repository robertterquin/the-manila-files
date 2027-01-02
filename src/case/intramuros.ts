import { create } from 'zustand'
import { mastery } from './search'
import { portraitIds, type PortraitId } from './cast'
import { bonusIds, type BonusId } from './bonus'
import { intramurosBonusMeta } from './intramurosBonus'
import { intramurosScenes, type IntramurosScene } from './intramurosScenes'

export { intramurosScenes, type IntramurosScene }

export const intramurosSceneNames: Record<IntramurosScene, string> = {
  records: 'Permits counter',
  press: 'Back printshop',
  kapehan: 'Wall-side kapehan',
  courtyard: 'Stone courtyard',
  chambers: 'Licensing office',
  vault: 'Basement vault',
}

export const intramurosPhotos: Record<IntramurosScene, string> = {
  records: './art/records.webp',
  press: './art/press.webp',
  kapehan: './art/kapehan.webp',
  courtyard: './art/courtyard.webp',
  chambers: './art/chambers.webp',
  vault: './art/vault.webp',
}

export const intramurosActionIds = [
  'seal',
  'strip',
  'rosa',
  'courtyardCam',
  'registry',
  'vaultSync',
] as const
export type IntramurosActionId = (typeof intramurosActionIds)[number]

export const intramurosActionScene: Record<IntramurosActionId, IntramurosScene> = {
  seal: 'records',
  strip: 'press',
  rosa: 'kapehan',
  courtyardCam: 'courtyard',
  registry: 'vault',
  vaultSync: 'vault',
}

export const intramurosSuspectIds = ['nora', 'tomas', 'rafael', 'elena', 'noel'] as const
export type IntramurosSuspectId = (typeof intramurosSuspectIds)[number]

export const intramurosStages = [
  'brief',
  'search',
  'results',
  'hub',
  'action',
  'bonus',
  'accuse',
  'ending',
] as const
export type IntramurosStage = (typeof intramurosStages)[number]

export type IntramurosRound = {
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

export type IntramurosState = {
  name: string
  portrait?: PortraitId
  stage: IntramurosStage
  scene: IntramurosScene
  round: IntramurosRound
  sceneScores: Partial<Record<IntramurosScene, number>>
  sceneBest: Partial<Record<IntramurosScene, number>>
  bonusScores?: Partial<Record<BonusId, number>>
  bonusBest?: Partial<Record<BonusId, number>>
  bonusStage?: BonusId
  paid: IntramurosActionId[]
  solved: IntramurosActionId[]
  action?: IntramurosActionId
  closed: boolean
  noraHeard: number[]
  rosaRoute?: 'who' | 'cup' | 'sedan'
  rosaTone?: 'respectful' | 'pressed'
  rosaHeard: number[]
  tomasHeard: number[]
  chambersHeard: string[]
  pinned: string[]
  labReviewed: boolean
  epilogueStep: number
}

export const intramurosSaveKey = 'manila-files:case03:v1'

export function emptyIntramurosRound(queue: readonly string[]): IntramurosRound {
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

export function startIntramuros(
  name: string,
  firstQueue: readonly string[],
  portrait?: PortraitId,
): IntramurosState {
  return {
    name: name.trim().slice(0, 24) || 'Cruz',
    ...(portrait ? { portrait } : {}),
    stage: 'brief',
    scene: 'records',
    round: emptyIntramurosRound(firstQueue),
    sceneScores: {},
    sceneBest: {},
    paid: [],
    solved: [],
    closed: false,
    noraHeard: [],
    rosaHeard: [],
    tomasHeard: [],
    chambersHeard: [],
    pinned: [],
    labReviewed: false,
    epilogueStep: 0,
  }
}

export const intramurosScoreFor = (f: IntramurosState, scene: IntramurosScene = f.scene) =>
  f.sceneScores[scene] ?? 0

export const intramurosBonusScoreFor = (f: IntramurosState, id: BonusId) =>
  f.bonusScores?.[id] ?? 0

export const intramurosEarnedStars = (f: IntramurosState) =>
  intramurosScenes.reduce((sum, s) => sum + mastery(intramurosScoreFor(f, s)), 0) +
  bonusIds.reduce((sum, id) => sum + mastery(intramurosBonusScoreFor(f, id)), 0)

export const intramurosStars = (f: IntramurosState) => intramurosEarnedStars(f) - f.paid.length

export const intramurosSolved = (f: IntramurosState, id: IntramurosActionId) =>
  f.solved.includes(id)

export const intramurosBonusAvailable = (f: IntramurosState, id: BonusId) =>
  intramurosBonusMeta[id].requires.every((scene) => intramurosScoreFor(f, scene) > 0)

export function openIntramurosBonus(f: IntramurosState, id: BonusId): IntramurosState {
  if (f.stage !== 'hub' || !intramurosBonusAvailable(f, id)) return f
  return { ...f, stage: 'bonus', bonusStage: id }
}

export function recordIntramurosBonusScore(
  f: IntramurosState,
  id: BonusId,
  points: number,
): IntramurosState {
  if (f.stage !== 'bonus' || f.bonusStage !== id || !Number.isFinite(points) || points <= 0)
    return f
  return {
    ...f,
    bonusScores: { ...f.bonusScores, [id]: intramurosBonusScoreFor(f, id) + points },
    bonusBest: { ...f.bonusBest, [id]: Math.max(points, f.bonusBest?.[id] ?? 0) },
  }
}

export function intramurosAvailable(f: IntramurosState, scene: IntramurosScene): boolean {
  switch (scene) {
    case 'records':
      return true
    case 'press':
      return intramurosScoreFor(f, 'records') > 0
    case 'kapehan':
      return intramurosSolved(f, 'seal') && intramurosSolved(f, 'strip')
    case 'courtyard':
      return intramurosScoreFor(f, 'kapehan') > 0
    case 'chambers':
      return intramurosSolved(f, 'rosa') && intramurosSolved(f, 'courtyardCam')
    case 'vault':
      return intramurosScoreFor(f, 'chambers') > 0
  }
}

export const intramurosCanAccuse = (f: IntramurosState) =>
  intramurosActionIds.every((id) => intramurosSolved(f, id))

export function intramurosBonus(r: IntramurosRound) {
  const speed = Math.max(0, 12000 - 100 * Math.floor(r.elapsed / 1000))
  const accuracy = r.misses ? 0 : 1000
  const unused = 500 * Math.max(0, 3 - r.hintsSpent)
  return { speed, accuracy, unused }
}

export function intramurosTotal(r: IntramurosRound) {
  if (r.queue.length) return r.points
  const { speed, accuracy, unused } = intramurosBonus(r)
  return r.points + speed + accuracy + unused
}

export function advanceIntramurosRound(r: IntramurosRound, ms: number): IntramurosRound {
  if (!r.queue.length || ms <= 0 || !Number.isFinite(ms)) return r
  const elapsed = r.elapsed + ms
  const refill = Math.floor(elapsed / 30000) - Math.floor(r.elapsed / 30000)
  const expired = r.lastFind !== null && elapsed - r.lastFind > 4000
  return { ...r, elapsed, streak: expired ? 0 : r.streak, hints: Math.min(3, r.hints + refill) }
}

export function hintIntramurosRound(r: IntramurosRound): IntramurosRound {
  if (!r.queue.length || !r.hints || r.elapsed < r.frozenUntil) return r
  return { ...r, hints: r.hints - 1, hintsSpent: r.hintsSpent + 1, streak: 0, lastFind: null }
}

export function pickIntramurosRound(
  r: IntramurosRound,
  id: string | null,
  visible = 4,
): IntramurosRound {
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

export function updateIntramurosRound(f: IntramurosState, round: IntramurosRound): IntramurosState {
  if (f.stage !== 'search' || !f.round.queue.length) return f
  if (round.queue.length) return { ...f, round }
  const result = intramurosTotal(round)
  return {
    ...f,
    stage: 'results',
    round,
    sceneScores: { ...f.sceneScores, [f.scene]: intramurosScoreFor(f, f.scene) + result },
    sceneBest: { ...f.sceneBest, [f.scene]: Math.max(result, f.sceneBest[f.scene] ?? 0) },
  }
}

export function visitIntramuros(
  f: IntramurosState,
  scene: IntramurosScene,
  queue: readonly string[],
): IntramurosState {
  if (!intramurosAvailable(f, scene) || !['hub', 'results'].includes(f.stage)) return f
  return { ...f, scene, stage: 'search', round: emptyIntramurosRound(queue) }
}

export function abandonIntramurosSearch(f: IntramurosState): IntramurosState {
  if (f.stage !== 'search' || intramurosScoreFor(f, 'records') <= 0) return f
  return { ...f, stage: 'hub', round: emptyIntramurosRound([]) }
}

export function openIntramurosAction(
  f: IntramurosState,
  action: IntramurosActionId,
): IntramurosState {
  if (f.stage !== 'hub' || !intramurosScoreFor(f, intramurosActionScene[action])) return f
  if (!f.paid.includes(action) && intramurosStars(f) < 1) return f
  return {
    ...f,
    stage: 'action',
    action,
    paid: f.paid.includes(action) ? f.paid : [...f.paid, action],
  }
}

const intramurosCorrectAnswers: Record<IntramurosActionId, string> = {
  seal: 'phantom-seal',
  strip: 'rn-die09',
  rosa: 'barako-sedan',
  courtyardCam: 'tomas-left',
  registry: 'rafael-skimmed',
  vaultSync: 'plus5',
}

export function solveIntramurosAction(f: IntramurosState, answer: string): IntramurosState {
  if (f.stage !== 'action' || !f.action || answer !== intramurosCorrectAnswers[f.action]) return f
  return {
    ...f,
    stage: 'hub',
    solved: f.solved.includes(f.action) ? f.solved : [...f.solved, f.action],
  }
}

export function accuseIntramuros(
  f: IntramurosState,
  suspect: string,
  findings: string[],
): IntramurosState {
  if (
    f.stage !== 'accuse' ||
    !intramurosCanAccuse(f) ||
    suspect !== 'rafael' ||
    findings.length !== 3 ||
    !['printer', 'vaultSync', 'registry'].every((id) => findings.includes(id))
  )
    return f
  return { ...f, stage: 'ending', closed: true }
}

export type IntramurosAccusationFeedback = {
  liaTaglish: string
  liaEnglish: string
  reopenAction: IntramurosActionId
  reopenLabel: string
}

export function diagnoseIntramurosAccusation(
  suspect: string,
  findings: string[],
): IntramurosAccusationFeedback {
  if (suspect === 'tomas') {
    return {
      liaTaglish:
        'Umalis ang scooter ni Tomas sa courtyard nang 1:29 AM—bago pa pumasok ang pumatay sa vault nang 1:38 AM.',
      liaEnglish:
        'Tomas rode out of the courtyard at 1:29 AM—before the 1:38 AM vault entry. Reopen the courtyard camera record.',
      reopenAction: 'courtyardCam',
      reopenLabel: 'Reopen 1:29 AM courtyard exit clip',
    }
  }
  if (suspect === 'nora') {
    return {
      liaTaglish:
        'Nag-alala lang si Nora sa nakabukas na dry-seal press, pero kaninong inisyal ang nasa strip P-908 at dual registry?',
      liaEnglish:
        'Nora feared blame for the unlocked press, but whose initials appear on proof strip P-908 and the dual registry?',
      reopenAction: 'registry',
      reopenLabel: 'Reopen dual registry reconciliation',
    }
  }
  if (suspect === 'elena' || suspect === 'noel') {
    return {
      liaTaglish:
        'Sino ang may hawak ng override keycard V-02 at pumirma ng R.N. sa ₱145,000 na phantom franchise fees?',
      liaEnglish:
        'Who held override keycard V-02 and signed R.N. on ₱145,000 in phantom franchise clearances? Reopen the registry.',
      reopenAction: 'registry',
      reopenLabel: 'Reopen dual registry reconciliation',
    }
  }
  if (!findings.includes('printer')) {
    return {
      liaTaglish:
        'Ihiwalay muna natin ang 1:29 AM na pag-alis ni Tomas bago ilagay ang pumatay sa vault nang 1:38 AM.',
      liaEnglish:
        'Rule out Tomas Reyes’s 1:29 AM courtyard departure before placing the culprit at 1:38 AM.',
      reopenAction: 'courtyardCam',
      reopenLabel: 'Reopen courtyard CCTV & Tomas interview',
    }
  }
  if (!findings.includes('vaultSync')) {
    return {
      liaTaglish:
        'Kailangan nating isama ang +5 minutong clock alignment sa basement vault na naglalagay kay Navarro nang 1:38–1:46 AM.',
      liaEnglish:
        'Cite the +5 minute vault clock alignment placing Navarro inside at 1:38–1:46 AM with keycard V-02.',
      reopenAction: 'vaultSync',
      reopenLabel: 'Reopen vault camera clock alignment',
    }
  }
  if (!findings.includes('registry')) {
    return {
      liaTaglish:
        'Bakit kinuha ni Navarro ang Ombudsman folder? Balikan natin ang ₱145,000 dual registry at selyo #09.',
      liaEnglish:
        'Cite the ₱145,000 dual registry skim signed R.N. under dry-seal die #09 to establish motive.',
      reopenAction: 'registry',
      reopenLabel: 'Reopen dual registry reconciliation',
    }
  }
  return {
    liaTaglish:
      'May maling pahayag na napili. Piliin lang ang eksaktong tatlong patunay mula sa ebidensya.',
    liaEnglish:
      'One selected statement contradicts the file. Choose only the exact three evidence-backed findings.',
    reopenAction: 'vaultSync',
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

export function decodeIntramuros(raw: string | null): IntramurosState | null {
  try {
    const f = JSON.parse(raw ?? 'null') as IntramurosState
    if (
      !f ||
      typeof f.name !== 'string' ||
      !intramurosStages.includes(f.stage) ||
      !intramurosScenes.includes(f.scene) ||
      typeof f.closed !== 'boolean' ||
      typeof f.labReviewed !== 'boolean'
    )
      return null
    if (f.portrait !== undefined && !portraitIds.includes(f.portrait)) return null
    if (!Array.isArray(f.paid) || !Array.isArray(f.solved)) return null
    if (new Set(f.paid).size !== f.paid.length || new Set(f.solved).size !== f.solved.length)
      return null
    if (f.paid.some((id) => !intramurosActionIds.includes(id))) return null
    if (f.solved.some((id) => !intramurosActionIds.includes(id) || !f.paid.includes(id)))
      return null
    if (
      !f.sceneScores ||
      !validScoreMap(f.sceneScores, intramurosScenes) ||
      !validScoreMap(f.sceneBest, intramurosScenes) ||
      !validScoreMap(f.bonusScores, bonusIds) ||
      !validScoreMap(f.bonusBest, bonusIds)
    )
      return null
    if (
      !Array.isArray(f.noraHeard) ||
      !Array.isArray(f.rosaHeard) ||
      !Array.isArray(f.tomasHeard) ||
      !Array.isArray(f.chambersHeard) ||
      !Array.isArray(f.pinned)
    )
      return null
    if (f.stage === 'action' && (!f.action || !f.paid.includes(f.action))) return null
    if (f.bonusStage !== undefined && !bonusIds.includes(f.bonusStage)) return null
    if (f.stage === 'bonus' && (!f.bonusStage || !intramurosBonusAvailable(f, f.bonusStage)))
      return null
    if ((f.closed || ['accuse', 'ending'].includes(f.stage)) && !intramurosCanAccuse(f))
      return null
    if (intramurosStars(f) < 0) return null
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

type Case3Store = {
  file: IntramurosState | null
  write: (file: IntramurosState | null, save?: boolean) => void
}

function restoreIntramuros(): IntramurosState | null {
  try {
    return decodeIntramuros(window.localStorage.getItem(intramurosSaveKey))
  } catch {
    return null
  }
}

export const useCase3 = create<Case3Store>((set) => ({
  file: restoreIntramuros(),
  write(file, save = true) {
    if (!save) {
      set({ file })
      return
    }
    try {
      if (file) window.localStorage.setItem(intramurosSaveKey, JSON.stringify(file))
      else window.localStorage.removeItem(intramurosSaveKey)
    } catch {
      /* Session-only fallback. */
    }
    set({ file })
  },
}))
