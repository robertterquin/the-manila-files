import { describe, expect, test } from 'vitest'
import {
  abandonBinondoSearch,
  startBinondo,
  visitBinondo,
  type BinondoState,
} from './binondo'
import {
  abandonIntramurosSearch,
  startIntramuros,
  visitIntramuros,
  type IntramurosState,
} from './intramuros'
import { abandonTondoSearch, startTondo, visitTondo, type TondoState } from './tondo'
import { start } from './investigation'
import {
  mergeBinondoSaves,
  mergeChallenges,
  mergeIntramurosSaves,
  mergeTondoSaves,
  sanitizeChallenges,
} from './multiMerge'
import {
  createEnvelope,
  detectConflict,
  mergeEnvelopes,
  parseEnvelope,
  serializeEnvelope,
} from './storage'

const q = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']

describe('Multi-case Season 01 merge & abandon guards', () => {
  test('mergeBinondoSaves and mergeIntramurosSaves keep highest scores and union solved actions', () => {
    const bA: BinondoState = {
      ...startBinondo('Cruz', q),
      stage: 'hub',
      sceneScores: { storefront: 50000, stockroom: 25000 },
      sceneBest: { storefront: 50000, stockroom: 25000 },
      bonusScores: { differences: 30000 },
      paid: ['audit'],
      solved: ['audit'],
      victorHeard: [0],
    }
    const bB: BinondoState = {
      ...startBinondo('Cruz', q),
      stage: 'hub',
      sceneScores: { storefront: 25000, stockroom: 90000 },
      sceneBest: { storefront: 25000, stockroom: 45000 },
      paid: ['stub'],
      solved: ['stub'],
      victorHeard: [1],
      labReviewed: true,
    }
    const mergedB = mergeBinondoSaves(bA, bB)!
    expect(mergedB.sceneScores.storefront).toBe(50000)
    expect(mergedB.sceneScores.stockroom).toBe(90000)
    expect(mergedB.bonusScores?.differences).toBe(30000)
    expect(mergedB.solved).toEqual(expect.arrayContaining(['audit', 'stub']))
    expect(mergedB.victorHeard).toEqual([0, 1])
    expect(mergedB.labReviewed).toBe(true)

    const iA: IntramurosState = {
      ...startIntramuros('Cruz', q),
      stage: 'hub',
      sceneScores: { records: 60000, press: 25000 },
      paid: ['seal'],
      solved: ['seal'],
      noraHeard: [0],
    }
    const iB: IntramurosState = {
      ...startIntramuros('Cruz', q),
      stage: 'hub',
      sceneScores: { records: 25000, press: 80000 },
      bonusScores: { reconstruction: 35000 },
      paid: ['strip'],
      solved: ['strip'],
      noraHeard: [1],
    }
    const mergedI = mergeIntramurosSaves(iA, iB)!
    expect(mergedI.sceneScores.records).toBe(60000)
    expect(mergedI.sceneScores.press).toBe(80000)
    expect(mergedI.bonusScores?.reconstruction).toBe(35000)
    expect(mergedI.solved).toEqual(expect.arrayContaining(['seal', 'strip']))
    expect(mergedI.noraHeard).toEqual([0, 1])

    const tA: TondoState = {
      ...startTondo('Cruz', q),
      stage: 'hub',
      sceneScores: { piergate: 70000, warehouse: 25000 },
      paid: ['waybill'],
      solved: ['waybill'],
      cardoHeard: [0],
    }
    const tB: TondoState = {
      ...startTondo('Cruz', q),
      stage: 'hub',
      sceneScores: { piergate: 25000, warehouse: 85000 },
      bonusScores: { timeAttack: 40000 },
      paid: ['seals'],
      solved: ['seals'],
      cardoHeard: [1],
    }
    const mergedT = mergeTondoSaves(tA, tB)!
    expect(mergedT.sceneScores.piergate).toBe(70000)
    expect(mergedT.sceneScores.warehouse).toBe(85000)
    expect(mergedT.bonusScores?.timeAttack).toBe(40000)
    expect(mergedT.solved).toEqual(expect.arrayContaining(['waybill', 'seals']))
    expect(mergedT.cardoHeard).toEqual([0, 1])
  })

  test('SaveEnvelope serializes, detects conflicts, and merges Case 01-03 + Challenge ribbons', () => {
    const file = start('Santos', 'det-2')
    const c2: BinondoState = {
      ...startBinondo('Santos', q, 'det-2'),
      stage: 'hub',
      sceneScores: { storefront: 35000 },
    }
    const c3: IntramurosState = {
      ...startIntramuros('Santos', q, 'det-2'),
      stage: 'hub',
      sceneScores: { records: 40000 },
    }
    const c4: TondoState = {
      ...startTondo('Santos', q, 'det-2'),
      stage: 'hub',
      sceneScores: { piergate: 45000 },
    }

    const envA = createEnvelope(file, 1, {
      case2: c2,
      challenges: { 'quiapo:terminal': ['clean-sweep'] },
    })
    const envB = createEnvelope(file, 2, {
      case3: c3,
      case4: c4,
      challenges: {
        'quiapo:terminal': ['no-hints'],
        'intramuros:records': ['night-shift'],
        'tondo:piergate': ['clean-sweep'],
      },
    })

    expect(parseEnvelope(serializeEnvelope(envA))).toEqual(envA)
    expect(detectConflict(envA, envB)).toBe(true)

    const merged = mergeEnvelopes(envA, envB)
    expect(merged.revision).toBe(4)
    expect(merged.case2?.sceneScores.storefront).toBe(35000)
    expect(merged.case3?.sceneScores.records).toBe(40000)
    expect(merged.case4?.sceneScores.piergate).toBe(45000)
    expect(merged.challenges?.['quiapo:terminal']).toEqual(
      expect.arrayContaining(['clean-sweep', 'no-hints']),
    )
    expect(merged.challenges?.['intramuros:records']).toEqual(['night-shift'])
    expect(sanitizeChallenges({ bad: ['not-real'], 'binondo:alley': ['clean-sweep', 'clean-sweep'] })).toEqual({
      'binondo:alley': ['clean-sweep'],
    })
    expect(mergeChallenges({ a: ['clean-sweep'] }, { a: ['no-hints'] })).toEqual({
      a: ['clean-sweep', 'no-hints'],
    })
  })

  test('abandonBinondoSearch and abandonIntramurosSearch guard first-time searches and exit replays safely', () => {
    const freshB = { ...startBinondo('Cruz', q), stage: 'search' as const }
    expect(abandonBinondoSearch(freshB)).toBe(freshB)

    const replayB = visitBinondo(
      { ...freshB, stage: 'hub', sceneScores: { storefront: 25000 } },
      'stockroom',
      q,
    )
    expect(replayB.stage).toBe('search')
    expect(abandonBinondoSearch(replayB).stage).toBe('hub')

    const freshI = { ...startIntramuros('Cruz', q), stage: 'search' as const }
    expect(abandonIntramurosSearch(freshI)).toBe(freshI)

    const replayI = visitIntramuros(
      { ...freshI, stage: 'hub', sceneScores: { records: 25000 } },
      'press',
      q,
    )
    expect(replayI.stage).toBe('search')
    expect(abandonIntramurosSearch(replayI).stage).toBe('hub')

    const freshT = { ...startTondo('Cruz', q), stage: 'search' as const }
    expect(abandonTondoSearch(freshT)).toBe(freshT)

    const replayT = visitTondo(
      { ...freshT, stage: 'hub', sceneScores: { piergate: 25000 } },
      'warehouse',
      q,
    )
    expect(replayT.stage).toBe('search')
    expect(abandonTondoSearch(replayT).stage).toBe('hub')
  })
})
