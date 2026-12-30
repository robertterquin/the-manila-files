import { expect, test } from 'vitest'
import {
  bonusFindScore,
  bonusIds,
  commendations,
  maxMasteryStars,
  terminalDifferences,
  timeAttackScore,
} from './bonus'
import {
  bonusAvailable,
  bonusScoreFor,
  decode,
  earnedStars,
  openBonus,
  recordBonusScore,
  stars,
  start,
  updateRound,
  visit,
  type FileState,
} from './investigation'
import { advance, pick } from './search'

function clear(f: FileState) {
  let round = f.round
  for (const id of round.queue) round = pick(advance(round, 15000), id)
  return updateRound({ ...f, stage: 'search' }, round)
}

test('bonus stages unlock only after both chapter searches and accumulate toward 45 mastery stars', () => {
  let f = { ...clear(start('Cruz')), stage: 'hub' as const }
  expect(bonusAvailable(f, 'differences')).toBe(false)
  expect(openBonus(f, 'differences')).toBe(f)

  f = { ...clear(visit(f, 'cab')), stage: 'hub' as const }
  expect(bonusAvailable(f, 'differences')).toBe(true)
  expect(bonusAvailable(f, 'reconstruction')).toBe(false)

  const entered = openBonus(f, 'differences')
  expect(entered.stage).toBe('bonus')
  expect(entered.bonusStage).toBe('differences')
  expect(decode(JSON.stringify(entered))).toEqual(entered)

  const scored = recordBonusScore(entered, 'differences', 50000)
  expect(bonusScoreFor(scored, 'differences')).toBe(50000)
  expect(scored.bonusBest?.differences).toBe(50000)
  expect(earnedStars(scored)).toBe(4)
  expect(stars(scored)).toBe(4)
  expect(decode(JSON.stringify(scored))).toEqual(scored)

  // All 9 stages at 275,000 reach exactly 45 mastery stars.
  const maxed: FileState = {
    ...f,
    score: 275000,
    sceneScores: { cab: 275000, counter: 275000, shelf: 275000, garage: 275000, office: 275000 },
    bonusScores: { differences: 275000, reconstruction: 275000, timeAttack: 275000 },
  }
  expect(earnedStars(maxed)).toBe(maxMasteryStars)
  expect(commendations.map((c) => c.stars)).toEqual([15, 30, 45])
  expect(bonusIds).toHaveLength(3)
  expect(terminalDifferences).toHaveLength(6)
})

test('bonus scoring matches GDD rules and decode rejects invalid bonus data', () => {
  expect(
    bonusFindScore({ findPoints: 10500, elapsedMs: 25000, misses: 0, hintsSpent: 0 }),
  ).toEqual({
    speed: 9500,
    accuracy: 1000,
    unused: 1500,
    total: 22500,
  })
  expect(timeAttackScore(2, 'timed')).toEqual({ cleared: false, points: 0 })
  expect(timeAttackScore(3, 'timed')).toEqual({ cleared: true, points: 7500 })
  expect(timeAttackScore(11, 'relaxed')).toEqual({ cleared: false, points: 0 })
  expect(timeAttackScore(12, 'relaxed')).toEqual({ cleared: true, points: 30000 })

  const base = start('Cruz')
  expect(decode(JSON.stringify({ ...base, bonusStage: 'unknown' }))).toBeNull()
  expect(decode(JSON.stringify({ ...base, stage: 'bonus', bonusStage: 'differences' }))).toBeNull()
  expect(decode(JSON.stringify({ ...base, bonusScores: { differences: -5 } }))).toBeNull()
})

test('all Stage 03 difference coordinates stay inside the 1672x941 frame and retain best scores', () => {
  for (const spot of terminalDifferences) {
    const [l, t, r, b] = spot.box
    expect(l >= 0 && t >= 0 && r > l && b > t && r <= 1672 && b <= 941).toBe(true)
    expect(spot.label.length).toBeGreaterThan(3)
    expect(spot.filipino.length).toBeGreaterThan(3)
  }
  let f = { ...clear(start('Cruz')), stage: 'hub' as const }
  f = { ...clear(visit(f, 'cab')), stage: 'hub' as const }
  let bonus = openBonus(f, 'differences')
  bonus = recordBonusScore(bonus, 'differences', 24000)
  bonus = recordBonusScore(bonus, 'differences', 21000)
  expect(bonusScoreFor(bonus, 'differences')).toBe(45000)
  expect(bonus.bonusBest?.differences).toBe(24000)
  // Cumulative 45,000 unlocks the second mastery star on Stage 03.
  expect(earnedStars(bonus)).toBe(4)
})
