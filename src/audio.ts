// Procedural Manila ambient soundscapes, sparse noir motifs, and tactile SFX.
// Created lazily on user interaction so offline bundles and headless browsers never block.

export type SfxKind = 'click' | 'find' | 'miss' | 'paper' | 'shutter' | 'star'
export type AmbienceScene = 'street' | 'diner' | 'garage' | 'silent'

export const ambienceCues: Record<AmbienceScene, string> = {
  street: 'Distant Quiapo traffic, damp curb air, and sparse noir piano',
  diner: 'Ticking wall fan, soft porcelain clinks, and quiet carinderia murmur',
  garage: 'Quiet concrete garage hum, steady wall clock, and distant street traffic',
  silent: '',
}

const districtStreetCues: Record<string, string> = {
  quiapo: 'Distant Quiapo traffic, damp curb air, and sparse noir piano',
  binondo: 'Rainy Binondo lantern alley, estero hum, and sparse noir piano',
  intramuros: 'Quiet Intramuros cobblestones, plaza breeze, and sparse noir piano',
  tondo: 'Pier 14 harbor tide, distant foghorn, and sparse noir piano',
}

export function ambienceCueFor(scene: AmbienceScene, district?: string): string {
  if (scene === 'street' && district && districtStreetCues[district]) {
    return districtStreetCues[district]
  }
  return ambienceCues[scene]
}

export function sceneAmbience(stage: string, scene?: string, bonusStage?: string): AmbienceScene {
  if (stage === 'bonus') {
    if (bonusStage === 'reconstruction') return 'diner'
    if (bonusStage === 'timeAttack') return 'garage'
    return 'street'
  }
  if (
    scene === 'counter' ||
    scene === 'shelf' ||
    scene === 'teahouse' ||
    scene === 'kapehan' ||
    scene === 'carenderia'
  )
    return 'diner'
  if (
    scene === 'garage' ||
    scene === 'office' ||
    scene === 'stockroom' ||
    scene === 'annex' ||
    scene === 'counting' ||
    scene === 'records' ||
    scene === 'press' ||
    scene === 'chambers' ||
    scene === 'vault' ||
    scene === 'warehouse' ||
    scene === 'brokerage' ||
    scene === 'berth'
  )
    return 'garage'
  return 'street'
}

export function clampVolume(value: number) {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(1, value))
}

let ctx: AudioContext | undefined
let noiseBuffer: AudioBuffer | undefined
let bedSource: AudioBufferSourceNode | undefined
let bedFilter: BiquadFilterNode | undefined
let bedGain: GainNode | undefined
let motifTimer: number | undefined
let tickTimer: number | undefined
let activeScene: AmbienceScene = 'silent'
let activeMusicVol = 0
let masterEnabled = true
let masterSfxVol = 1
let visibilityHooked = false

export function setMasterAudio(enabled: boolean, sfxVolume: number) {
  masterEnabled = Boolean(enabled)
  masterSfxVol = clampVolume(sfxVolume)
}

function resolveAudioContextCtor(): (new () => AudioContext) | null {
  if (typeof AudioContext !== 'undefined') return AudioContext
  const w = globalThis as unknown as { webkitAudioContext?: new () => AudioContext }
  return typeof w.webkitAudioContext === 'function' ? w.webkitAudioContext : null
}

function ensureContext(): AudioContext | null {
  const Ctor = resolveAudioContextCtor()
  if (!Ctor) return null
  try {
    ctx ??= new Ctor()
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    return ctx
  } catch {
    return null
  }
}

export function unlockAudio() {
  ensureContext()
}

function handleVisibility() {
  if (!bedGain || !ctx) return
  try {
    const now = ctx.currentTime
    bedGain.gain.cancelScheduledValues(now)
    bedGain.gain.setTargetAtTime(
      document.hidden || activeScene === 'silent' || activeMusicVol <= 0
        ? 0
        : 0.032 * activeMusicVol,
      now,
      0.08,
    )
  } catch {
    /* Ignore gain transition failures on suspended audio graphs. */
  }
}

function attachVisibilityHook() {
  if (visibilityHooked || typeof document === 'undefined') return
  document.addEventListener('visibilitychange', handleVisibility)
  visibilityHooked = true
}

function getNoiseBuffer(ac: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer
  const length = ac.sampleRate * 2
  const buffer = ac.createBuffer(1, length, ac.sampleRate)
  const data = buffer.getChannelData(0)
  let last = 0
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1
    last = (last + 0.04 * white) / 1.04
    data[i] = last * 3.2
  }
  noiseBuffer = buffer
  return buffer
}

export function sound(kind: SfxKind, enabled: boolean, volume = 0.8, streak = 1) {
  if (!masterEnabled || !enabled) return
  const vol = Math.min(clampVolume(volume), masterSfxVol)
  if (vol <= 0) return
  const ac = ensureContext()
  if (!ac) return
  try {
    const now = ac.currentTime
    if (kind === 'paper') {
      const src = ac.createBufferSource()
      src.buffer = getNoiseBuffer(ac)
      const filter = ac.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(1600, now)
      filter.Q.value = 1.4
      const gain = ac.createGain()
      gain.gain.setValueAtTime(0.05 * vol, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11)
      src.connect(filter).connect(gain).connect(ac.destination)
      src.start(now, Math.random(), 0.12)
      return
    }
    if (kind === 'star') {
      const notes = [523.25, 659.25, 783.99]
      notes.forEach((freq, idx) => {
        const osc = ac.createOscillator()
        const gain = ac.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, now + idx * 0.075)
        gain.gain.setValueAtTime(0.055 * vol, now + idx * 0.075)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.075 + 0.28)
        osc.connect(gain).connect(ac.destination)
        osc.start(now + idx * 0.075)
        osc.stop(now + idx * 0.075 + 0.3)
      })
      return
    }
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    if (kind === 'find') {
      const boost = Math.min(6, Math.max(1, streak))
      const base = 880 + (boost - 1) * 75
      osc.type = 'sine'
      osc.frequency.setValueAtTime(base, now)
      osc.frequency.exponentialRampToValueAtTime(base * 1.25, now + 0.14)
      gain.gain.setValueAtTime(0.065 * vol, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16)
      osc.connect(gain).connect(ac.destination)
      osc.start(now)
      osc.stop(now + 0.17)
      return
    }
    if (kind === 'shutter') {
      osc.type = 'square'
      osc.frequency.setValueAtTime(920, now)
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.035)
      gain.gain.setValueAtTime(0.03 * vol, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04)
      osc.connect(gain).connect(ac.destination)
      osc.start(now)
      osc.stop(now + 0.045)
      return
    }
    const duration = kind === 'miss' ? 0.08 : 0.05
    osc.type = kind === 'miss' ? 'triangle' : 'sine'
    osc.frequency.setValueAtTime(kind === 'miss' ? 135 : 540, now)
    osc.frequency.exponentialRampToValueAtTime(60, now + duration)
    gain.gain.setValueAtTime(0.055 * vol, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    osc.connect(gain).connect(ac.destination)
    osc.start(now)
    osc.stop(now + duration + 0.01)
  } catch {
    /* Play remains available when audio output is restricted. */
  }
}

function playNoirMotif() {
  if (!ctx || activeScene === 'silent' || activeMusicVol <= 0 || document.hidden) return
  try {
    const scale = [293.66, 349.23, 392.0, 440.0, 523.25] // D minor pentatonic
    const now = ctx.currentTime
    const first = scale[Math.floor(Math.random() * 3)]
    const second = scale[2 + Math.floor(Math.random() * 3)]
    ;[first, second].forEach((freq, i) => {
      const osc = ctx!.createOscillator()
      const filter = ctx!.createBiquadFilter()
      const gain = ctx!.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, now + i * 0.55)
      filter.type = 'lowpass'
      filter.frequency.value = 720
      gain.gain.setValueAtTime(0.0001, now + i * 0.55)
      gain.gain.linearRampToValueAtTime(0.022 * activeMusicVol, now + i * 0.55 + 0.08)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.55 + 1.8)
      osc.connect(filter).connect(gain).connect(ctx!.destination)
      osc.start(now + i * 0.55)
      osc.stop(now + i * 0.55 + 1.9)
    })
  } catch {
    /* Ignore background motif failures. */
  }
}

function playSceneDetailTick() {
  if (!ctx || activeScene === 'silent' || activeMusicVol <= 0 || document.hidden) return
  try {
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    if (activeScene === 'garage') {
      // Soft wall-clock tick.
      osc.type = 'sine'
      osc.frequency.setValueAtTime(1400, now)
      gain.gain.setValueAtTime(0.008 * activeMusicVol, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.03)
    } else if (activeScene === 'diner') {
      // Subtle ceramic cup / fan pulse.
      osc.type = 'sine'
      osc.frequency.setValueAtTime(1950 + Math.random() * 220, now)
      gain.gain.setValueAtTime(0.007 * activeMusicVol, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.1)
    }
  } catch {
    /* Ignore detail tick failures. */
  }
}

export function stopAmbience() {
  activeScene = 'silent'
  activeMusicVol = 0
  if (motifTimer !== undefined) {
    window.clearInterval(motifTimer)
    motifTimer = undefined
  }
  if (tickTimer !== undefined) {
    window.clearInterval(tickTimer)
    tickTimer = undefined
  }
  const src = bedSource
  const filter = bedFilter
  const gain = bedGain
  bedSource = undefined
  bedFilter = undefined
  bedGain = undefined
  if (gain && ctx) {
    try {
      const now = ctx.currentTime
      gain.gain.cancelScheduledValues(now)
      gain.gain.setValueAtTime(gain.gain.value, now)
      gain.gain.linearRampToValueAtTime(0, now + 0.08)
    } catch {
      /* Ignore gain ramp failures. */
    }
  }
  if (src) {
    try {
      src.stop(ctx ? ctx.currentTime + 0.09 : undefined)
    } catch {
      /* Ignore already-stopped source errors. */
    }
    try {
      src.onended = () => {
        try {
          src.disconnect()
          filter?.disconnect()
          gain?.disconnect()
        } catch {
          /* Ignore disconnect errors. */
        }
      }
    } catch {
      /* Ignore onended errors. */
    }
  }
}

export function syncAmbience(scene: AmbienceScene, enabled: boolean, musicVolume: number) {
  const vol = clampVolume(musicVolume)
  if (!enabled || vol <= 0 || scene === 'silent') {
    stopAmbience()
    return
  }
  // Only start ambient bed if AudioContext already exists from a prior user gesture.
  if (!ctx) return
  attachVisibilityHook()
  activeScene = scene
  activeMusicVol = vol
  try {
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    const now = ctx.currentTime
    if (!bedSource) {
      bedSource = ctx.createBufferSource()
      bedSource.buffer = getNoiseBuffer(ctx)
      bedSource.loop = true
      bedFilter = ctx.createBiquadFilter()
      bedFilter.type = 'lowpass'
      bedGain = ctx.createGain()
      bedGain.gain.setValueAtTime(0, now)
      bedSource.connect(bedFilter).connect(bedGain).connect(ctx.destination)
      bedSource.start(now)
    }
    const cutoff = scene === 'diner' ? 420 : scene === 'garage' ? 240 : 320
    bedFilter?.frequency.cancelScheduledValues(now)
    bedFilter?.frequency.setTargetAtTime(cutoff, now, 0.25)
    bedGain?.gain.cancelScheduledValues(now)
    const targetGain = typeof document !== 'undefined' && document.hidden ? 0 : 0.032 * vol
    bedGain?.gain.setTargetAtTime(targetGain, now, 0.25)
    if (motifTimer === undefined) {
      motifTimer = window.setInterval(playNoirMotif, 9500)
    }
    if (tickTimer === undefined) {
      tickTimer = window.setInterval(playSceneDetailTick, 1800)
    }
  } catch {
    /* Ignore ambience init errors. */
  }
}
