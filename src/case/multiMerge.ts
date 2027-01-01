import { bonusIds, type BonusId } from './bonus'
import {
  binondoEarnedStars,
  binondoScenes,
  decodeBinondo,
  type BinondoActionId,
  type BinondoScene,
  type BinondoState,
} from './binondo'
import { challengeIds, type ChallengeId, type ChallengeMap } from './career'
import {
  decodeIntramuros,
  intramurosEarnedStars,
  intramurosScenes,
  type IntramurosActionId,
  type IntramurosScene,
  type IntramurosState,
} from './intramuros'
import {
  decodeTondo,
  tondoEarnedStars,
  tondoScenes,
  type TondoActionId,
  type TondoScene,
  type TondoState,
} from './tondo'

function unionStrings<T extends string>(a?: readonly T[], b?: readonly T[]): T[] {
  return Array.from(new Set<T>([...(a ?? []), ...(b ?? [])]))
}

function unionNumbers(a?: readonly number[], b?: readonly number[]): number[] {
  return Array.from(new Set<number>([...(a ?? []), ...(b ?? [])]))
}

function maxMap<K extends string>(
  keys: readonly K[],
  a?: Partial<Record<K, number>>,
  b?: Partial<Record<K, number>>,
): Partial<Record<K, number>> {
  const out: Partial<Record<K, number>> = {}
  for (const k of keys) {
    const val = Math.max(a?.[k] ?? 0, b?.[k] ?? 0)
    if (val > 0) out[k] = val
  }
  return out
}

export function sanitizeChallenges(raw: unknown): ChallengeMap {
  if (!raw || typeof raw !== 'object') return {}
  const out: ChallengeMap = {}
  for (const [key, list] of Object.entries(raw as Record<string, unknown>)) {
    if (!Array.isArray(list)) continue
    const clean = list.filter((id): id is ChallengeId =>
      challengeIds.includes(id as ChallengeId),
    )
    if (clean.length) out[key] = Array.from(new Set(clean))
  }
  return out
}

export function mergeChallenges(a?: ChallengeMap, b?: ChallengeMap): ChallengeMap {
  const out: ChallengeMap = {}
  const keys = new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])
  for (const k of keys) {
    const merged = unionStrings<ChallengeId>(a?.[k], b?.[k]).filter((id) =>
      challengeIds.includes(id),
    )
    if (merged.length) out[k] = merged
  }
  return out
}

export function mergeBinondoSaves(
  local: BinondoState | null | undefined,
  remote: BinondoState | null | undefined,
): BinondoState | null {
  if (!local && !remote) return null
  if (!local) return remote ?? null
  if (!remote) return local

  const localWeight =
    binondoEarnedStars(local) * 10 + local.solved.length * 5 + (local.closed ? 50 : 0)
  const remoteWeight =
    binondoEarnedStars(remote) * 10 + remote.solved.length * 5 + (remote.closed ? 50 : 0)
  const primary = remoteWeight > localWeight ? remote : local
  const secondary = primary === local ? remote : local

  const paid = unionStrings<BinondoActionId>(local.paid, remote.paid)
  const solved = unionStrings<BinondoActionId>(local.solved, remote.solved).filter((id) =>
    paid.includes(id),
  )
  const bonusScores = maxMap<BonusId>(bonusIds, local.bonusScores, remote.bonusScores)
  const bonusBest = maxMap<BonusId>(bonusIds, local.bonusBest, remote.bonusBest)

  const merged: BinondoState = {
    ...primary,
    ...(primary.portrait ?? secondary.portrait
      ? { portrait: primary.portrait ?? secondary.portrait }
      : {}),
    sceneScores: maxMap<BinondoScene>(binondoScenes, local.sceneScores, remote.sceneScores),
    sceneBest: maxMap<BinondoScene>(binondoScenes, local.sceneBest, remote.sceneBest),
    ...(Object.keys(bonusScores).length ? { bonusScores } : {}),
    ...(Object.keys(bonusBest).length ? { bonusBest } : {}),
    paid,
    solved,
    closed: local.closed || remote.closed,
    victorHeard: unionNumbers(local.victorHeard, remote.victorHeard),
    ...(primary.sallyRoute ?? secondary.sallyRoute
      ? { sallyRoute: primary.sallyRoute ?? secondary.sallyRoute }
      : {}),
    ...(primary.sallyTone ?? secondary.sallyTone
      ? { sallyTone: primary.sallyTone ?? secondary.sallyTone }
      : {}),
    sallyHeard: unionNumbers(local.sallyHeard, remote.sallyHeard),
    junHeard: unionNumbers(local.junHeard, remote.junHeard),
    annexHeard: unionStrings(local.annexHeard, remote.annexHeard),
    pinned: unionStrings(local.pinned, remote.pinned),
    labReviewed: local.labReviewed || remote.labReviewed,
    epilogueStep: Math.max(local.epilogueStep, remote.epilogueStep),
  }

  return decodeBinondo(JSON.stringify(merged)) ?? primary
}

export function mergeIntramurosSaves(
  local: IntramurosState | null | undefined,
  remote: IntramurosState | null | undefined,
): IntramurosState | null {
  if (!local && !remote) return null
  if (!local) return remote ?? null
  if (!remote) return local

  const localWeight =
    intramurosEarnedStars(local) * 10 + local.solved.length * 5 + (local.closed ? 50 : 0)
  const remoteWeight =
    intramurosEarnedStars(remote) * 10 + remote.solved.length * 5 + (remote.closed ? 50 : 0)
  const primary = remoteWeight > localWeight ? remote : local
  const secondary = primary === local ? remote : local

  const paid = unionStrings<IntramurosActionId>(local.paid, remote.paid)
  const solved = unionStrings<IntramurosActionId>(local.solved, remote.solved).filter((id) =>
    paid.includes(id),
  )
  const bonusScores = maxMap<BonusId>(bonusIds, local.bonusScores, remote.bonusScores)
  const bonusBest = maxMap<BonusId>(bonusIds, local.bonusBest, remote.bonusBest)

  const merged: IntramurosState = {
    ...primary,
    ...(primary.portrait ?? secondary.portrait
      ? { portrait: primary.portrait ?? secondary.portrait }
      : {}),
    sceneScores: maxMap<IntramurosScene>(
      intramurosScenes,
      local.sceneScores,
      remote.sceneScores,
    ),
    sceneBest: maxMap<IntramurosScene>(intramurosScenes, local.sceneBest, remote.sceneBest),
    ...(Object.keys(bonusScores).length ? { bonusScores } : {}),
    ...(Object.keys(bonusBest).length ? { bonusBest } : {}),
    paid,
    solved,
    closed: local.closed || remote.closed,
    noraHeard: unionNumbers(local.noraHeard, remote.noraHeard),
    ...(primary.rosaRoute ?? secondary.rosaRoute
      ? { rosaRoute: primary.rosaRoute ?? secondary.rosaRoute }
      : {}),
    ...(primary.rosaTone ?? secondary.rosaTone
      ? { rosaTone: primary.rosaTone ?? secondary.rosaTone }
      : {}),
    rosaHeard: unionNumbers(local.rosaHeard, remote.rosaHeard),
    tomasHeard: unionNumbers(local.tomasHeard, remote.tomasHeard),
    chambersHeard: unionStrings(local.chambersHeard, remote.chambersHeard),
    pinned: unionStrings(local.pinned, remote.pinned),
    labReviewed: local.labReviewed || remote.labReviewed,
    epilogueStep: Math.max(local.epilogueStep, remote.epilogueStep),
  }

  return decodeIntramuros(JSON.stringify(merged)) ?? primary
}

export function mergeTondoSaves(
  local: TondoState | null | undefined,
  remote: TondoState | null | undefined,
): TondoState | null {
  if (!local && !remote) return null
  if (!local) return remote ?? null
  if (!remote) return local

  const localWeight =
    tondoEarnedStars(local) * 10 + local.solved.length * 5 + (local.closed ? 50 : 0)
  const remoteWeight =
    tondoEarnedStars(remote) * 10 + remote.solved.length * 5 + (remote.closed ? 50 : 0)
  const primary = remoteWeight > localWeight ? remote : local
  const secondary = primary === local ? remote : local

  const paid = unionStrings<TondoActionId>(local.paid, remote.paid)
  const solved = unionStrings<TondoActionId>(local.solved, remote.solved).filter((id) =>
    paid.includes(id),
  )
  const bonusScores = maxMap<BonusId>(bonusIds, local.bonusScores, remote.bonusScores)
  const bonusBest = maxMap<BonusId>(bonusIds, local.bonusBest, remote.bonusBest)

  const merged: TondoState = {
    ...primary,
    ...(primary.portrait ?? secondary.portrait
      ? { portrait: primary.portrait ?? secondary.portrait }
      : {}),
    sceneScores: maxMap<TondoScene>(tondoScenes, local.sceneScores, remote.sceneScores),
    sceneBest: maxMap<TondoScene>(tondoScenes, local.sceneBest, remote.sceneBest),
    ...(Object.keys(bonusScores).length ? { bonusScores } : {}),
    ...(Object.keys(bonusBest).length ? { bonusBest } : {}),
    paid,
    solved,
    closed: local.closed || remote.closed,
    cardoHeard: unionNumbers(local.cardoHeard, remote.cardoHeard),
    ...(primary.cecilRoute ?? secondary.cecilRoute
      ? { cecilRoute: primary.cecilRoute ?? secondary.cecilRoute }
      : {}),
    ...(primary.cecilTone ?? secondary.cecilTone
      ? { cecilTone: primary.cecilTone ?? secondary.cecilTone }
      : {}),
    cecilHeard: unionNumbers(local.cecilHeard, remote.cecilHeard),
    bongHeard: unionNumbers(local.bongHeard, remote.bongHeard),
    brokerageHeard: unionStrings(local.brokerageHeard, remote.brokerageHeard),
    pinned: unionStrings(local.pinned, remote.pinned),
    labReviewed: local.labReviewed || remote.labReviewed,
    epilogueStep: Math.max(local.epilogueStep, remote.epilogueStep),
  }

  return decodeTondo(JSON.stringify(merged)) ?? primary
}
