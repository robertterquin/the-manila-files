import { expect, test } from 'vitest'
import { ambienceCues, clampVolume, sceneAmbience, sound, stopAmbience, syncAmbience } from './audio'

test('scene ambience maps all chapters and bonus stages with readable audio cues', () => {
  expect(sceneAmbience('search', 'terminal')).toBe('street')
  expect(sceneAmbience('search', 'cab')).toBe('street')
  expect(sceneAmbience('search', 'counter')).toBe('diner')
  expect(sceneAmbience('search', 'shelf')).toBe('diner')
  expect(sceneAmbience('search', 'garage')).toBe('garage')
  expect(sceneAmbience('search', 'office')).toBe('garage')
  expect(sceneAmbience('bonus', 'terminal', 'differences')).toBe('street')
  expect(sceneAmbience('bonus', 'terminal', 'reconstruction')).toBe('diner')
  expect(sceneAmbience('bonus', 'terminal', 'timeAttack')).toBe('garage')

  expect(ambienceCues.street.length).toBeGreaterThan(10)
  expect(ambienceCues.diner.length).toBeGreaterThan(10)
  expect(ambienceCues.garage.length).toBeGreaterThan(10)
  expect(ambienceCues.silent).toBe('')
})

test('volume clamping and audio calls fail safely without AudioContext', () => {
  expect(clampVolume(-0.5)).toBe(0)
  expect(clampVolume(1.8)).toBe(1)
  expect(clampVolume(Number.NaN)).toBe(0)
  expect(clampVolume(0.45)).toBe(0.45)

  expect(() => sound('click', true, 0.8)).not.toThrow()
  expect(() => sound('find', true, 0.8, 4)).not.toThrow()
  expect(() => sound('paper', true, 0.8)).not.toThrow()
  expect(() => sound('shutter', true, 0.8)).not.toThrow()
  expect(() => sound('star', true, 0.8)).not.toThrow()
  expect(() => syncAmbience('street', true, 0.5)).not.toThrow()
  expect(() => stopAmbience()).not.toThrow()
})
