let audioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (AudioCtx) {
      audioCtx = new AudioCtx()
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

export function playCompletionChime(): void {
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime
  // Ethereal futuristic cyberpunk chord: C#5, G#5, D#6, F#6
  const freqs = [554.37, 830.61, 1244.51, 1479.98]

  freqs.forEach((freq, index) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = index % 2 === 0 ? 'sine' : 'triangle'
    osc.frequency.setValueAtTime(freq, now + index * 0.09)

    gain.gain.setValueAtTime(0.0001, now + index * 0.09)
    gain.gain.exponentialRampToValueAtTime(0.09 / (index * 0.35 + 1), now + index * 0.09 + 0.06)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.09 + 2.4)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now + index * 0.09)
    osc.stop(now + index * 0.09 + 2.5)
  })
}

export function playSubtleClick(): void {
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = 'sine'
  osc.frequency.setValueAtTime(680, now)
  osc.frequency.exponentialRampToValueAtTime(320, now + 0.045)

  gain.gain.setValueAtTime(0.03, now)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start(now)
  osc.stop(now + 0.05)
}
