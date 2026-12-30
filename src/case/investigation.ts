import { create } from 'zustand'
import { mastery, newRound, total, type Round } from './search'
import { items, first, departures, plate } from './terminal'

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

const stages = ['brief', 'search', 'results', 'log', 'interview', 'report'] as const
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
}

export const start = (name: string): FileState => ({
  name: name.trim().slice(0, 24) || 'Cruz',
  stage: 'brief',
  round: newRound(),
  score: 0,
  best: 0,
  unlocked: false,
  heard: [],
  matched: false,
})
export const stars = (f: FileState) => mastery(f.score) - Number(f.unlocked)
export function updateRound(f: FileState, round: Round): FileState {
  if (f.stage !== 'search' || !f.round.queue.length) return f
  if (round.queue.length) return { ...f, round }
  const result = total(round)
  return { ...f, stage: 'results', round, score: f.score + result, best: Math.max(result, f.best) }
}
export function openLead(f: FileState): FileState {
  if (f.stage !== 'results' || (!f.unlocked && stars(f) < 1)) return f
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
export const replay = (f: FileState): FileState => ({
  ...f,
  stage: 'search',
  round: newRound(true),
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
  persistent: boolean
  write: (file: FileState | null, save?: boolean) => void
}
function restore() {
  try {
    return { file: decode(window.localStorage.getItem(saveKey)), persistent: true }
  } catch {
    return { file: null, persistent: false }
  }
}
export const useCase = create<Store>((set) => ({
  ...restore(),
  write(file, save = true) {
    if (!save) {
      set({ file })
      return
    }
    try {
      if (file) window.localStorage.setItem(saveKey, JSON.stringify(file))
      else window.localStorage.removeItem(saveKey)
      set({ file, persistent: true })
    } catch {
      set({ file, persistent: false })
    }
  },
}))
