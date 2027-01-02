import { describe, expect, test } from 'vitest'
import {
  allDispatchScenes,
  dailyDispatch,
  dailyMedal,
  emptyDailyHistory,
  formatDispatchCard,
  prevDayKey,
  recordDailyResult,
} from './daily'

describe('Daily Manila Dispatch engine', () => {
  test('generates deterministic scene and 9 unique targets per date across all 24 Season 01 scenes', () => {
    expect(allDispatchScenes).toHaveLength(24)

    const a1 = dailyDispatch('2027-01-01')
    const a2 = dailyDispatch('2027-01-01')
    expect(a1.dispatchNumber).toBe(a2.dispatchNumber)
    expect(a1.scene.scene).toBe(a2.scene.scene)
    expect(a1.queue).toEqual(a2.queue)
    expect(new Set(a1.queue).size).toBe(9)

    // Verify all 9 targets belong to the chosen scene and resolve valid labels/centers.
    for (const id of a1.queue) {
      expect(a1.scene.items).toContain(id)
      expect(a1.scene.labelOf(id, false).length).toBeGreaterThan(0)
      const pt = a1.scene.centerOf(id)
      expect(pt.x).toBeGreaterThan(0)
      expect(pt.x).toBeLessThan(1)
      expect(pt.y).toBeGreaterThan(0)
      expect(pt.y).toBeLessThan(1)
    }

    // Check variety across 20 consecutive dates.
    const seen = new Set<string>()
    for (let day = 1; day <= 20; day++) {
      seen.add(dailyDispatch(`2027-02-${String(day).padStart(2, '0')}`).scene.scene)
    }
    expect(seen.size).toBeGreaterThanOrEqual(8)
  })

  test('computes Gold, Silver, and Bronze medals cleanly', () => {
    expect(dailyMedal(26000, 0, 0)).toBe('gold')
    expect(dailyMedal(26000, 1, 0)).toBe('silver')
    expect(dailyMedal(26000, 0, 1)).toBe('silver')
    expect(dailyMedal(19000, 2, 1)).toBe('silver')
    expect(dailyMedal(15000, 0, 0)).toBe('bronze')
  })

  test('tracks consecutive-day streaks, preserves daily best scores, and formats dispatch cards', () => {
    expect(prevDayKey('2027-03-01')).toBe('2027-02-28')

    const d1 = dailyDispatch('2027-01-10')
    const r1 = recordDailyResult(d1, 21000, 42000, 1, 0, emptyDailyHistory())
    expect(r1.history.streak).toBe(1)
    expect(r1.record.medal).toBe('silver')

    // Replaying same day with a clean Gold medal upgrades Silver even if score is slightly lower.
    const r1Messy = recordDailyResult(d1, 24500, 34000, 1, 0, r1.history)
    expect(r1Messy.improved).toBe(true)
    expect(r1Messy.record.medal).toBe('silver')
    const r1Gold = recordDailyResult(d1, 24200, 36000, 0, 0, r1Messy.history)
    expect(r1Gold.improved).toBe(true)
    expect(r1Gold.record.medal).toBe('gold')

    // Replaying same day with higher Gold score improves record without incrementing streak twice.
    const r1Better = recordDailyResult(d1, 28500, 31000, 0, 0, r1Gold.history)
    expect(r1Better.improved).toBe(true)
    expect(r1Better.history.streak).toBe(1)
    expect(r1Better.record.medal).toBe('gold')

    // Next consecutive day increments streak to 2.
    const d2 = dailyDispatch('2027-01-11')
    const r2 = recordDailyResult(d2, 25000, 38000, 0, 0, r1Better.history)
    expect(r2.history.streak).toBe(2)
    expect(r2.history.bestStreak).toBe(2)

    // Skipping a day resets current streak to 1 while preserving bestStreak.
    const d4 = dailyDispatch('2027-01-13')
    const r4 = recordDailyResult(d4, 17000, 55000, 2, 1, r2.history)
    expect(r4.history.streak).toBe(1)
    expect(r4.history.bestStreak).toBe(2)

    const card = formatDispatchCard(d2, r2.record, r2.history.streak)
    expect(card).toContain(`Daily Dispatch #${d2.dispatchNumber} (2027-01-11)`)
    expect(card).toContain('GOLD')
    expect(card).toContain('25,000 pts')
    expect(card).toContain('Streak: 2 days')
  })
})
