import { expect, test } from 'vitest'
import {
  accuseTondo,
  advanceTondoRound,
  decodeTondo,
  diagnoseTondoAccusation,
  hintTondoRound,
  openTondoAction,
  pickTondoRound,
  solveTondoAction,
  startTondo,
  tondoAvailable,
  tondoCanAccuse,
  tondoEarnedStars,
  tondoPhotos,
  tondoScenes,
  tondoStars,
  updateTondoRound,
  visitTondo,
  type TondoActionId,
  type TondoScene,
  type TondoState,
} from './tondo'
import { tondoCenter, tondoRoundQueue, tondoSceneFirst, tondoSceneItems, tondoTargets } from './tondoScenes'
import { seasonMasteryStars, seasonMaxStars } from './season'
import { height, width } from './terminal'

function clearScene(f: TondoState, scene: TondoScene) {
  let next = f.stage === 'brief' ? { ...f, stage: 'search' as const } : visitTondo(f, scene, tondoSceneFirst(scene))
  expect(next.stage).toBe('search')
  while (next.stage === 'search') {
    const id = next.round.queue[0]
    next = updateTondoRound(next, pickTondoRound(next.round, id))
  }
  expect(next.stage).toBe('results')
  return { ...next, stage: 'hub' as const }
}

function solve(f: TondoState, action: TondoActionId, answer: string) {
  const opened = openTondoAction(f, action)
  expect(opened.stage).toBe('action')
  const done = solveTondoAction(opened, answer)
  expect(done.stage).toBe('hub')
  return done
}

test('Case 04 Tondo completes across all three chapters in any chapter-action order without grinding', () => {
  for (const firstCh1 of [true, false])
    for (const firstCh2 of [true, false])
      for (const firstCh3 of [true, false]) {
        let f = startTondo('Cruz', tondoSceneFirst('piergate'), 'det-4')
        expect(tondoAvailable(f, 'piergate')).toBe(true)
        expect(tondoAvailable(f, 'warehouse')).toBe(false)

        f = clearScene(f, 'piergate')
        expect(tondoAvailable(f, 'warehouse')).toBe(true)
        f = clearScene(f, 'warehouse')
        expect(tondoStars(f)).toBe(2)

        f = firstCh1
          ? solve(solve(f, 'waybill', 'forged-sticker'), 'seals', 'cdr-p01')
          : solve(solve(f, 'seals', 'cdr-p01'), 'waybill', 'forged-sticker')
        expect(tondoStars(f)).toBe(0)
        expect(tondoAvailable(f, 'carenderia')).toBe(true)

        f = clearScene(f, 'carenderia')
        expect(tondoAvailable(f, 'dockyard')).toBe(true)
        f = clearScene(f, 'dockyard')
        f = firstCh2
          ? solve(solve(f, 'cecil', 'coffee-radio'), 'apronCam', 'bong-cleared')
          : solve(solve(f, 'apronCam', 'bong-cleared'), 'cecil', 'coffee-radio')
        expect(tondoAvailable(f, 'brokerage')).toBe(true)

        f = clearScene(f, 'brokerage')
        expect(tondoAvailable(f, 'berth')).toBe(true)
        f = clearScene(f, 'berth')
        f = firstCh3
          ? solve(solve(f, 'manifest', 'clarissa-smuggled'), 'berthSync', 'plus7')
          : solve(solve(f, 'berthSync', 'plus7'), 'manifest', 'clarissa-smuggled')
        expect(tondoStars(f)).toBe(0)
        expect(tondoCanAccuse(f)).toBe(true)

        const acc = { ...f, stage: 'accuse' as const }
        expect(accuseTondo(acc, 'bong', ['forklift', 'berthSync', 'manifest'])).toBe(acc)
        expect(accuseTondo(acc, 'clarissa', ['forklift', 'berthSync'])).toBe(acc)
        const closed = accuseTondo(acc, 'clarissa', ['forklift', 'berthSync', 'manifest'])
        expect(closed.stage).toBe('ending')
        expect(closed.closed).toBe(true)
        expect(tondoEarnedStars(closed)).toBe(6)
        expect(seasonMasteryStars(null, null, null, closed)).toBe(6)
        expect(seasonMaxStars).toBe(180)
      }
})

test('Case 04 accusation diagnostics target the right exhibit and decode rejects bad saves', () => {
  expect(diagnoseTondoAccusation('bong', ['forklift', 'berthSync', 'manifest']).reopenAction).toBe(
    'apronCam',
  )
  expect(diagnoseTondoAccusation('cardo', ['forklift', 'berthSync', 'manifest']).reopenAction).toBe(
    'manifest',
  )
  expect(diagnoseTondoAccusation('clarissa', ['berthSync', 'manifest']).reopenAction).toBe(
    'apronCam',
  )
  expect(diagnoseTondoAccusation('clarissa', ['forklift', 'manifest']).reopenAction).toBe(
    'berthSync',
  )
  expect(diagnoseTondoAccusation('clarissa', ['forklift', 'berthSync']).reopenAction).toBe(
    'manifest',
  )
  expect(decodeTondo(null)).toBeNull()
  expect(decodeTondo('{invalid')).toBeNull()
})

test('all six Tondo scenes have 18 distinct valid targets inside 1672x941 and replay shuffles', () => {
  for (const scene of tondoScenes) {
    expect(tondoPhotos[scene]).toMatch(/^\.\/art\/[a-z]+\.webp$/)
    const pool = tondoSceneItems(scene)
    expect(pool).toHaveLength(18)
    expect(new Set(pool).size).toBe(18)
    for (const id of pool) {
      const [en, fil, [l, t, r, b]] = tondoTargets[id]
      expect(en.length).toBeGreaterThan(2)
      expect(fil.length).toBeGreaterThan(1)
      expect(l >= 0 && t >= 0 && r > l && b > t && r <= width && b <= height).toBe(true)
      const pt = tondoCenter(id)
      expect(pt.x > 0 && pt.x < 1 && pt.y > 0 && pt.y < 1).toBe(true)
    }
    expect(tondoRoundQueue(scene, true, () => 0.25)).toHaveLength(9)
  }

  const base = startTondo('Cruz', tondoSceneFirst('piergate')).round
  const hinted = hintTondoRound(base)
  expect(hinted.hints).toBe(2)
  expect(hinted.hintsSpent).toBe(1)
  expect(advanceTondoRound(hinted, 30000).hints).toBe(3)
})
