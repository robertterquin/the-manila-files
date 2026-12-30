import { test, expect } from 'vitest'
import { start, stars, updateRound, openLead, compare, ask, replay, decode } from './investigation'
import { advance, pick } from './search'

function clear() {
  const f = start('Santos')
  let round = f.round
  for (const id of f.round.queue) round = pick(advance(round, 15000), id)
  return updateRound({ ...f, stage: 'search' }, round)
}

test('even a slow search unlocks the log and a reload never charges twice', () => {
  const results = clear()
  expect(stars(results)).toBe(1)
  expect(updateRound(results, results.round)).toBe(results)
  const log = openLead(results)
  expect(stars(log)).toBe(0)
  const saved = decode(JSON.stringify(log))!
  expect(openLead(saved)).toEqual(log)
  expect(compare(saved, 0)).toBe(saved)
  const interview = compare(saved, 2)
  expect(interview.stage).toBe('interview')
  expect(ask(ask(interview, 1), 1).heard).toEqual([1])
  expect(stars(interview)).toBe(0)
})
test('replaying keeps the lead and the best score', () => {
  const paid = compare(openLead(clear()), 2)
  const again = replay(paid)
  expect(again.matched).toBe(true)
  expect(again.best).toBe(paid.best)
  expect(again.round.found).toHaveLength(0)
  expect(again.unlocked).toBe(true)
})
test('an interview reopens on the last reply, including a repeated question', () => {
  const interview = compare(openLead(clear()), 2)
  const first = ask(ask(interview, 0), 2)
  const reread = decode(JSON.stringify(ask(first, 0)))!
  expect(reread.heard).toEqual([2, 0])
  expect(ask(reread, 0)).toBe(reread)
  expect(stars(reread)).toBe(0)
  expect(reread.matched).toBe(true)
})
test('guest progress survives mid-round reload and malformed data fails safely', () => {
  const f = start('Santos')
  const mid = updateRound({ ...f, stage: 'search' }, pick(f.round, 'clock'))
  expect(decode(JSON.stringify(mid))).toEqual(mid)
  for (const invalid of [null, '{', '{}', JSON.stringify({ ...mid, stage: 'invalid' })])
    expect(decode(invalid)).toBeNull()
})
