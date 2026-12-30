import { expect, test } from 'vitest'
import { advance, bonus, hint, mastery, newRound, pick, total } from './search'
import {
  center,
  departures,
  first,
  height,
  hitTest,
  items,
  plate,
  targets,
  width,
} from './terminal'
test('a 34 second clean run matches the design score and mastery', () => {
  let r = advance(newRound(), 2000)
  for (const id of first) r = pick(advance(r, r.found.length ? 4000 : 0), id)
  expect(r.elapsed).toBe(34000)
  expect(r.streak).toBe(6)
  expect(r.points).toBe(19500)
  expect(total(r)).toBe(30600)
  expect(mastery(total(r))).toBe(1)
  expect(mastery(total(r) * 2)).toBe(2)
  expect(mastery(275000)).toBe(5)
  expect(advance(r, 1000)).toBe(r)
  expect(hint(r)).toBe(r)
})
test('first play always includes the evidence and has one matching log entry', () => {
  const r = newRound()
  expect(r.queue).toEqual(expect.arrayContaining(['plate', 'log']))
  expect(departures.filter((row) => row.plate === plate)).toEqual([
    { time: '12:08 AM', day: '18 Jan', plate: 'TVN 642' },
  ])
  expect(pick(r, 'log')).toBe(r)
  const next = pick(r, 'plate')
  expect(pick(next, 'plate')).toBe(next)
})
test('misses, hints and gaps reset streaks, refills never restore the score bonus', () => {
  const r = pick(newRound(), 'clock')
  expect(pick(r, null).streak).toBe(0)
  expect(hint(r).streak).toBe(0)
  expect(advance(r, 4001).streak).toBe(0)
  expect(advance(r, 4000).streak).toBe(1)
  const empty = hint(hint(hint(r)))
  expect(hint(empty)).toBe(empty)
  expect(advance(empty, 29999).hints).toBe(0)
  expect(advance(empty, 30000).hints).toBe(1)
  expect(advance(empty, 200000).hints).toBe(3)
  expect(bonus(advance(empty, 200000))).toEqual({ speed: 0, accuracy: 1000, unused: 0 })
})
test('three rapid misses freeze input for two seconds', () => {
  const r = pick(pick(pick(newRound(), null), null), null)
  expect(r.frozenUntil).toBe(2000)
  expect(pick(r, 'plate')).toBe(r)
  expect(hint(r)).toBe(r)
  expect(pick(advance(r, 2000), 'plate').points).toBe(500)
})
test('each target center maps correctly from phone to zoomed desktop', () => {
  expect(items).toHaveLength(18)
  for (const w of [360, 768, 1440, 2640]) {
    const rect = { left: -110, top: 32, width: w, height: (w * height) / width }
    for (const id of items) {
      const [l, t, r, b] = targets[id][2]
      expect(l >= 0 && t >= 0 && r > l && b > t && r <= width && b <= height).toBe(true)
      const pos = center(id)
      const x = rect.left + pos.x * rect.width,
        y = rect.top + pos.y * rect.height
      expect(hitTest(items, rect, x, y)).toBe(id)
      expect(hitTest([], rect, x, y)).toBe(null)
    }
  }
})
test('replays never repeat an item within a round', () => {
  for (let i = 0; i < 1000; i++) {
    const r = newRound(true)
    expect(r.queue).toHaveLength(9)
    expect(new Set(r.queue).size).toBe(9)
  }
})
