// Short non-musical effects. Create the audio graph only after user interaction.
let audio: AudioContext | undefined
export function sound(kind: 'click' | 'find' | 'miss', enabled: boolean) {
  if (!enabled || typeof AudioContext === 'undefined') return
  try {
    const ctx = (audio ??= new AudioContext())
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    const time = ctx.currentTime
    const oscillator = ctx.createOscillator(),
      gain = ctx.createGain()
    const duration = kind === 'find' ? 0.13 : 0.055
    oscillator.type = kind === 'miss' ? 'triangle' : 'sine'
    oscillator.frequency.value = kind === 'find' ? 1100 : kind === 'click' ? 560 : 125
    oscillator.frequency.exponentialRampToValueAtTime(kind === 'find' ? 1400 : 60, time + duration)
    gain.gain.setValueAtTime(0.06, time)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration)
    oscillator.connect(gain).connect(ctx.destination)
    oscillator.start(time)
    oscillator.stop(time + duration)
  } catch {
    /* Play remains available when the browser limits audio. */
  }
}
