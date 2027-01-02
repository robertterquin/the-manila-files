import { bonusIds, type BonusId } from './bonus'
import { decodeBinondo, type BinondoState } from './binondo'
import type { ChallengeMap } from './career'
import { decodeIntramuros, type IntramurosState } from './intramuros'
import { decode, earnedStars, type ActionId, type FileState } from './investigation'
import {
  mergeBinondoSaves,
  mergeChallenges,
  mergeIntramurosSaves,
  mergeTondoSaves,
  sanitizeChallenges,
} from './multiMerge'
import { decodeTondo, type TondoState } from './tondo'
import { scenes, type Scene } from './terminal'

export const contentVersion = 'case01-v1'
export const envelopeKey = 'manila-files:pilot:meta:v1'
const dbName = 'manila-files-db'
const storeName = 'saves'
const recordKey = 'pilot:v1'

export type SeasonExtras = {
  case2?: BinondoState | null
  case3?: IntramurosState | null
  case4?: TondoState | null
  challenges?: ChallengeMap
}

export type SaveEnvelope = {
  version: 1
  contentVersion: string
  revision: number
  updatedAt: string
  file: FileState
  case2?: BinondoState
  case3?: IntramurosState
  case4?: TondoState
  challenges?: ChallengeMap
}

export function createEnvelope(
  file: FileState,
  prevRevision = 0,
  extras?: SeasonExtras,
): SaveEnvelope {
  const cleanChallenges = extras?.challenges ? sanitizeChallenges(extras.challenges) : undefined
  return {
    version: 1,
    contentVersion,
    revision: Math.max(1, prevRevision + 1),
    updatedAt: new Date().toISOString(),
    file,
    ...(extras?.case2 ? { case2: extras.case2 } : {}),
    ...(extras?.case3 ? { case3: extras.case3 } : {}),
    ...(extras?.case4 ? { case4: extras.case4 } : {}),
    ...(cleanChallenges && Object.keys(cleanChallenges).length
      ? { challenges: cleanChallenges }
      : {}),
  }
}

export function parseEnvelope(raw: string | null): SaveEnvelope | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<SaveEnvelope> & Partial<FileState>
    if (!parsed || typeof parsed !== 'object') return null
    // Support both full SaveEnvelope JSON and legacy bare FileState JSON backups.
    if (parsed.version === 1 && parsed.file) {
      const validFile = decode(JSON.stringify(parsed.file))
      if (!validFile) return null
      const rev =
        typeof parsed.revision === 'number' && Number.isInteger(parsed.revision) && parsed.revision > 0
          ? parsed.revision
          : 1
      const updatedAt =
        typeof parsed.updatedAt === 'string' && !Number.isNaN(Date.parse(parsed.updatedAt))
          ? parsed.updatedAt
          : new Date().toISOString()
      const cv = typeof parsed.contentVersion === 'string' ? parsed.contentVersion : contentVersion
      const validCase2 = parsed.case2 ? decodeBinondo(JSON.stringify(parsed.case2)) : null
      const validCase3 = parsed.case3 ? decodeIntramuros(JSON.stringify(parsed.case3)) : null
      const validCase4 = parsed.case4 ? decodeTondo(JSON.stringify(parsed.case4)) : null
      const cleanChallenges = parsed.challenges ? sanitizeChallenges(parsed.challenges) : undefined
      return {
        version: 1,
        contentVersion: cv,
        revision: rev,
        updatedAt,
        file: validFile,
        ...(validCase2 ? { case2: validCase2 } : {}),
        ...(validCase3 ? { case3: validCase3 } : {}),
        ...(validCase4 ? { case4: validCase4 } : {}),
        ...(cleanChallenges && Object.keys(cleanChallenges).length
          ? { challenges: cleanChallenges }
          : {}),
      }
    }
    const bare = decode(raw)
    if (!bare) return null
    return {
      version: 1,
      contentVersion,
      revision: 1,
      updatedAt: new Date().toISOString(),
      file: bare,
    }
  } catch {
    return null
  }
}

export function serializeEnvelope(envelope: SaveEnvelope): string {
  return JSON.stringify(envelope, null, 2)
}

export function savesDiffer(a: FileState, b: FileState): boolean {
  return JSON.stringify(a) !== JSON.stringify(b)
}

export function detectConflict(local: SaveEnvelope, remote: SaveEnvelope): boolean {
  if (savesDiffer(local.file, remote.file)) return true
  if (JSON.stringify(local.case2 ?? null) !== JSON.stringify(remote.case2 ?? null)) return true
  if (JSON.stringify(local.case3 ?? null) !== JSON.stringify(remote.case3 ?? null)) return true
  if (JSON.stringify(local.case4 ?? null) !== JSON.stringify(remote.case4 ?? null)) return true
  if (JSON.stringify(local.challenges ?? {}) !== JSON.stringify(remote.challenges ?? {}))
    return true
  return false
}

export function mergeEnvelopes(local: SaveEnvelope, remote: SaveEnvelope): SaveEnvelope {
  const maxRev = Math.max(local.revision, remote.revision)
  return createEnvelope(mergeSaves(local.file, remote.file), maxRev, {
    case2: mergeBinondoSaves(local.case2, remote.case2),
    case3: mergeIntramurosSaves(local.case3, remote.case3),
    case4: mergeTondoSaves(local.case4, remote.case4),
    challenges: mergeChallenges(local.challenges, remote.challenges),
  })
}

function uniqueStrings<T extends string>(a?: readonly T[], b?: readonly T[]): T[] | undefined {
  const set = new Set<T>([...(a ?? []), ...(b ?? [])])
  return set.size ? [...set] : undefined
}

function uniqueNumbers(a?: readonly number[], b?: readonly number[]): number[] | undefined {
  const set = new Set<number>([...(a ?? []), ...(b ?? [])])
  return set.size ? [...set] : undefined
}

function maxSceneMap(
  a?: Partial<Record<Scene, number>>,
  b?: Partial<Record<Scene, number>>,
): Partial<Record<Scene, number>> | undefined {
  const out: Partial<Record<Scene, number>> = {}
  for (const scene of scenes) {
    const val = Math.max(a?.[scene] ?? 0, b?.[scene] ?? 0)
    if (val > 0) out[scene] = val
  }
  return Object.keys(out).length ? out : undefined
}

function maxBonusMap(
  a?: Partial<Record<BonusId, number>>,
  b?: Partial<Record<BonusId, number>>,
): Partial<Record<BonusId, number>> | undefined {
  const out: Partial<Record<BonusId, number>> = {}
  for (const id of bonusIds) {
    const val = Math.max(a?.[id] ?? 0, b?.[id] ?? 0)
    if (val > 0) out[id] = val
  }
  return Object.keys(out).length ? out : undefined
}

/**
 * Merge two valid saves by keeping the highest mastery scores, union of solved actions/interviews,
 * and anchoring stage/round on whichever save is further along so decode() always succeeds.
 */
export function mergeSaves(local: FileState, remote: FileState): FileState {
  const localWeight =
    earnedStars(local) * 10 + (local.solved?.length ?? 0) * 5 + (local.closed ? 50 : 0)
  const remoteWeight =
    earnedStars(remote) * 10 + (remote.solved?.length ?? 0) * 5 + (remote.closed ? 50 : 0)
  const primary = remoteWeight > localWeight ? remote : local
  const secondary = primary === local ? remote : local

  const paid = uniqueStrings<ActionId>(local.paid, remote.paid)
  const solved = uniqueStrings<ActionId>(local.solved, remote.solved)?.filter((id) =>
    paid?.includes(id),
  )
  const sceneScores = maxSceneMap(local.sceneScores, remote.sceneScores)
  const sceneBest = maxSceneMap(local.sceneBest, remote.sceneBest)
  const bonusScores = maxBonusMap(local.bonusScores, remote.bonusScores)
  const bonusBest = maxBonusMap(local.bonusBest, remote.bonusBest)
  const heard = uniqueNumbers(local.heard, remote.heard) ?? []
  const tessHeard = uniqueNumbers(local.tessHeard, remote.tessHeard)
  const migsHeard = uniqueNumbers(local.migsHeard, remote.migsHeard)
  const garageHeard = uniqueStrings(local.garageHeard, remote.garageHeard)
  const pinned = uniqueStrings(local.pinned, remote.pinned)

  const merged: FileState = {
    ...primary,
    score: Math.max(local.score, remote.score),
    best: Math.max(local.best, remote.best),
    unlocked: local.unlocked || remote.unlocked,
    matched: local.matched || remote.matched,
    heard,
    ...(primary.portrait ?? secondary.portrait
      ? { portrait: primary.portrait ?? secondary.portrait }
      : {}),
    ...(sceneScores ? { sceneScores } : {}),
    ...(sceneBest ? { sceneBest } : {}),
    ...(bonusScores ? { bonusScores } : {}),
    ...(bonusBest ? { bonusBest } : {}),
    ...(paid ? { paid } : {}),
    ...(solved?.length ? { solved } : {}),
    ...(local.closed || remote.closed ? { closed: true } : {}),
    ...(primary.tessRoute ?? secondary.tessRoute
      ? { tessRoute: primary.tessRoute ?? secondary.tessRoute }
      : {}),
    ...(primary.tessTone ?? secondary.tessTone
      ? { tessTone: primary.tessTone ?? secondary.tessTone }
      : {}),
    ...(tessHeard ? { tessHeard } : {}),
    ...(migsHeard ? { migsHeard } : {}),
    ...(garageHeard ? { garageHeard } : {}),
    ...(pinned ? { pinned } : {}),
    ...(local.labReviewed || remote.labReviewed ? { labReviewed: true } : {}),
    ...(local.epilogueStep !== undefined || remote.epilogueStep !== undefined
      ? { epilogueStep: Math.max(local.epilogueStep ?? 0, remote.epilogueStep ?? 0) }
      : {}),
  }

  return decode(JSON.stringify(merged)) ?? primary
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  return new Promise((resolve) => {
    let settled = false
    const finish = (db: IDBDatabase | null) => {
      if (settled) return
      settled = true
      resolve(db)
    }
    try {
      const req = indexedDB.open(dbName, 1)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(storeName)) db.createObjectStore(storeName)
      }
      req.onsuccess = () => finish(req.result)
      req.onerror = () => finish(null)
      req.onblocked = () => finish(null)
    } catch {
      finish(null)
    }
  })
}

export async function idbWrite(envelope: SaveEnvelope | null): Promise<boolean> {
  const db = await openDatabase()
  if (!db) return false
  return new Promise((resolve) => {
    let settled = false
    const finish = (ok: boolean) => {
      if (settled) return
      settled = true
      try {
        db.close()
      } catch {
        /* Ignore close errors. */
      }
      resolve(ok)
    }
    try {
      const tx = db.transaction(storeName, 'readwrite')
      const store = tx.objectStore(storeName)
      if (envelope) store.put(envelope, recordKey)
      else store.delete(recordKey)
      tx.oncomplete = () => finish(true)
      tx.onerror = () => finish(false)
      tx.onabort = () => finish(false)
    } catch {
      finish(false)
    }
  })
}

export async function idbRead(): Promise<SaveEnvelope | null> {
  const db = await openDatabase()
  if (!db) return null
  return new Promise((resolve) => {
    let settled = false
    const finish = (val: SaveEnvelope | null) => {
      if (settled) return
      settled = true
      try {
        db.close()
      } catch {
        /* Ignore close errors. */
      }
      resolve(val)
    }
    try {
      const tx = db.transaction(storeName, 'readonly')
      const req = tx.objectStore(storeName).get(recordKey)
      req.onsuccess = () => {
        const value = req.result
        finish(value ? parseEnvelope(JSON.stringify(value)) : null)
      }
      req.onerror = () => finish(null)
      tx.onerror = () => finish(null)
      tx.onabort = () => finish(null)
    } catch {
      finish(null)
    }
  })
}
