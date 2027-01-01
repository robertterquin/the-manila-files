import { expect, test } from 'vitest'
import {
  accuseIntramuros,
  advanceIntramurosRound,
  decodeIntramuros,
  diagnoseIntramurosAccusation,
  intramurosAvailable,
  intramurosCanAccuse,
  intramurosEarnedStars,
  intramurosScenes,
  intramurosStars,
  openIntramurosAction,
  pickIntramurosRound,
  solveIntramurosAction,
  startIntramuros,
  updateIntramurosRound,
  visitIntramuros,
  type IntramurosActionId,
  type IntramurosState,
} from './intramuros'
import {
  intramurosCenter,
  intramurosHitTest,
  intramurosRoundQueue,
  intramurosSceneFirst,
  intramurosSceneItems,
  intramurosTargets,
} from './intramurosScenes'
import { seasonMasteryStars, seasonMaxStars } from './season'
import { height, width } from './terminal'

const dummyQueue = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']

function clearScene(f: IntramurosState): IntramurosState {
  let round = f.round
  for (const id of round.queue)
    round = pickIntramurosRound(advanceIntramurosRound(round, 15000), id)
  return { ...updateIntramurosRound({ ...f, stage: 'search' }, round), stage: 'hub' }
}

function solve(f: IntramurosState, id: IntramurosActionId, answer: string): IntramurosState {
  const opened = openIntramurosAction(f, id)
  expect(intramurosStars(opened)).toBe(intramurosStars(f) - 1)
  expect(solveIntramurosAction(opened, 'wrong')).toBe(opened)
  const solved = solveIntramurosAction(opened, answer)
  expect(decodeIntramuros(JSON.stringify(solved))).toEqual(solved)
  // Reopening a paid exhibit never charges a second star.
  const review = openIntramurosAction(solved, id)
  expect(intramurosStars(review)).toBe(intramurosStars(solved))
  return solved
}

test('Case 03 Intramuros reaches the ending across all eight chapter action orders with zero grind', () => {
  for (const firstCh1 of [true, false])
    for (const firstCh2 of [true, false])
      for (const firstCh3 of [true, false]) {
        let f = clearScene(startIntramuros('Cruz', dummyQueue, 'det-3'))
        expect(intramurosAvailable(f, 'kapehan')).toBe(false)
        if (firstCh1) f = solve(f, 'seal', 'phantom-seal')
        f = clearScene(visitIntramuros(f, 'press', dummyQueue))
        f = solve(f, 'strip', 'rn-die09')
        if (!firstCh1) f = solve(f, 'seal', 'phantom-seal')
        expect(intramurosStars(f)).toBe(0)

        f = clearScene(visitIntramuros(f, 'kapehan', dummyQueue))
        if (firstCh2) f = solve(f, 'rosa', 'barako-sedan')
        f = clearScene(visitIntramuros(f, 'courtyard', dummyQueue))
        f = solve(f, 'courtyardCam', 'tomas-left')
        if (!firstCh2) f = solve(f, 'rosa', 'barako-sedan')
        expect(intramurosStars(f)).toBe(0)

        f = clearScene(visitIntramuros(f, 'chambers', dummyQueue))
        expect(openIntramurosAction(f, 'registry')).toBe(f)
        f = clearScene(visitIntramuros(f, 'vault', dummyQueue))
        f = firstCh3
          ? solve(solve(f, 'registry', 'rafael-skimmed'), 'vaultSync', 'plus5')
          : solve(solve(f, 'vaultSync', 'plus5'), 'registry', 'rafael-skimmed')
        expect(intramurosStars(f)).toBe(0)
        expect(intramurosCanAccuse(f)).toBe(true)

        const acc = { ...f, stage: 'accuse' as const }
        expect(accuseIntramuros(acc, 'tomas', ['printer', 'vaultSync', 'registry'])).toBe(acc)
        expect(accuseIntramuros(acc, 'rafael', ['printer', 'vaultSync'])).toBe(acc)
        const closed = accuseIntramuros(acc, 'rafael', ['printer', 'vaultSync', 'registry'])
        expect(closed.stage).toBe('ending')
        expect(closed.closed).toBe(true)
        expect(intramurosEarnedStars(closed)).toBe(6)
        expect(seasonMasteryStars(null, null, closed)).toBe(6)
        expect(seasonMaxStars).toBe(135)
      }
})

test('Case 03 accusation diagnostics target the right exhibit and decode rejects bad saves', () => {
  expect(diagnoseIntramurosAccusation('tomas', ['printer', 'vaultSync', 'registry']).reopenAction).toBe(
    'courtyardCam',
  )
  expect(diagnoseIntramurosAccusation('nora', ['printer', 'vaultSync', 'registry']).reopenAction).toBe(
    'registry',
  )
  expect(diagnoseIntramurosAccusation('rafael', ['vaultSync', 'registry']).reopenAction).toBe(
    'courtyardCam',
  )
  expect(diagnoseIntramurosAccusation('rafael', ['printer', 'registry']).reopenAction).toBe(
    'vaultSync',
  )
  expect(diagnoseIntramurosAccusation('rafael', ['printer', 'vaultSync']).reopenAction).toBe(
    'registry',
  )
  expect(decodeIntramuros(null)).toBeNull()
  expect(decodeIntramuros('{invalid')).toBeNull()
})

test('all six Intramuros scenes have 18 distinct valid targets inside 1672x941', () => {
  const rect = { left: 0, top: 0, width, height }
  for (const scene of intramurosScenes) {
    const pool = intramurosSceneItems(scene)
    expect(pool).toHaveLength(18)
    expect(intramurosSceneFirst(scene)).toHaveLength(9)
    for (const id of pool) {
      const [l, t, r, b] = intramurosTargets[id][2]
      expect(l >= 0 && t >= 0 && r > l && b > t && r <= width && b <= height).toBe(true)
      const pt = intramurosCenter(id)
      expect(intramurosHitTest(pool, rect, pt.x * width, pt.y * height), `${scene}:${id}`).toBe(id)
    }
    const replay = intramurosRoundQueue(scene, true)
    expect(new Set(replay).size).toBe(9)
  }
})
