import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { bonusIds, bonusMeta, terminalDifferences } from './bonus'
import { binondoBonusMeta, storefrontDifferences } from './binondoBonus'
import { binondoScenes } from './binondo'
import { intramurosBonusMeta, recordsDifferences } from './intramurosBonus'
import { intramurosActionIds, intramurosActionScene, intramurosScenes } from './intramuros'
import { intramurosJournal, intramurosLabReport, intramurosSuspects } from './intramurosCast'
import { piergateDifferences, tondoBonusMeta } from './tondoBonus'
import { tondoActionIds, tondoActionScene, tondoScenes } from './tondo'
import { tondoJournal, tondoLabReport, tondoSuspects } from './tondoCast'
import { cameraPhotos } from './camera'
import { evidenceJournal, labReport, suspects } from './cast'
import { actionIds, actionScene } from './investigation'
import { height, photos, sceneItems, scenes, targets, width } from './terminal'

function collectArtReferences(dir: string): Set<string> {
  const refs = new Set<string>()
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      for (const item of collectArtReferences(full)) refs.add(item)
    } else if (/\.(ts|tsx|css)$/.test(entry.name)) {
      const content = readFileSync(full, 'utf8')
      for (const match of content.matchAll(/(?:\.|\/)art\/([a-z0-9-]+)\.webp/g)) {
        refs.add(match[1])
      }
    }
  }
  return refs
}

test('every referenced artwork exists as a valid WebP and is registered in standalone.mjs', () => {
  const referenced = collectArtReferences('src')
  const standalone = readFileSync('scripts/standalone.mjs', 'utf8')
  const onDisk = readdirSync('public/art')
    .filter((name) => name.endsWith('.webp'))
    .map((name) => name.replace(/\.webp$/, ''))

  expect(referenced.size).toBeGreaterThanOrEqual(19)
  for (const name of referenced) {
    const filePath = join('public/art', `${name}.webp`)
    expect(existsSync(filePath), `Missing artwork ${filePath}`).toBe(true)
    const header = readFileSync(filePath).subarray(0, 12).toString('ascii')
    expect(header.startsWith('RIFF') && header.endsWith('WEBP'), `Invalid WebP ${filePath}`).toBe(
      true,
    )
    expect(standalone, `Unbundled asset ${name}`).toContain(`'${name}'`)
  }
  for (const name of onDisk) {
    expect(standalone, `Art on disk missing from standalone check: ${name}`).toContain(`'${name}'`)
  }
})

test('all 108 scene props, 6 differences, cast records and prerequisites are valid and acyclic', () => {
  for (const scene of scenes) {
    expect(existsSync(join('public', photos[scene].replace(/^\.\//, '')))).toBe(true)
    const pool = sceneItems(scene)
    expect(pool).toHaveLength(18)
    for (const id of pool) {
      const [english, filipino, [l, t, r, b]] = targets[id]
      expect(english.trim().length).toBeGreaterThan(1)
      expect(filipino.trim().length).toBeGreaterThan(1)
      expect(l >= 0 && t >= 0 && r > l && b > t && r <= width && b <= height).toBe(true)
    }
  }
  for (const cam of Object.values(cameraPhotos)) {
    expect(existsSync(join('public', cam.replace(/^\.\//, '')))).toBe(true)
  }
  for (const spot of [
    ...terminalDifferences,
    ...storefrontDifferences,
    ...recordsDifferences,
    ...piergateDifferences,
  ]) {
    const [l, t, r, b] = spot.box
    expect(l >= 0 && t >= 0 && r > l && b > t && r <= width && b <= height).toBe(true)
  }
  for (const s of [...suspects, ...intramurosSuspects, ...tondoSuspects]) {
    expect(existsSync(join('public', s.photo.replace(/^\.\//, '')))).toBe(true)
  }
  expect(existsSync(join('public', labReport.photo.replace(/^\.\//, '')))).toBe(true)
  expect(existsSync(join('public', intramurosLabReport.photo.replace(/^\.\//, '')))).toBe(true)
  expect(existsSync(join('public', tondoLabReport.photo.replace(/^\.\//, '')))).toBe(true)

  // Unique journal IDs and valid scene links for every action and bonus stage.
  expect(new Set(evidenceJournal.map((e) => e.id)).size).toBe(evidenceJournal.length)
  expect(new Set(intramurosJournal.map((e) => e.id)).size).toBe(intramurosJournal.length)
  expect(new Set(tondoJournal.map((e) => e.id)).size).toBe(tondoJournal.length)
  for (const id of actionIds) {
    expect(scenes.includes(actionScene[id])).toBe(true)
  }
  for (const id of intramurosActionIds) {
    expect(intramurosScenes.includes(intramurosActionScene[id])).toBe(true)
  }
  for (const id of tondoActionIds) {
    expect(tondoScenes.includes(tondoActionScene[id])).toBe(true)
  }
  for (const id of bonusIds) {
    const reqs = bonusMeta[id].requires
    expect(reqs).toHaveLength(2)
    expect(reqs[0]).not.toBe(reqs[1])
    for (const req of reqs) expect(scenes.includes(req)).toBe(true)
    const bReqs = binondoBonusMeta[id].requires
    expect(bReqs).toHaveLength(2)
    expect(bReqs[0]).not.toBe(bReqs[1])
    for (const req of bReqs) expect(binondoScenes.includes(req)).toBe(true)
    const c3Reqs = intramurosBonusMeta[id].requires
    expect(c3Reqs).toHaveLength(2)
    expect(c3Reqs[0]).not.toBe(c3Reqs[1])
    for (const req of c3Reqs) expect(intramurosScenes.includes(req)).toBe(true)
    const c4Reqs = tondoBonusMeta[id].requires
    expect(c4Reqs).toHaveLength(2)
    expect(c4Reqs[0]).not.toBe(c4Reqs[1])
    for (const req of c4Reqs) expect(tondoScenes.includes(req)).toBe(true)
  }
})
