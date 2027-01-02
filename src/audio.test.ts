import { expect, test, vi } from 'vitest'
import {
  ambienceCueFor,
  ambienceCues,
  clampVolume,
  sceneAmbience,
  setMasterAudio,
  sound,
  stopAmbience,
  syncAmbience,
} from './audio'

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
  expect(ambienceCueFor('street', 'tondo')).toContain('Pier 14')
  expect(ambienceCueFor('street', 'binondo')).toContain('Binondo')
  expect(ambienceCueFor('street', 'intramuros')).toContain('Intramuros')
})

test('volume clamping, master mute gating, and audio calls fail safely without AudioContext', () => {
  expect(clampVolume(-0.5)).toBe(0)
  expect(clampVolume(1.8)).toBe(1)
  expect(clampVolume(Number.NaN)).toBe(0)
  expect(clampVolume(0.45)).toBe(0.45)

  const ctorSpy = vi.fn()
  vi.stubGlobal('AudioContext', ctorSpy)
  try {
    setMasterAudio(false, 0.8)
    sound('paper', true, 0.55)
    setMasterAudio(true, 0)
    sound('paper', true, 0.55)
    expect(ctorSpy).not.toHaveBeenCalled()
  } finally {
    setMasterAudio(true, 1)
    vi.unstubAllGlobals()
  }

  expect(() => sound('click', true, 0.8)).not.toThrow()
  expect(() => sound('find', true, 0.8, 4)).not.toThrow()
  expect(() => sound('paper', true, 0.8)).not.toThrow()
  expect(() => sound('shutter', true, 0.8)).not.toThrow()
  expect(() => sound('star', true, 0.8)).not.toThrow()
  expect(() => syncAmbience('street', true, 0.5)).not.toThrow()
  expect(() => stopAmbience()).not.toThrow()
})
