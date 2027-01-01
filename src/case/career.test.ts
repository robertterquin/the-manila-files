// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import {
  careerRank,
  careerRankProgress,
  challengeStorageKey,
  countChallengeRibbons,
  evaluateRoundChallenges,
  loadChallenges,
  nextCareerRank,
  recordChallengeRun,
} from './career'

describe('career ranks and replay challenges', () => {
  let store: Map<string, string>

  beforeEach(() => {
    store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value)
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('computes Detective Career Ranks and progress across all five tiers', () => {
    expect(careerRank(0).title).toBe('Probationary Detective')
    expect(nextCareerRank(0)?.title).toBe('Field Investigator')
    expect(careerRankProgress(5)).toMatchObject({ pct: 50, remaining: 5 })

    expect(careerRank(10).title).toBe('Field Investigator')
    expect(careerRank(25).title).toBe('Senior Detective')
    expect(careerRank(50).title).toBe('Homicide Lead')

    const top = careerRankProgress(75)
    expect(top.current.title).toBe('Manila Chief Inspector')
    expect(top.next).toBeNull()
    expect(top.pct).toBe(100)
    expect(top.remaining).toBe(0)
  })

  test('evaluates Clean Sweep, No-Hint Run, and Night Shift round criteria', () => {
    expect(
      evaluateRoundChallenges({ queue: ['a'], misses: 0, hintsSpent: 0, elapsed: 20_000 }),
    ).toEqual([])
    expect(
      evaluateRoundChallenges({ queue: [], misses: 0, hintsSpent: 0, elapsed: 42_000 }),
    ).toEqual(['clean-sweep', 'no-hints', 'night-shift'])
    expect(
      evaluateRoundChallenges({ queue: [], misses: 1, hintsSpent: 0, elapsed: 65_000 }),
    ).toEqual(['no-hints'])
    expect(
      evaluateRoundChallenges({ queue: [], misses: 2, hintsSpent: 1, elapsed: 90_000 }),
    ).toEqual([])
  })

  test('persists unique Replay Challenge ribbons and recovers cleanly from malformed storage', () => {
    const first = recordChallengeRun('quiapo', 'terminal', {
      queue: [],
      misses: 0,
      hintsSpent: 0,
      elapsed: 48_000,
    })
    expect(first.newlyUnlocked).toEqual(['clean-sweep', 'no-hints', 'night-shift'])
    expect(countChallengeRibbons(first.all)).toEqual({ earned: 3, total: 36 })

    // Replaying with the same performance never duplicates ribbons.
    const repeat = recordChallengeRun('quiapo', 'terminal', {
      queue: [],
      misses: 0,
      hintsSpent: 0,
      elapsed: 50_000,
    })
    expect(repeat.newlyUnlocked).toEqual([])
    expect(countChallengeRibbons(repeat.all)).toEqual({ earned: 3, total: 36 })

    const binondo = recordChallengeRun('binondo', 'storefront', {
      queue: [],
      misses: 0,
      hintsSpent: 1,
      elapsed: 70_000,
    })
    expect(binondo.newlyUnlocked).toEqual(['clean-sweep'])
    expect(countChallengeRibbons(binondo.all)).toEqual({ earned: 4, total: 36 })

    store.set(challengeStorageKey, '{bad-json')
    expect(loadChallenges()).toEqual({})
  })
})
