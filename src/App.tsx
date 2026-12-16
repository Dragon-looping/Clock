import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { useCountdown } from './hooks/useCountdown'
import { CountdownDisplay } from './components/CountdownDisplay'
import { ControlPanel } from './components/ControlPanel'
import { playCompletionChime, playSubtleClick } from './utils/sound'

const Scene3D = lazy(() =>
  import('./components/Scene3D').then((mod) => ({ default: mod.Scene3D }))
)

const SOUND_STORAGE_KEY = 'chrono_cat_sound_v1'

export function App() {
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SOUND_STORAGE_KEY)
      return saved === null ? true : saved === 'true'
    } catch {
      return true
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled))
    } catch {
      // Ignore storage errors
    }
  }, [soundEnabled])

  const handleComplete = useCallback(() => {
    if (soundEnabled) {
      playCompletionChime()
    }
  }, [soundEnabled])

  const {
    status,
    breakdown,
    start,
    pause,
    resume,
    reset,
    setDuration,
    setTargetDate,
  } = useCountdown(handleComplete)

  const withClick = useCallback(
    <T extends unknown[]>(fn: (...args: T) => void) =>
      (...args: T) => {
        if (soundEnabled) {
          playSubtleClick()
        }
        fn(...args)
      },
    [soundEnabled]
  )

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#030306] select-none">
      {/* Subtle Ambient Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(126, 34, 206, 0.16) 0%, rgba(15, 10, 26, 0.08) 42%, rgba(3, 3, 6, 0.95) 80%)',
        }}
      />

      {/* 3D World: Clock + Chrono Cat + Particles */}
      <Suspense fallback={<div className="fixed inset-0 bg-[#030306]" />}>
        <Scene3D
          progress={breakdown.progress}
          seconds={breakdown.seconds}
          status={status}
        />
      </Suspense>

      {/* Holographic Countdown Core */}
      <CountdownDisplay breakdown={breakdown} status={status} />

      {/* Minimal Floating Control Dock */}
      <ControlPanel
        status={status}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onStart={withClick(start)}
        onPause={withClick(pause)}
        onResume={withClick(resume)}
        onReset={withClick(reset)}
        onSetDuration={withClick(setDuration)}
        onSetTargetDate={withClick(setTargetDate)}
      />
    </main>
  )
}

export default App
