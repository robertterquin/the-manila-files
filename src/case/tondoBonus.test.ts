import { describe, expect, test } from 'vitest'
import { bonusIds } from './bonus'
import {
  decodeTondo,
  openTondoBonus,
  recordTondoBonusScore,
  startTondo,
  tondoBonusAvailable,
  tondoEarnedStars,
  tondoStars,
  type TondoState,
} from './tondo'
import {
  piergateDifferences,
  tondoBonusMeta,
  tondoCommendations,
  tondoMaxMasteryStars,
} from './tondoBonus'
import { tondoSceneFirst } from './tondoScenes'
import { height, width } from './terminal'

describe('Case 04 Tondo bonus stages', () => {
  test('each bonus stage unlocks only after both chapter scenes are cleared', () => {
    const base = { ...startTondo('Cruz', tondoSceneFirst('piergate')), stage: 'hub' as const }
    expect(tondoBonusAvailable(base, 'differences')).toBe(false)
    expect(tondoBonusAvailable(base, 'reconstruction')).toBe(false)
    expect(tondoBonusAvailable(base, 'timeAttack')).toBe(false)

    const ch1Only: TondoState = { ...base, sceneScores: { piergate: 25000 } }
    expect(tondoBonusAvailable(ch1Only, 'differences')).toBe(false)

    const ch1Cleared: TondoState = {
      ...base,
      sceneScores: { piergate: 25000, warehouse: 25000 },
    }
    expect(tondoBonusAvailable(ch1Cleared, 'differences')).toBe(true)
    expect(tondoBonusAvailable(ch1Cleared, 'reconstruction')).toBe(false)

    const ch2Cleared: TondoState = {
      ...ch1Cleared,
      sceneScores: { ...ch1Cleared.sceneScores, carenderia: 25000, dockyard: 25000 },
    }
    expect(tondoBonusAvailable(ch2Cleared, 'reconstruction')).toBe(true)
    expect(tondoBonusAvailable(ch2Cleared, 'timeAttack')).toBe(false)

    const allCleared: TondoState = {
      ...ch2Cleared,
      sceneScores: { ...ch2Cleared.sceneScores, brokerage: 25000, berth: 25000 },
    }
    expect(tondoBonusAvailable(allCleared, 'timeAttack')).toBe(true)
  })

  test('openTondoBonus and recordTondoBonusScore accumulate stars up to 45 ★ and decode cleanly', () => {
    let f: TondoState = {
      ...startTondo('Cruz', tondoSceneFirst('piergate')),
      stage: 'hub',
      sceneScores: {
        piergate: 275000,
        warehouse: 275000,
        carenderia: 275000,
        dockyard: 275000,
        brokerage: 275000,
        berth: 275000,
      },
    }
    expect(tondoEarnedStars(f)).toBe(30)

    for (const id of bonusIds) {
      f = openTondoBonus(f, id)
      expect(f.stage).toBe('bonus')
      expect(f.bonusStage).toBe(id)
      f = recordTondoBonusScore(f, id, 275000)
      f = { ...f, stage: 'hub' }
    }

    expect(tondoEarnedStars(f)).toBe(tondoMaxMasteryStars)
    expect(tondoEarnedStars(f)).toBe(45)
    expect(tondoStars(f)).toBe(45)
    expect(decodeTondo(JSON.stringify(f))).toEqual(f)
  })

  test('piergateDifferences coordinates and bonus metadata are strictly valid', () => {
    expect(piergateDifferences).toHaveLength(5)
    expect(tondoCommendations.map((c) => c.stars)).toEqual([15, 30, 45])
    for (const spot of piergateDifferences) {
      const [l, t, r, b] = spot.box
      expect(l >= 0 && t >= 0 && r > l && b > t && r <= width && b <= height).toBe(true)
    }
    for (const id of bonusIds) {
      expect(tondoBonusMeta[id].requires).toHaveLength(2)
    }
  })
})
