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
  setTessInterview,
  askMigs,
  askGarage,
  togglePin,
  markLabReviewed,
  setEpilogueStep,
  reopenForReview,
  abandonSearch,
  type FileState,
  type ActionId,
} from './investigation'
import { diagnoseAccusation, openCaseNote, suspects } from './cast'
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

test('full cast, Tess branching, pinning, Lab review, accusation diagnostics and epilogue persist safely', () => {
  expect(suspects.map((s) => s.name)).toEqual([
    'Rudy Santos',
    'Migs Rivera',
    'Cora Lim',
    'Ben Flores',
    'Luz Ramos',
  ])
  let f = checked(start('Reyes', 'det-2'))
  expect(openCaseNote(f).question).toContain('TVN 642')
  f = board(clear(f))
  f = rudy(f)
  f = board(clear(visit(f, 'cab')))
  f = solve(f, 'receipt', 'serial')
  f = board(clear(visit(f, 'counter')))
  f = checked(setTessInterview(f, { route: 'who', heard: 0 }))
  f = checked(setTessInterview(f, { route: 'when', tone: 'pressed', heard: 1 }))
  expect(f.tessRoute).toBe('who')
  expect(f.tessTone).toBe('pressed')
  f = checked(setTessInterview(f, { tone: 'respectful', heard: 2 }))
  f = solve(f, 'tess', 'broth')
  f = board(clear(visit(f, 'shelf')))
  f = checked(askMigs(askMigs(f, 0), 3))
  expect(f.migsHeard).toEqual([0, 3])
  f = solve(f, 'street', 'migs')
  f = checked(togglePin(f, 'obs-migs'))
  expect(f.pinned).toEqual(['obs-migs'])
  expect(togglePin(f, 'obs-migs').pinned).toEqual([])
  f = board(clear(visit(f, 'garage')))
  const midRound = visit(f, 'office')
  expect(checked(abandonSearch(midRound)).stage).toBe('hub')
  f = board(clear(visit(f, 'office')))
  f = checked(askGarage(askGarage(f, 'ben-job'), 'luz-access'))
  expect(f.garageHeard).toEqual(['ben-job', 'luz-access'])
  f = solve(f, 'charges', 'duplicate')
  expect(markLabReviewed(f)).toBe(f)
  f = solve(f, 'sync', 'minus4')
  f = checked(markLabReviewed(f))
  expect(f.labReviewed).toBe(true)

  const migsDiag = diagnoseAccusation('migs', ['fare', 'identity', 'motive'])
  expect(migsDiag.liaTaglish).toContain('Pagbalik ng jeep')
  expect(migsDiag.reopenAction).toBe('street')
  const reopened = checked(reopenForReview({ ...f, stage: 'accuse' }, migsDiag.reopenAction))
  expect(reopened.stage).toBe('action')
  expect(reopened.action).toBe('street')
  expect(stars(reopened)).toBe(stars(f))

  expect(diagnoseAccusation('cora', ['identity', 'motive']).reopenAction).toBe('street')
  expect(diagnoseAccusation('cora', ['fare', 'motive']).reopenAction).toBe('sync')
  expect(diagnoseAccusation('cora', ['fare', 'identity']).reopenAction).toBe('charges')

  let closed = checked(accuse({ ...f, stage: 'accuse' }, 'cora', ['fare', 'identity', 'motive']))
  closed = checked(setEpilogueStep(closed, 2))
  expect(closed.epilogueStep).toBe(2)
  expect(openCaseNote(closed).nextStep).toContain('Binondo')

  expect(decode(JSON.stringify({ ...closed, portrait: 'bad' }))).toBeNull()
  expect(decode(JSON.stringify({ ...closed, tessRoute: 'bad' }))).toBeNull()
  expect(decode(JSON.stringify({ ...closed, epilogueStep: 9 }))).toBeNull()
})
