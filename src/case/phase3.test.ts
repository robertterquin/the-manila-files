import { expect, test } from 'vitest'
import {
  start,
  updateRound,
  visit,
  stars,
  openLead,
  compare,
  ask,
  openAction,
  solveAction,
  canAccuse,
  accuse,
  decode,
  available,
  type FileState,
  type ActionId,
} from './investigation'
import { advance, pick, newRound } from './search'
import { center, hitTest, sceneItems, sceneFirst, scenes, targets, width, height } from './terminal'

function checked(f: FileState) {
  expect(decode(JSON.stringify(f))).toEqual(f)
  return f
}
function clear(f: FileState) {
  let round = f.round
  for (const id of round.queue) round = pick(advance(round, 15000), id)
  return checked(updateRound({ ...f, stage: 'search' }, round))
}
const board = (f: FileState): FileState => ({ ...f, stage: 'hub' })
function solve(f: FileState, id: ActionId, answer: string) {
  const opened = checked(openAction(board(f), id))
  expect(stars(opened)).toBe(stars(f) - 1)
  expect(solveAction(opened, 'wrong')).toBe(opened)
  const done = checked(solveAction(opened, answer))
  const again = checked(openAction(done, id))
  expect(stars(again)).toBe(stars(done))
  return checked(solveAction(again, answer))
}
function rudy(f: FileState) {
  const log = checked(openLead(board(f)))
  expect(stars(log)).toBe(stars(f) - 1)
  const interview = checked(ask(compare(log, 2), 2))
  return board(interview)
}
test('both orders of each chapter use exactly six first stars and preserve all paid evidence', () => {
  for (const firstRudy of [true, false])
    for (const firstTess of [true, false])
      for (const firstCharges of [true, false]) {
        let f = board(clear(start('Cruz')))
        expect(available(f, 'counter')).toBe(false)
        if (firstRudy) f = rudy(f)
        f = board(clear(visit(f, 'cab')))
        f = solve(f, 'receipt', 'serial')
        if (!firstRudy) f = rudy(f)
        expect(stars(f)).toBe(0)
        f = board(clear(visit(f, 'counter')))
        if (firstTess) f = solve(f, 'tess', 'broth')
        f = board(clear(visit(f, 'shelf')))
        f = solve(f, 'street', 'migs')
        if (!firstTess) f = solve(f, 'tess', 'broth')
        expect(stars(f)).toBe(0)
        f = board(clear(visit(f, 'garage')))
        expect(openAction(f, 'charges')).toBe(f)
        f = board(clear(visit(f, 'office')))
        f = firstCharges
          ? solve(solve(f, 'charges', 'duplicate'), 'sync', 'minus4')
          : solve(solve(f, 'sync', 'minus4'), 'charges', 'duplicate')
        expect(stars(f)).toBe(0)
        expect(canAccuse(f)).toBe(true)
        const assessment = checked({ ...f, stage: 'accuse' })
        expect(accuse(assessment, 'migs', ['fare', 'identity', 'motive'])).toBe(assessment)
        expect(accuse(assessment, 'cora', ['identity'])).toBe(assessment)
        expect(accuse(assessment, 'cora', ['fare', 'identity', 'motive', 'log'])).toBe(assessment)
        expect(accuse(assessment, 'cora', ['fare', 'identity', 'log'])).toBe(assessment)
        expect(checked(accuse(assessment, 'cora', ['fare', 'identity', 'motive'])).stage).toBe(
          'ending',
        )
      }
})
test('all six scenes have separate valid photograph coordinates and replay pools', () => {
  const rect = { left: -100, top: 0, width, height }
  for (const scene of scenes) {
    const pool = sceneItems(scene)
    expect(pool).toHaveLength(18)
    expect(sceneFirst(scene)).toHaveLength(9)
    for (const id of pool) {
      const [l, t, r, b] = targets[id][2]
      expect(l >= 0 && t >= 0 && r > l && b > t && r <= width && b <= height).toBe(true)
      const p = center(id)
      expect(hitTest(pool, rect, rect.left + p.x * width, p.y * height)).toBe(id)
    }
    const replay = newRound(true, Math.random, scene)
    expect(new Set(replay.queue).size).toBe(9)
    expect(replay.queue.every((id) => pool.includes(id))).toBe(true)
  }
})
