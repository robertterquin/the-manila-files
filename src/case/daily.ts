import type { AtmosphereScene } from '../SceneAtmosphere'
import { binondoPhotos, binondoSceneNames, binondoScenes, type BinondoScene } from './binondo'
import {
  binondoCenter,
  binondoHitTest,
  binondoSceneItems,
  binondoTargets,
  type BinondoTarget,
} from './binondoScenes'
import {
  intramurosPhotos,
  intramurosSceneNames,
  intramurosScenes,
  type IntramurosScene,
} from './intramuros'
import {
  intramurosCenter,
  intramurosHitTest,
  intramurosSceneItems,
  intramurosTargets,
  type IntramurosTarget,
} from './intramurosScenes'
import { tondoPhotos, tondoSceneNames, tondoScenes, type TondoScene } from './tondo'
import {
  tondoCenter,
  tondoHitTest,
  tondoSceneItems,
  tondoTargets,
  type TondoTarget,
} from './tondoScenes'
import type { CaseId } from './season'
import {
  center,
  hitTest,
  photos,
  sceneItems,
  sceneNames,
  scenes,
  targets,
  type Scene,
  type Target,
} from './terminal'

export type DailyMedal = 'gold' | 'silver' | 'bronze'

export type DispatchSceneSpec = {
  caseId: CaseId
  scene: AtmosphereScene
  district: string
  name: string
  photo: string
  items: readonly string[]
  labelOf: (id: string, local: boolean) => string
  centerOf: (id: string) => { x: number; y: number }
  hitTest: (
    active: readonly string[],
    rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
    x: number,
    y: number,
  ) => string | null
}

export type DailyDispatchSpec = {
  dateKey: string
  dispatchNumber: number
  scene: DispatchSceneSpec
  queue: readonly string[]
}

export type DailyRecord = {
  dateKey: string
  scene: string
  score: number
  elapsed: number
  misses: number
  hintsSpent: number
  medal: DailyMedal
}

export type DailyHistory = {
  streak: number
  bestStreak: number
  lastCompletedDate: string | null
  records: Record<string, DailyRecord>
}

export const dailyStorageKey = 'manila-files:daily:v1'

export const allDispatchScenes: readonly DispatchSceneSpec[] = [
  ...scenes.map((scene: Scene) => ({
    caseId: 'quiapo' as const,
    scene,
    district: 'Quiapo',
    name: sceneNames[scene],
    photo: photos[scene],
    items: sceneItems(scene),
    labelOf: (id: string, local: boolean) => targets[id as Target][local ? 1 : 0],
    centerOf: (id: string) => center(id as Target),
    hitTest: (
      active: readonly string[],
      rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
      x: number,
      y: number,
    ) => hitTest(active as readonly Target[], rect, x, y),
  })),
  ...binondoScenes.map((scene: BinondoScene) => ({
    caseId: 'binondo' as const,
    scene,
    district: 'Binondo',
    name: binondoSceneNames[scene],
    photo: binondoPhotos[scene],
    items: binondoSceneItems(scene),
    labelOf: (id: string, local: boolean) => binondoTargets[id as BinondoTarget][local ? 1 : 0],
    centerOf: (id: string) => binondoCenter(id as BinondoTarget),
    hitTest: (
      active: readonly string[],
      rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
      x: number,
      y: number,
    ) => binondoHitTest(active as readonly BinondoTarget[], rect, x, y),
  })),
  ...intramurosScenes.map((scene: IntramurosScene) => ({
    caseId: 'intramuros' as const,
    scene,
    district: 'Intramuros',
    name: intramurosSceneNames[scene],
    photo: intramurosPhotos[scene],
    items: intramurosSceneItems(scene),
    labelOf: (id: string, local: boolean) =>
      intramurosTargets[id as IntramurosTarget][local ? 1 : 0],
    centerOf: (id: string) => intramurosCenter(id as IntramurosTarget),
    hitTest: (
      active: readonly string[],
      rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
      x: number,
      y: number,
    ) => intramurosHitTest(active as readonly IntramurosTarget[], rect, x, y),
  })),
  ...tondoScenes.map((scene: TondoScene) => ({
    caseId: 'tondo' as const,
    scene,
    district: 'Tondo',
    name: tondoSceneNames[scene],
    photo: tondoPhotos[scene],
    items: tondoSceneItems(scene),
    labelOf: (id: string, local: boolean) => tondoTargets[id as TondoTarget][local ? 1 : 0],
    centerOf: (id: string) => tondoCenter(id as TondoTarget),
    hitTest: (
      active: readonly string[],
      rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
      x: number,
      y: number,
    ) => tondoHitTest(active as readonly TondoTarget[], rect, x, y),
  })),
]

export function todayKey(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function prevDayKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  dt.setUTCDate(dt.getUTCDate() - 1)
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`
}

export function dispatchNumberFor(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number)
  const target = Date.UTC(y, m - 1, d)
  const epoch = Date.UTC(2025, 0, 1)
  return Math.max(1, Math.floor((target - epoch) / 86_400_000) + 1)
}

export function dateSeed(dateKey: string): number {
  const input = `manila-dispatch:${dateKey}`
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function dailyDispatch(dateKey = todayKey()): DailyDispatchSpec {
  const rng = mulberry32(dateSeed(dateKey))
  const sceneIndex = Math.floor(rng() * allDispatchScenes.length)
  const scene = allDispatchScenes[sceneIndex]
  const pool = [...scene.items]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return {
    dateKey,
    dispatchNumber: dispatchNumberFor(dateKey),
    scene,
    queue: pool.slice(0, 9),
  }
}

export function dailyMedal(score: number, misses: number, hintsSpent: number): DailyMedal {
  if (score >= 24000 && misses === 0 && hintsSpent === 0) return 'gold'
  if (score >= 18000) return 'silver'
  return 'bronze'
}

export function emptyDailyHistory(): DailyHistory {
  return { streak: 0, bestStreak: 0, lastCompletedDate: null, records: {} }
}

const medalRank: Record<DailyMedal, number> = { bronze: 0, silver: 1, gold: 2 }

function validDailyRecord(raw: unknown): raw is DailyRecord {
  if (!raw || typeof raw !== 'object') return false
  const r = raw as Record<string, unknown>
  return (
    typeof r.dateKey === 'string' &&
    typeof r.scene === 'string' &&
    typeof r.score === 'number' &&
    Number.isFinite(r.score) &&
    r.score >= 0 &&
    typeof r.elapsed === 'number' &&
    Number.isFinite(r.elapsed) &&
    r.elapsed >= 0 &&
    typeof r.misses === 'number' &&
    Number.isFinite(r.misses) &&
    r.misses >= 0 &&
    typeof r.hintsSpent === 'number' &&
    Number.isFinite(r.hintsSpent) &&
    r.hintsSpent >= 0 &&
    (r.medal === 'gold' || r.medal === 'silver' || r.medal === 'bronze')
  )
}

export function loadDailyHistory(): DailyHistory {
  try {
    const raw = JSON.parse(window.localStorage.getItem(dailyStorageKey) || 'null')
    if (!raw || typeof raw !== 'object') return emptyDailyHistory()
    const streak =
      typeof raw.streak === 'number' && Number.isFinite(raw.streak) && raw.streak >= 0
        ? Math.floor(raw.streak)
        : 0
    const bestStreak =
      typeof raw.bestStreak === 'number' && Number.isFinite(raw.bestStreak) && raw.bestStreak >= 0
        ? Math.floor(raw.bestStreak)
        : 0
    const lastCompletedDate =
      typeof raw.lastCompletedDate === 'string' ? raw.lastCompletedDate : null
    const records: Record<string, DailyRecord> = {}
    if (raw.records && typeof raw.records === 'object') {
      for (const [k, v] of Object.entries(raw.records as Record<string, unknown>)) {
        if (validDailyRecord(v)) records[k] = v
      }
    }
    return { streak, bestStreak, lastCompletedDate, records }
  } catch {
    return emptyDailyHistory()
  }
}

export function saveDailyHistory(history: DailyHistory) {
  try {
    window.localStorage.setItem(dailyStorageKey, JSON.stringify(history))
  } catch {
    /* Ignore storage restrictions. */
  }
}

export function recordDailyResult(
  dispatch: DailyDispatchSpec,
  score: number,
  elapsed: number,
  misses: number,
  hintsSpent: number,
  current: DailyHistory = loadDailyHistory(),
): { history: DailyHistory; record: DailyRecord; improved: boolean } {
  const medal = dailyMedal(score, misses, hintsSpent)
  const existing = current.records[dispatch.dateKey]
  const improved =
    !existing ||
    medalRank[medal] > medalRank[existing.medal] ||
    (medalRank[medal] === medalRank[existing.medal] && score > existing.score)
  const record: DailyRecord = improved
    ? {
        dateKey: dispatch.dateKey,
        scene: dispatch.scene.scene,
        score,
        elapsed,
        misses,
        hintsSpent,
        medal,
      }
    : existing

  let streak = current.streak
  let lastCompletedDate = current.lastCompletedDate
  if (!existing) {
    if (current.lastCompletedDate === prevDayKey(dispatch.dateKey)) {
      streak = current.streak + 1
    } else if (current.lastCompletedDate !== dispatch.dateKey) {
      streak = 1
    }
    lastCompletedDate = dispatch.dateKey
  }
  const bestStreak = Math.max(current.bestStreak, streak)
  const history: DailyHistory = {
    streak,
    bestStreak,
    lastCompletedDate,
    records: { ...current.records, [dispatch.dateKey]: record },
  }
  saveDailyHistory(history)
  return { history, record, improved }
}

export function formatDispatchCard(
  dispatch: DailyDispatchSpec,
  record: DailyRecord,
  streak: number,
): string {
  const secs = Math.floor(record.elapsed / 1000)
  const clockStr = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`
  const medalTag = record.medal.toUpperCase()
  return [
    `THE MANILA FILES · Daily Dispatch #${dispatch.dispatchNumber} (${dispatch.dateKey})`,
    `Location: ${dispatch.scene.name} · ${dispatch.scene.district}`,
    `Result: ${medalTag} · ${record.score.toLocaleString('en-US')} pts · ${clockStr} · ${record.misses} misses · ${record.hintsSpent} hints`,
    `Streak: ${streak} ${streak === 1 ? 'day' : 'days'}`,
  ].join('\n')
}
