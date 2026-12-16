import { useState, useEffect, useCallback, useRef } from 'react'

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed'

interface PersistedTimerState {
  status: TimerStatus
  targetTimestamp: number | null
  pausedRemainingMs: number | null
  configuredDurationMs: number
}

const STORAGE_KEY = 'chrono_cat_timer_v1'
const DEFAULT_DURATION_MS = 15 * 60 * 1000 // 15 minutes default

export interface TimeBreakdown {
  days: number
  hours: number
  minutes: number
  seconds: number
  totalMs: number
  progress: number // 0 to 1 elapsed
}

function loadInitialState(): PersistedTimerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedTimerState
      if (
        parsed &&
        typeof parsed.configuredDurationMs === 'number' &&
        ['idle', 'running', 'paused', 'completed'].includes(parsed.status)
      ) {
        if (parsed.status === 'running' && parsed.targetTimestamp) {
          if (parsed.targetTimestamp <= Date.now()) {
            return {
              ...parsed,
              status: 'completed',
              targetTimestamp: null,
              pausedRemainingMs: 0,
            }
          }
        }
        return parsed
      }
    }
  } catch {
    // Ignore storage errors
  }

  // First visit: start a 15-minute live countdown immediately so the clock is alive
  const now = Date.now()
  return {
    status: 'running',
    targetTimestamp: now + DEFAULT_DURATION_MS,
    pausedRemainingMs: null,
    configuredDurationMs: DEFAULT_DURATION_MS,
  }
}

function computeRemainingMs(state: PersistedTimerState): number {
  if (state.status === 'running' && state.targetTimestamp !== null) {
    return Math.max(0, state.targetTimestamp - Date.now())
  }
  if (state.status === 'paused' && state.pausedRemainingMs !== null) {
    return Math.max(0, state.pausedRemainingMs)
  }
  if (state.status === 'completed') {
    return 0
  }
  return Math.max(0, state.configuredDurationMs)
}

export function breakdownTime(remainingMs: number, totalDurationMs: number): TimeBreakdown {
  const clamped = Math.max(0, remainingMs)
  const totalSeconds = Math.ceil(clamped / 1000)

  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  const safeTotal = Math.max(1000, totalDurationMs)
  const progress = Math.min(1, Math.max(0, 1 - clamped / safeTotal))

  return {
    days,
    hours,
    minutes,
    seconds,
    totalMs: clamped,
    progress,
  }
}

export function useCountdown(onComplete?: () => void) {
  const [state, setState] = useState<PersistedTimerState>(loadInitialState)
  const [remainingMs, setRemainingMs] = useState<number>(() => computeRemainingMs(state))
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  // Persist state to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore quota/storage errors
    }
  }, [state])

  // High-accuracy absolute timestamp loop
  useEffect(() => {
    if (state.status !== 'running' || state.targetTimestamp === null) {
      setRemainingMs(computeRemainingMs(state))
      return
    }

    const tick = () => {
      const now = Date.now()
      const left = Math.max(0, (state.targetTimestamp ?? now) - now)
      setRemainingMs(left)

      if (left <= 0) {
        setState((prev) => {
          if (prev.status !== 'running') return prev
          return {
            ...prev,
            status: 'completed',
            targetTimestamp: null,
            pausedRemainingMs: 0,
          }
        })
        onCompleteRef.current?.()
      }
    }

    tick()
    const interval = window.setInterval(tick, 100)
    return () => window.clearInterval(interval)
  }, [state.status, state.targetTimestamp])

  const start = useCallback(() => {
    setState((prev) => {
      const duration = prev.configuredDurationMs > 0 ? prev.configuredDurationMs : DEFAULT_DURATION_MS
      return {
        status: 'running',
        targetTimestamp: Date.now() + duration,
        pausedRemainingMs: null,
        configuredDurationMs: duration,
      }
    })
  }, [])

  const pause = useCallback(() => {
    setState((prev) => {
      if (prev.status !== 'running' || prev.targetTimestamp === null) return prev
      const left = Math.max(0, prev.targetTimestamp - Date.now())
      return {
        ...prev,
        status: 'paused',
        targetTimestamp: null,
        pausedRemainingMs: left,
      }
    })
  }, [])

  const resume = useCallback(() => {
    setState((prev) => {
      if (prev.status !== 'paused' || prev.pausedRemainingMs === null) return prev
      const left = Math.max(0, prev.pausedRemainingMs)
      if (left <= 0) {
        return {
          ...prev,
          status: 'completed',
          targetTimestamp: null,
          pausedRemainingMs: 0,
        }
      }
      return {
        ...prev,
        status: 'running',
        targetTimestamp: Date.now() + left,
        pausedRemainingMs: null,
      }
    })
  }, [])

  const reset = useCallback(() => {
    setState((prev) => ({
      status: 'idle',
      targetTimestamp: null,
      pausedRemainingMs: null,
      configuredDurationMs: prev.configuredDurationMs,
    }))
  }, [])

  const setDuration = useCallback(
    (days: number, hours: number, minutes: number, seconds: number, autoStart = true) => {
      const ms = Math.max(
        1000,
        ((Math.max(0, days) * 24 + Math.max(0, hours)) * 3600 +
          Math.max(0, minutes) * 60 +
          Math.max(0, seconds)) *
          1000
      )
      setState({
        status: autoStart ? 'running' : 'idle',
        targetTimestamp: autoStart ? Date.now() + ms : null,
        pausedRemainingMs: null,
        configuredDurationMs: ms,
      })
    },
    []
  )

  const setTargetDate = useCallback((targetDate: Date, autoStart = true) => {
    const ms = Math.max(1000, targetDate.getTime() - Date.now())
    setState({
      status: autoStart ? 'running' : 'idle',
      targetTimestamp: autoStart ? targetDate.getTime() : null,
      pausedRemainingMs: null,
      configuredDurationMs: ms,
    })
  }, [])

  const breakdown = breakdownTime(remainingMs, state.configuredDurationMs)

  return {
    status: state.status,
    configuredDurationMs: state.configuredDurationMs,
    breakdown,
    start,
    pause,
    resume,
    reset,
    setDuration,
    setTargetDate,
  }
}
