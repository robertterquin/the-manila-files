import { expect, test } from 'vitest'
import { bonusIds } from './bonus'
import {
  binondoBonusMeta,
  binondoCommendations,
  binondoMaxMasteryStars,
  storefrontDifferences,
} from './binondoBonus'
import {
  binondoBonusAvailable,
  binondoBonusScoreFor,
  binondoEarnedStars,
  binondoScenes,
  decodeBinondo,
  openBinondoBonus,
  recordBinondoBonusScore,
  startBinondo,
  type BinondoState,
} from './binondo'
import { height, width } from './terminal'

const dummyQueue = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']

test('Binondo bonus stages unlock strictly after their paired chapter scenes clear', () => {
  const fresh: BinondoState = { ...startBinondo('Cruz', dummyQueue), stage: 'hub' }
  for (const id of bonusIds) {
    expect(binondoBonusAvailable(fresh, id)).toBe(false)
    expect(openBinondoBonus(fresh, id)).toBe(fresh)
  }

  const ch1Done: BinondoState = {
    ...fresh,
    sceneScores: { storefront: 22000, stockroom: 21000 },
  }
  expect(binondoBonusAvailable(ch1Done, 'differences')).toBe(true)
  expect(binondoBonusAvailable(ch1Done, 'reconstruction')).toBe(false)
  expect(binondoBonusAvailable(ch1Done, 'timeAttack')).toBe(false)

  const opened = openBinondoBonus(ch1Done, 'differences')
  expect(opened.stage).toBe('bonus')
  expect(opened.bonusStage).toBe('differences')
})

test('Binondo bonus scores accumulate to 45 mastery stars and survive decodeBinondo round-trips', () => {
  let state: BinondoState = {
    ...startBinondo('Santos', dummyQueue, 'det-2'),
    stage: 'hub',
    sceneScores: {
      storefront: 275000,
      stockroom: 275000,
      teahouse: 275000,
      alley: 275000,
      annex: 275000,
      counting: 275000,
    },
  }
  expect(binondoEarnedStars(state)).toBe(30)

  for (const id of bonusIds) {
    const opened = openBinondoBonus(state, id)
    const scored = recordBinondoBonusScore(opened, id, 150000)
    const maxed = recordBinondoBonusScore(scored, id, 130000)
    expect(binondoBonusScoreFor(maxed, id)).toBe(280000)
    expect(maxed.bonusBest?.[id]).toBe(150000)
    expect(decodeBinondo(JSON.stringify(maxed))).toEqual(maxed)
    state = { ...maxed, stage: 'hub' }
  }

  expect(binondoEarnedStars(state)).toBe(binondoMaxMasteryStars)
  expect(binondoMaxMasteryStars).toBe(45)
  expect(decodeBinondo(JSON.stringify({ ...state, stage: 'bonus', bonusStage: 'bogus' }))).toBeNull()
})

test('all six storefront difference boxes and bonus metadata are valid', () => {
  expect(storefrontDifferences).toHaveLength(6)
  expect(new Set(storefrontDifferences.map((d) => d.id)).size).toBe(6)
  for (const spot of storefrontDifferences) {
    const [l, t, r, b] = spot.box
    expect(spot.label.trim().length).toBeGreaterThan(2)
    expect(spot.filipino.trim().length).toBeGreaterThan(2)
    expect(l >= 0 && t >= 0 && r > l && b > t && r <= width && b <= height).toBe(true)
  }
  for (const id of bonusIds) {
    const reqs = binondoBonusMeta[id].requires
    expect(reqs).toHaveLength(2)
    expect(reqs[0]).not.toBe(reqs[1])
    for (const scene of reqs) expect(binondoScenes.includes(scene)).toBe(true)
  }
  expect(binondoCommendations.map((c) => c.stars)).toEqual([15, 30, 45])
})
