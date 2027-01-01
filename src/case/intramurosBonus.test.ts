import { expect, test } from 'vitest'
import { bonusIds } from './bonus'
import {
  intramurosBonusMeta,
  intramurosCommendations,
  intramurosMaxMasteryStars,
  recordsDifferences,
} from './intramurosBonus'
import {
  decodeIntramuros,
  intramurosBonusAvailable,
  intramurosBonusScoreFor,
  intramurosEarnedStars,
  intramurosScenes,
  openIntramurosBonus,
  recordIntramurosBonusScore,
  startIntramuros,
  type IntramurosState,
} from './intramuros'
import { height, width } from './terminal'

const dummyQueue = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']

test('Intramuros bonus stages unlock strictly after their paired chapter scenes clear', () => {
  const fresh: IntramurosState = { ...startIntramuros('Cruz', dummyQueue), stage: 'hub' }
  for (const id of bonusIds) {
    expect(intramurosBonusAvailable(fresh, id)).toBe(false)
    expect(openIntramurosBonus(fresh, id)).toBe(fresh)
  }

  const ch1Done: IntramurosState = {
    ...fresh,
    sceneScores: { records: 22000, press: 21000 },
  }
  expect(intramurosBonusAvailable(ch1Done, 'differences')).toBe(true)
  expect(intramurosBonusAvailable(ch1Done, 'reconstruction')).toBe(false)
  expect(intramurosBonusAvailable(ch1Done, 'timeAttack')).toBe(false)

  const opened = openIntramurosBonus(ch1Done, 'differences')
  expect(opened.stage).toBe('bonus')
  expect(opened.bonusStage).toBe('differences')
})

test('Intramuros bonus scores accumulate to 45 mastery stars and survive decodeIntramuros round-trips', () => {
  let state: IntramurosState = {
    ...startIntramuros('Santos', dummyQueue, 'det-3'),
    stage: 'hub',
    sceneScores: {
      records: 275000,
      press: 275000,
      kapehan: 275000,
      courtyard: 275000,
      chambers: 275000,
      vault: 275000,
    },
  }
  expect(intramurosEarnedStars(state)).toBe(30)

  for (const id of bonusIds) {
    const opened = openIntramurosBonus(state, id)
    const scored = recordIntramurosBonusScore(opened, id, 150000)
    const maxed = recordIntramurosBonusScore(scored, id, 130000)
    expect(intramurosBonusScoreFor(maxed, id)).toBe(280000)
    expect(maxed.bonusBest?.[id]).toBe(150000)
    expect(decodeIntramuros(JSON.stringify(maxed))).toEqual(maxed)
    state = { ...maxed, stage: 'hub' }
  }

  expect(intramurosEarnedStars(state)).toBe(intramurosMaxMasteryStars)
  expect(intramurosMaxMasteryStars).toBe(45)
  expect(
    decodeIntramuros(JSON.stringify({ ...state, stage: 'bonus', bonusStage: 'bogus' })),
  ).toBeNull()
})

test('all six records difference boxes and Intramuros bonus metadata are valid', () => {
  expect(recordsDifferences).toHaveLength(6)
  expect(new Set(recordsDifferences.map((d) => d.id)).size).toBe(6)
  for (const spot of recordsDifferences) {
    const [l, t, r, b] = spot.box
    expect(spot.label.trim().length).toBeGreaterThan(2)
    expect(spot.filipino.trim().length).toBeGreaterThan(2)
    expect(l >= 0 && t >= 0 && r > l && b > t && r <= width && b <= height).toBe(true)
  }
  for (const id of bonusIds) {
    const reqs = intramurosBonusMeta[id].requires
    expect(reqs).toHaveLength(2)
    expect(reqs[0]).not.toBe(reqs[1])
    for (const scene of reqs) expect(intramurosScenes.includes(scene)).toBe(true)
  }
  expect(intramurosCommendations.map((c) => c.stars)).toEqual([15, 30, 45])
})
