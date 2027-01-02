import { create } from 'zustand'
import { mastery, newRound, total, type Round } from './search'
import { sceneItems, sceneFirst, scenes, type Scene, departures, plate } from './terminal'
import { portraitIds, type PortraitId } from './cast'
import { bonusIds, bonusMeta, type BonusId } from './bonus'
import {
  createEnvelope,
  envelopeKey,
  idbWrite,
  parseEnvelope,
  type SaveEnvelope,
  type SeasonExtras,
} from './storage'

export const questions = [
  {
    ask: 'Ask about Nestor',
    answer: '“Nagpaalam si Nestor. Kakain daw muna siya sa tapat. Iniwan niya sa akin ang susi.”',
    translation: 'Nestor told me he was going across the street to eat. He left the key with me.',
  },
  {
    ask: 'Ask who kept the log',
    answer:
      '“Ako po. Paglabas ng jeep, sinusulat ko ang plaka at oras. Hindi na ang pangalan ng driver.”',
    translation:
      'I did. When a jeep leaves, I write down its plate and the time. I don’t write the driver’s name.',
  },
  {
    ask: 'Ask about the jeep',
    answer:
      '“Pagkatapos ng alas-diyes, nakaparada lang ’yon. Hindi na bumiyahe ang jeep ni Nestor.”',
    translation: 'It stayed parked after ten. Nestor’s jeep didn’t make another trip.',
  },
] as const

export const tessRoutes = ['who', 'slip', 'when'] as const
export type TessRoute = (typeof tessRoutes)[number]
export const tessTones = ['respectful', 'pressed'] as const
export type TessTone = (typeof tessTones)[number]

const stages = [
  'brief',
  'search',
  'results',
  'log',
  'interview',
  'report',
  'hub',
  'action',
  'bonus',
  'accuse',
  'ending',
] as const
export type Stage = (typeof stages)[number]
export type FileState = {
  name: string
  stage: Stage
  round: Round
  score: number
  best: number
  unlocked: boolean
  heard: number[]
  matched: boolean
  portrait?: PortraitId
  scene?: Scene
  sceneScores?: Partial<Record<Scene, number>>
  sceneBest?: Partial<Record<Scene, number>>
  bonusScores?: Partial<Record<BonusId, number>>
  bonusBest?: Partial<Record<BonusId, number>>
  bonusStage?: BonusId
  paid?: ActionId[]
  solved?: ActionId[]
  action?: ActionId
  closed?: boolean
  tessRoute?: TessRoute
  tessTone?: TessTone
  tessHeard?: number[]
  migsHeard?: number[]
  garageHeard?: string[]
  pinned?: string[]
  labReviewed?: boolean
  epilogueStep?: number
}

export const start = (name: string, portrait?: PortraitId): FileState => ({
  name: name.trim().slice(0, 24) || 'Cruz',
  stage: 'brief',
  round: newRound(),
  score: 0,
  best: 0,
  unlocked: false,
  heard: [],
  matched: false,
  ...(portrait ? { portrait } : {}),
})
export const actionIds = ['receipt', 'tess', 'street', 'charges', 'sync'] as const
export type ActionId = (typeof actionIds)[number]
export const actionScene: Record<ActionId, Scene> = {
  receipt: 'cab',
  tess: 'counter',
  street: 'shelf',
  charges: 'office',
  sync: 'office',
}
export const scoreFor = (f: FileState, scene: Scene = f.scene ?? 'terminal') =>
  scene === 'terminal' ? f.score : (f.sceneScores?.[scene] ?? 0)
export const bonusScoreFor = (f: FileState, id: BonusId) => f.bonusScores?.[id] ?? 0
export const earnedStars = (f: FileState) =>
  scenes.reduce((sum, scene) => sum + mastery(scoreFor(f, scene)), 0) +
  bonusIds.reduce((sum, id) => sum + mastery(bonusScoreFor(f, id)), 0)
export const stars = (f: FileState) =>
  earnedStars(f) - Number(f.unlocked) - (f.paid?.length ?? 0)
export const bonusAvailable = (f: FileState, id: BonusId) =>
  bonusMeta[id].requires.every((scene) => scoreFor(f, scene) > 0)
export function openBonus(f: FileState, id: BonusId): FileState {
  if (f.stage !== 'hub' || !bonusAvailable(f, id)) return f
  return { ...f, stage: 'bonus', bonusStage: id }
}
export function recordBonusScore(f: FileState, id: BonusId, points: number): FileState {
  if (f.stage !== 'bonus' || f.bonusStage !== id || !Number.isFinite(points) || points <= 0)
    return f
  return {
    ...f,
    bonusScores: { ...f.bonusScores, [id]: bonusScoreFor(f, id) + points },
    bonusBest: { ...f.bonusBest, [id]: Math.max(points, f.bonusBest?.[id] ?? 0) },
  }
}
export const rudyDone = (f: FileState) => f.matched && f.heard.includes(2)
export const isSolved = (f: FileState, action: ActionId) => !!f.solved?.includes(action)
export function available(f: FileState, scene: Scene): boolean {
  switch (scene) {
    case 'terminal':
      return true
    case 'cab':
      return f.score > 0
    case 'counter':
      return rudyDone(f) && isSolved(f, 'receipt')
    case 'shelf':
      return scoreFor(f, 'counter') > 0
    case 'garage':
      return isSolved(f, 'tess') && isSolved(f, 'street')
    case 'office':
      return scoreFor(f, 'garage') > 0
  }
}
export const canAccuse = (f: FileState) => rudyDone(f) && actionIds.every((id) => isSolved(f, id))
export function visit(f: FileState, scene: Scene): FileState {
  if (!available(f, scene) || !['hub', 'results', 'report'].includes(f.stage)) return f
  return {
    ...f,
    scene,
    stage: 'search',
    round: newRound(scoreFor(f, scene) > 0, Math.random, scene),
  }
}
export function openAction(f: FileState, action: ActionId): FileState {
  if (f.stage !== 'hub' || !scoreFor(f, actionScene[action])) return f
  const paid = f.paid ?? []
  if (!paid.includes(action) && stars(f) < 1) return f
  return { ...f, stage: 'action', action, paid: paid.includes(action) ? paid : [...paid, action] }
}
export function solveAction(f: FileState, answer: string): FileState {
  if (f.stage !== 'action' || !f.action || answer !== correctAnswers[f.action]) return f
  return { ...f, stage: 'hub', solved: [...new Set([...(f.solved ?? []), f.action])] }
}
const correctAnswers: Record<ActionId, string> = {
  receipt: 'serial',
  tess: 'broth',
  street: 'migs',
  charges: 'duplicate',
  sync: 'minus4',
}
export function accuse(f: FileState, suspect: string, findings: string[]): FileState {
  if (
    f.stage !== 'accuse' ||
    !canAccuse(f) ||
    suspect !== 'cora' ||
    findings.length !== 3 ||
    !['fare', 'identity', 'motive'].every((id) => findings.includes(id))
  )
    return f
  return { ...f, stage: 'ending', closed: true }
}
export function updateRound(f: FileState, round: Round): FileState {
  if (f.stage !== 'search' || !f.round.queue.length) return f
  if (round.queue.length) return { ...f, round }
  const result = total(round)
  const scene = f.scene ?? 'terminal'
  if (scene !== 'terminal')
    return {
      ...f,
      stage: 'results',
      round,
      sceneScores: { ...f.sceneScores, [scene]: scoreFor(f, scene) + result },
      sceneBest: { ...f.sceneBest, [scene]: Math.max(result, f.sceneBest?.[scene] ?? 0) },
    }
  return { ...f, stage: 'results', round, score: f.score + result, best: Math.max(result, f.best) }
}
export function openLead(f: FileState): FileState {
  if (!['results', 'hub'].includes(f.stage) || f.score <= 0 || (!f.unlocked && stars(f) < 1))
    return f
  return { ...f, unlocked: true, stage: f.matched ? 'interview' : 'log' }
}
export function compare(f: FileState, row: number): FileState {
  if (f.stage !== 'log' || departures[row]?.plate !== plate) return f
  return { ...f, matched: true, stage: 'interview' }
}
export function ask(f: FileState, index: number): FileState {
  if (f.stage !== 'interview' || !questions[index] || f.heard.at(-1) === index) return f
  // The last entry is the open reply. Older saves already record first visits in order.
  return { ...f, heard: [...f.heard.filter((id) => id !== index), index] }
}
export function setTessInterview(
  f: FileState,
  update: { route?: TessRoute; tone?: TessTone; heard?: number },
): FileState {
  const nextHeard =
    update.heard !== undefined && !(f.tessHeard ?? []).includes(update.heard)
      ? [...(f.tessHeard ?? []), update.heard]
      : f.tessHeard
  return {
    ...f,
    ...(update.route && !f.tessRoute ? { tessRoute: update.route } : {}),
    ...(update.tone ? { tessTone: update.tone } : {}),
    ...(nextHeard ? { tessHeard: nextHeard } : {}),
  }
}
export function askMigs(f: FileState, index: number): FileState {
  if (index < 0 || index > 3) return f
  const old = f.migsHeard ?? []
  if (old.at(-1) === index) return f
  return { ...f, migsHeard: [...old.filter((id) => id !== index), index] }
}
export function askGarage(f: FileState, id: string): FileState {
  const allowed = ['ben-job', 'ben-copy', 'luz-dispute', 'luz-access']
  if (!allowed.includes(id)) return f
  const old = f.garageHeard ?? []
  if (old.at(-1) === id) return f
  return { ...f, garageHeard: [...old.filter((x) => x !== id), id] }
}
export function togglePin(f: FileState, id: string): FileState {
  const old = f.pinned ?? []
  const next = old.includes(id) ? old.filter((x) => x !== id) : [...old, id]
  return { ...f, pinned: next }
}
export function markLabReviewed(f: FileState): FileState {
  if (!isSolved(f, 'sync') || f.labReviewed) return f
  return { ...f, labReviewed: true }
}
export function setEpilogueStep(f: FileState, step: number): FileState {
  if (f.stage !== 'ending' || step < 0 || step > 2) return f
  return { ...f, epilogueStep: step }
}
export function reopenForReview(f: FileState, action: ActionId | 'log'): FileState {
  if (action === 'log') {
    if (!f.unlocked) return f
    return { ...f, stage: f.matched ? 'interview' : 'log' }
  }
  if (!f.paid?.includes(action)) return f
  return { ...f, stage: 'action', action }
}
export function abandonSearch(f: FileState): FileState {
  if (f.stage !== 'search' || f.score <= 0) return f
  return {
    ...f,
    stage: 'hub',
    round: { ...f.round, queue: [], found: [...f.round.found, ...f.round.queue] },
  }
}
export const replay = (f: FileState): FileState => ({
  ...f,
  stage: 'search',
  round: newRound(true, Math.random, f.scene ?? 'terminal'),
})
export const saveKey = 'manila-files:pilot:v1'

export function decode(raw: string | null): FileState | null {
  try {
    const f = JSON.parse(raw ?? 'null') as FileState
    if (
      !f ||
      !stages.includes(f.stage) ||
      typeof f.name !== 'string' ||
      typeof f.unlocked !== 'boolean' ||
      typeof f.matched !== 'boolean'
    )
      return null
    const r = f.round
    if (
      !Array.isArray(r.queue) ||
      !Array.isArray(r.found) ||
      !Array.isArray(r.recentMisses) ||
      !Array.isArray(f.heard)
    )
      return null
    if (f.portrait !== undefined && !portraitIds.includes(f.portrait)) return null
    if (f.tessRoute !== undefined && !tessRoutes.includes(f.tessRoute)) return null
    if (f.tessTone !== undefined && !tessTones.includes(f.tessTone)) return null
    if (
      f.tessHeard !== undefined &&
      (!Array.isArray(f.tessHeard) ||
        new Set(f.tessHeard).size !== f.tessHeard.length ||
        f.tessHeard.some((i) => !Number.isInteger(i) || i < 0 || i > 5))
    )
      return null
    if (
      f.migsHeard !== undefined &&
      (!Array.isArray(f.migsHeard) ||
        new Set(f.migsHeard).size !== f.migsHeard.length ||
        f.migsHeard.some((i) => !Number.isInteger(i) || i < 0 || i > 3))
    )
      return null
    if (
      f.garageHeard !== undefined &&
      (!Array.isArray(f.garageHeard) ||
        new Set(f.garageHeard).size !== f.garageHeard.length ||
        f.garageHeard.some(
          (id) => !['ben-job', 'ben-copy', 'luz-dispute', 'luz-access'].includes(id),
        ))
    )
      return null
    if (
      f.pinned !== undefined &&
      (!Array.isArray(f.pinned) ||
        new Set(f.pinned).size !== f.pinned.length ||
        f.pinned.some((id) => typeof id !== 'string' || id.length > 40))
    )
      return null
    if (f.labReviewed !== undefined && typeof f.labReviewed !== 'boolean') return null
    if (
      f.epilogueStep !== undefined &&
      (!Number.isInteger(f.epilogueStep) || f.epilogueStep < 0 || f.epilogueStep > 2)
    )
      return null
    const scene = f.scene ?? 'terminal'
    if (!scenes.includes(scene)) return null
    const first = sceneFirst(scene),
      items = sceneItems(scene)
    for (const map of [f.sceneScores, f.sceneBest]) {
      if (
        map &&
        Object.entries(map).some(
          ([key, value]) => !scenes.includes(key as Scene) || !Number.isFinite(value) || value < 0,
        )
      )
        return null
    }
    for (const map of [f.bonusScores, f.bonusBest]) {
      if (
        map &&
        Object.entries(map).some(
          ([key, value]) =>
            !bonusIds.includes(key as BonusId) || !Number.isFinite(value) || value < 0,
        )
      )
        return null
    }
    if (f.bonusStage !== undefined && !bonusIds.includes(f.bonusStage)) return null
    if (f.stage === 'bonus' && (!f.bonusStage || !bonusAvailable(f, f.bonusStage))) return null
    for (const list of [f.paid, f.solved]) {
      if (
        list !== undefined &&
        (!Array.isArray(list) ||
          new Set(list).size !== list.length ||
          list.some((id) => !actionIds.includes(id)))
      )
        return null
    }
    if (f.solved?.some((id) => !f.paid?.includes(id))) return null
    if (f.stage === 'action' && (!f.action || !f.paid?.includes(f.action))) return null
    if (f.closed !== undefined && typeof f.closed !== 'boolean') return null
    if ((f.closed || ['accuse', 'ending'].includes(f.stage)) && !canAccuse(f)) return null
    const all = [...r.queue, ...r.found]
    if (
      all.length !== first.length ||
      new Set(all).size !== first.length ||
      all.some((id) => !items.includes(id))
    )
      return null
    if (f.heard.some((i) => !Number.isInteger(i) || !questions[i])) return null
    if (
      [
        r.points,
        r.elapsed,
        r.hints,
        r.hintsSpent,
        r.streak,
        r.misses,
        r.frozenUntil,
        ...r.recentMisses,
        f.score,
        f.best,
      ].some((v) => !Number.isFinite(v) || v < 0)
    )
      return null
    if (
      r.hints > 3 ||
      r.streak > 6 ||
      stars(f) < 0 ||
      Boolean(r.queue.length) !== ['brief', 'search'].includes(f.stage)
    )
      return null
    if (['log', 'interview', 'report'].includes(f.stage) && !f.unlocked) return null
    return f
  } catch {
    return null
  }
}

type Store = {
  file: FileState | null
  envelope: SaveEnvelope | null
  persistent: boolean
  write: (file: FileState | null, save?: boolean) => void
  replaceEnvelope: (envelope: SaveEnvelope | null) => void
  syncSeasonExtras: (extras: SeasonExtras) => void
}
function restore() {
  try {
    const file = decode(window.localStorage.getItem(saveKey))
    const meta = parseEnvelope(window.localStorage.getItem(envelopeKey))
    const envelope = file
      ? meta && JSON.stringify(meta.file) === JSON.stringify(file)
        ? meta
        : createEnvelope(file, meta?.revision ?? 0, {
            case2: meta?.case2,
            case3: meta?.case3,
            case4: meta?.case4,
            challenges: meta?.challenges,
          })
      : null
    return { file, envelope, persistent: true }
  } catch {
    return { file: null, envelope: null, persistent: false }
  }
}
export const useCase = create<Store>((set, get) => ({
  ...restore(),
  write(file, save = true) {
    if (!save) {
      set({ file })
      return
    }
    const prevEnv = get().envelope
    const prevRev = prevEnv?.revision ?? 0
    const nextEnv = file
      ? createEnvelope(file, prevRev, {
          case2: prevEnv?.case2,
          case3: prevEnv?.case3,
          case4: prevEnv?.case4,
          challenges: prevEnv?.challenges,
        })
      : null
    try {
      if (file && nextEnv) {
        window.localStorage.setItem(saveKey, JSON.stringify(file))
        window.localStorage.setItem(envelopeKey, JSON.stringify(nextEnv))
      } else {
        window.localStorage.removeItem(saveKey)
        window.localStorage.removeItem(envelopeKey)
      }
      void idbWrite(nextEnv)
      set({ file, envelope: nextEnv, persistent: true })
    } catch {
      void idbWrite(nextEnv)
      set({ file, envelope: nextEnv, persistent: false })
    }
  },
  replaceEnvelope(envelope) {
    const file = envelope ? envelope.file : null
    try {
      if (file && envelope) {
        window.localStorage.setItem(saveKey, JSON.stringify(file))
        window.localStorage.setItem(envelopeKey, JSON.stringify(envelope))
      } else {
        window.localStorage.removeItem(saveKey)
        window.localStorage.removeItem(envelopeKey)
      }
      void idbWrite(envelope)
      set({ file, envelope, persistent: true })
    } catch {
      void idbWrite(envelope)
      set({ file, envelope, persistent: false })
    }
  },
  syncSeasonExtras(extras) {
    const current = get()
    if (!current.file || !current.envelope) return
    const nextEnv = createEnvelope(current.file, current.envelope.revision - 1, extras)
    const same =
      JSON.stringify(current.envelope.case2 ?? null) === JSON.stringify(nextEnv.case2 ?? null) &&
      JSON.stringify(current.envelope.case3 ?? null) === JSON.stringify(nextEnv.case3 ?? null) &&
      JSON.stringify(current.envelope.case4 ?? null) === JSON.stringify(nextEnv.case4 ?? null) &&
      JSON.stringify(current.envelope.challenges ?? {}) === JSON.stringify(nextEnv.challenges ?? {})
    if (same) return
    const bumped = { ...nextEnv, revision: current.envelope.revision + 1 }
    try {
      window.localStorage.setItem(envelopeKey, JSON.stringify(bumped))
      void idbWrite(bumped)
      set({ envelope: bumped, persistent: true })
    } catch {
      void idbWrite(bumped)
      set({ envelope: bumped, persistent: false })
    }
  },
}))
