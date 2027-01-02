import { expect, test } from 'vitest'
import {
  accuseBinondo,
  advanceBinondoRound,
  binondoAvailable,
  binondoCanAccuse,
  binondoEarnedStars,
  binondoStars,
  decodeBinondo,
  diagnoseBinondoAccusation,
  openBinondoAction,
  pickBinondoRound,
  solveBinondoAction,
  startBinondo,
  updateBinondoRound,
  visitBinondo,
  type BinondoActionId,
  type BinondoState,
} from './binondo'
import { seasonMasteryStars, seasonMaxStars } from './season'

const dummyQueue = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']

function clearScene(f: BinondoState): BinondoState {
  let round = f.round
  for (const id of round.queue) round = pickBinondoRound(advanceBinondoRound(round, 15000), id)
  return { ...updateBinondoRound({ ...f, stage: 'search' }, round), stage: 'hub' }
}

function solve(f: BinondoState, id: BinondoActionId, answer: string): BinondoState {
  const opened = openBinondoAction(f, id)
  expect(binondoStars(opened)).toBe(binondoStars(f) - 1)
  expect(solveBinondoAction(opened, 'wrong')).toBe(opened)
  const solved = solveBinondoAction(opened, answer)
  expect(decodeBinondo(JSON.stringify(solved))).toEqual(solved)
  // Reopening never charges a second star.
  const review = openBinondoAction(solved, id)
  expect(binondoStars(review)).toBe(binondoStars(solved))
  return solved
}

test('Case 02 Binondo reaches the ending across all eight chapter action orders with zero grind', () => {
  for (const firstCh1 of [true, false])
    for (const firstCh2 of [true, false])
      for (const firstCh3 of [true, false]) {
        let f = clearScene(startBinondo('Cruz', dummyQueue, 'det-2'))
        expect(binondoAvailable(f, 'teahouse')).toBe(false)
        if (firstCh1) f = solve(f, 'audit', 'duplicate-invoice')
        f = clearScene(visitBinondo(f, 'stockroom', dummyQueue))
        f = solve(f, 'stub', 'dock3-mc')
        if (!firstCh1) f = solve(f, 'audit', 'duplicate-invoice')
        expect(binondoStars(f)).toBe(0)

        f = clearScene(visitBinondo(f, 'teahouse', dummyQueue))
        if (firstCh2) f = solve(f, 'sally', 'khaki-vest')
        f = clearScene(visitBinondo(f, 'alley', dummyQueue))
        f = solve(f, 'delivery', 'jun-left')
        if (!firstCh2) f = solve(f, 'sally', 'khaki-vest')
        expect(binondoStars(f)).toBe(0)

        f = clearScene(visitBinondo(f, 'annex', dummyQueue))
        expect(openBinondoAction(f, 'books')).toBe(f)
        f = clearScene(visitBinondo(f, 'counting', dummyQueue))
        f = firstCh3
          ? solve(solve(f, 'books', 'marco-skimmed'), 'alleySync', 'minus6')
          : solve(solve(f, 'alleySync', 'minus6'), 'books', 'marco-skimmed')
        expect(binondoStars(f)).toBe(0)
        expect(binondoCanAccuse(f)).toBe(true)

        const acc = { ...f, stage: 'accuse' as const }
        expect(accuseBinondo(acc, 'jun', ['courier', 'keySync', 'ledger'])).toBe(acc)
        expect(accuseBinondo(acc, 'marco', ['courier', 'keySync'])).toBe(acc)
        const closed = accuseBinondo(acc, 'marco', ['courier', 'keySync', 'ledger'])
        expect(closed.stage).toBe('ending')
        expect(closed.closed).toBe(true)
        expect(binondoEarnedStars(closed)).toBe(6)
        expect(seasonMasteryStars(null, closed)).toBe(6)
        expect(seasonMaxStars).toBe(180)
      }
})

test('Case 02 accusation diagnostics target the right exhibit and decode rejects bad saves', () => {
  expect(diagnoseBinondoAccusation('jun', ['courier', 'keySync', 'ledger']).reopenAction).toBe(
    'delivery',
  )
  expect(diagnoseBinondoAccusation('victor', ['courier', 'keySync', 'ledger']).reopenAction).toBe(
    'books',
  )
  expect(diagnoseBinondoAccusation('marco', ['keySync', 'ledger']).reopenAction).toBe('delivery')
  expect(diagnoseBinondoAccusation('marco', ['courier', 'ledger']).reopenAction).toBe('alleySync')
  expect(diagnoseBinondoAccusation('marco', ['courier', 'keySync']).reopenAction).toBe('books')
  expect(decodeBinondo(null)).toBeNull()
  expect(decodeBinondo('{invalid')).toBeNull()

  const base = startBinondo('Cruz', dummyQueue)
  // Reject duplicate paid entries, locked bonus stages, empty search queues, and NaN scores.
  expect(decodeBinondo(JSON.stringify({ ...base, paid: ['audit', 'audit'] }))).toBeNull()
  expect(
    decodeBinondo(JSON.stringify({ ...base, stage: 'bonus', bonusStage: 'differences' })),
  ).toBeNull()
  expect(
    decodeBinondo(JSON.stringify({ ...base, stage: 'search', round: { ...base.round, queue: [] } })),
  ).toBeNull()
  expect(
    decodeBinondo(JSON.stringify({ ...base, sceneScores: { storefront: -10 } })),
  ).toBeNull()
})

import {
  binondoCenter,
  binondoHitTest,
  binondoRoundQueue,
  binondoSceneFirst,
  binondoSceneItems,
  binondoTargets,
} from './binondoScenes'
import { binondoScenes } from './binondo'
import { height, width } from './terminal'

test('all six Binondo scenes have 18 distinct valid targets inside 1672x941', () => {
  const rect = { left: 0, top: 0, width, height }
  for (const scene of binondoScenes) {
    const pool = binondoSceneItems(scene)
    expect(pool).toHaveLength(18)
    expect(binondoSceneFirst(scene)).toHaveLength(9)
    for (const id of pool) {
      const [l, t, r, b] = binondoTargets[id][2]
      expect(l >= 0 && t >= 0 && r > l && b > t && r <= width && b <= height).toBe(true)
      const pt = binondoCenter(id)
      expect(binondoHitTest(pool, rect, pt.x * width, pt.y * height), `${scene}:${id}`).toBe(id)
    }
    const replay = binondoRoundQueue(scene, true)
    expect(new Set(replay).size).toBe(9)
  }
})
