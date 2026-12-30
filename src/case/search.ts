import { sceneFirst, sceneItems, type Scene, type Target } from './terminal'

export type Round = {
  queue: Target[]
  found: Target[]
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

export function newRound(replay = false, rng = Math.random, scene: Scene = 'terminal'): Round {
  const queue = [...sceneFirst(scene)]
  if (replay) {
    const pool = [...sceneItems(scene)]
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1))
      ;[pool[j], pool[i]] = [pool[i], pool[j]]
    }
    queue.splice(0, queue.length, ...pool.slice(0, queue.length))
  }
  return {
    queue,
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

// Accept only active play time. The UI suspends this clock while hidden or paused.
export function advance(r: Round, ms: number): Round {
  if (!r.queue.length || ms <= 0 || !Number.isFinite(ms)) return r
  const elapsed = r.elapsed + ms
  const refill = Math.floor(elapsed / 30000) - Math.floor(r.elapsed / 30000)
  const expired = r.lastFind !== null && elapsed - r.lastFind > 4000
  return { ...r, elapsed, streak: expired ? 0 : r.streak, hints: Math.min(3, r.hints + refill) }
}
export function hint(r: Round): Round {
  if (!r.queue.length || !r.hints || r.elapsed < r.frozenUntil) return r
  return { ...r, hints: r.hints - 1, hintsSpent: r.hintsSpent + 1, streak: 0, lastFind: null }
}
export function pick(r: Round, id: Target | null, visible = 4): Round {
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
export function bonus(r: Round) {
  const speed = Math.max(0, 12000 - 100 * Math.floor(r.elapsed / 1000))
  const accuracy = r.misses ? 0 : 1000
  const unused = 500 * Math.max(0, 3 - r.hintsSpent)
  return { speed, accuracy, unused }
}
export function total(r: Round) {
  if (r.queue.length) return r.points
  const { speed, accuracy, unused } = bonus(r)
  return r.points + speed + accuracy + unused
}
export const thresholds = [1, 45000, 100000, 175000, 275000]
export const mastery = (score: number) => thresholds.filter((n) => score >= n).length
