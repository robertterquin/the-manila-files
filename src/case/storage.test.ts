import { expect, test } from 'vitest'
import {
  contentVersion,
  createEnvelope,
  detectConflict,
  idbRead,
  idbWrite,
  mergeSaves,
  parseEnvelope,
  serializeEnvelope,
} from './storage'
import {
  openAction,
  openBonus,
  openLead,
  recordBonusScore,
  solveAction,
  start,
  updateRound,
  visit,
  type FileState,
} from './investigation'
import { advance, pick } from './search'

function clear(f: FileState) {
  let round = f.round
  for (const id of round.queue) round = pick(advance(round, 15000), id)
  return updateRound({ ...f, stage: 'search' }, round)
}

test('envelopes serialize, validate legacy bare saves and reject malformed imports', () => {
  const f = clear(start('Santos', 'det-2'))
  const env = createEnvelope(f, 3)
  expect(env.revision).toBe(4)
  expect(env.contentVersion).toBe(contentVersion)
  expect(parseEnvelope(serializeEnvelope(env))).toEqual(env)

  // Bare legacy FileState JSON also imports cleanly.
  const fromBare = parseEnvelope(JSON.stringify(f))
  expect(fromBare?.file).toEqual(f)
  expect(fromBare?.revision).toBe(1)

  expect(parseEnvelope(null)).toBeNull()
  expect(parseEnvelope('{bad')).toBeNull()
  expect(parseEnvelope(JSON.stringify({ version: 1, file: { stage: 'invalid' } }))).toBeNull()
})

test('detectConflict and mergeSaves preserve highest mastery and unlocked actions across devices', () => {
  let base = { ...clear(start('Reyes', 'det-3')), stage: 'hub' as const }
  base = { ...clear(visit(base, 'cab')), stage: 'hub' as const }

  // Device A solves receipt and plays Stage 03 Differences.
  let deviceA = solveAction(openAction(base, 'receipt'), 'serial')
  deviceA = { ...recordBonusScore(openBonus(deviceA, 'differences'), 'differences', 32000), stage: 'hub' }

  // Device B unlocks Rudy log and scores higher on Terminal.
  const deviceB: FileState = {
    ...openLead(base),
    stage: 'hub',
    score: base.score + 40000,
    best: 40000,
    matched: true,
    heard: [0, 2],
  }

  const envA = createEnvelope(deviceA, 2)
  const envB = createEnvelope(deviceB, 2)
  expect(detectConflict(envA, envB)).toBe(true)
  expect(detectConflict(envA, envA)).toBe(false)

  const merged = mergeSaves(deviceA, deviceB)
  expect(merged.score).toBe(deviceB.score)
  expect(merged.best).toBe(40000)
  expect(merged.unlocked).toBe(true)
  expect(merged.matched).toBe(true)
  expect(merged.heard).toEqual([0, 2])
  expect(merged.solved).toEqual(['receipt'])
  expect(merged.bonusScores?.differences).toBe(32000)
})

test('IndexedDB helpers fail safely in Node environments without indexedDB', async () => {
  const env = createEnvelope(start('Cruz'))
  expect(await idbWrite(env)).toBe(false)
  expect(await idbRead()).toBeNull()
})
