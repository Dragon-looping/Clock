import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play,
  Pause,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Calendar,
  Clock,
  X,
} from 'lucide-react'
import type { TimerStatus } from '../hooks/useCountdown'

interface ControlPanelProps {
  status: TimerStatus
  soundEnabled: boolean
  onToggleSound: () => void
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onReset: () => void
  onSetDuration: (days: number, hours: number, minutes: number, seconds: number) => void
  onSetTargetDate: (date: Date) => void
}

function getDefaultLocalDateTime(): string {
  const d = new Date(Date.now() + 60 * 60 * 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function ControlPanel({
  status,
  soundEnabled,
  onToggleSound,
  onStart,
  onPause,
  onResume,
  onReset,
  onSetDuration,
  onSetTargetDate,
}: ControlPanelProps) {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [mode, setMode] = useState<'duration' | 'date'>('duration')

  const [days, setDays] = useState('0')
  const [hours, setHours] = useState('0')
  const [minutes, setMinutes] = useState('15')
  const [seconds, setSeconds] = useState('0')
  const [targetDateTime, setTargetDateTime] = useState(getDefaultLocalDateTime)
  const [dateError, setDateError] = useState('')

  useEffect(() => {
    if (settingsOpen && mode === 'date') {
      setDateError('')
    }
  }, [settingsOpen, mode])

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault()
    if (mode === 'duration') {
      const d = Math.max(0, parseInt(days || '0', 10) || 0)
      const h = Math.max(0, Math.min(23, parseInt(hours || '0', 10) || 0))
      const m = Math.max(0, Math.min(59, parseInt(minutes || '0', 10) || 0))
      const s = Math.max(0, Math.min(59, parseInt(seconds || '0', 10) || 0))

      if (d === 0 && h === 0 && m === 0 && s === 0) {
        onSetDuration(0, 0, 1, 0)
      } else {
        onSetDuration(d, h, m, s)
      }
      setSettingsOpen(false)
    } else {
      const parsed = new Date(targetDateTime)
      if (isNaN(parsed.getTime()) || parsed.getTime() <= Date.now()) {
        setDateError('Choose a future date and time')
        return
      }
      setDateError('')
      onSetTargetDate(parsed)
      setSettingsOpen(false)
    }
  }

  const applyPreset = (d: number, h: number, m: number, s: number) => {
    setDays(String(d))
    setHours(String(h))
    setMinutes(String(m))
    setSeconds(String(s))
    onSetDuration(d, h, m, s)
    setSettingsOpen(false)
  }

  return (
    <div className="fixed bottom-5 sm:bottom-7 inset-x-0 z-20 flex flex-col items-center px-4 pointer-events-none">
      {/* Expandable Sunlit Glass Settings Popover */}
      <AnimatePresence>
        {settingsOpen && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto mb-3 w-full max-w-[360px] rounded-2xl bg-white/78 border border-white/85 backdrop-blur-2xl shadow-[0_20px_50px_rgba(15,23,42,0.22)] p-4 sm:p-5 text-slate-800"
          >
            {/* Header + Mode Switch */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-sky-900/[0.06] border border-sky-900/[0.08]">
                <button
                  type="button"
                  onClick={() => setMode('duration')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    mode === 'duration'
                      ? 'bg-white text-amber-700 shadow-sm border border-amber-200/70'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  Duration
                </button>
                <button
                  type="button"
                  onClick={() => setMode('date')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    mode === 'date'
                      ? 'bg-white text-amber-700 shadow-sm border border-amber-200/70'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Target Date
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close settings"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-900/[0.06] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApply} className="space-y-4">
              {mode === 'duration' ? (
                <>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: 'Days', val: days, set: setDays, max: 999 },
                      { label: 'Hours', val: hours, set: setHours, max: 23 },
                      { label: 'Min', val: minutes, set: setMinutes, max: 59 },
                      { label: 'Sec', val: seconds, set: setSeconds, max: 59 },
                    ].map((field) => (
                      <label key={field.label} className="flex flex-col items-center">
                        <input
                          type="number"
                          min={0}
                          max={field.max}
                          value={field.val}
                          onChange={(e) => field.set(e.target.value)}
                          className="w-full text-center font-mono-tabular text-lg font-semibold py-2 rounded-xl bg-white/80 border border-slate-300/70 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-300/50 text-slate-800 transition-all"
                        />
                        <span className="mt-1.5 text-[10px] font-medium tracking-[0.15em] text-slate-500 uppercase">
                          {field.label}
                        </span>
                      </label>
                    ))}
                  </div>

                  {/* Quick Presets */}
                  <div className="flex items-center justify-between gap-1.5">
                    {[
                      { label: '5m', args: [0, 0, 5, 0] as [number, number, number, number] },
                      { label: '15m', args: [0, 0, 15, 0] as [number, number, number, number] },
                      { label: '1h', args: [0, 1, 0, 0] as [number, number, number, number] },
                      { label: '24h', args: [1, 0, 0, 0] as [number, number, number, number] },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => applyPreset(...preset.args)}
                        className="flex-1 py-1.5 rounded-lg text-xs font-mono-tabular font-medium text-slate-700 bg-white/65 hover:bg-amber-100/80 border border-slate-200/80 hover:border-amber-300 transition-all cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <input
                    type="datetime-local"
                    value={targetDateTime}
                    onChange={(e) => {
                      setTargetDateTime(e.target.value)
                      setDateError('')
                    }}
                    className="w-full font-mono-tabular text-sm px-3.5 py-2.5 rounded-xl bg-white/80 border border-slate-300/70 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-300/50 text-slate-800 transition-all"
                  />
                  {dateError && (
                    <p className="text-xs text-rose-600 font-medium">{dateError}</p>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white text-xs font-semibold tracking-[0.18em] uppercase shadow-[0_6px_20px_rgba(245,158,11,0.35)] transition-all cursor-pointer active:scale-[0.99]"
              >
                Start Countdown
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Floating Translucent Daylight Dock */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 px-2.5 py-2 rounded-full bg-white/70 border border-white/85 backdrop-blur-xl shadow-[0_12px_36px_rgba(15,23,42,0.18)]"
      >
        {status === 'running' ? (
          <button
            type="button"
            onClick={onPause}
            className="flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/50 text-sky-900 text-xs font-semibold tracking-[0.16em] uppercase transition-all cursor-pointer active:scale-95"
          >
            <Pause className="w-3.5 h-3.5 fill-current" />
            <span>Pause</span>
          </button>
        ) : status === 'paused' ? (
          <button
            type="button"
            onClick={onResume}
            className="flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white text-xs font-semibold tracking-[0.16em] uppercase shadow-[0_4px_16px_rgba(245,158,11,0.38)] transition-all cursor-pointer active:scale-95"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Resume</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onStart}
            className="flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white text-xs font-semibold tracking-[0.16em] uppercase shadow-[0_4px_16px_rgba(245,158,11,0.38)] transition-all cursor-pointer active:scale-95"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Start</span>
          </button>
        )}

        <button
          type="button"
          onClick={onReset}
          aria-label="Reset timer"
          title="Reset"
          className="flex items-center gap-1.5 px-3 py-2 rounded-full text-slate-700 hover:text-slate-950 hover:bg-slate-900/[0.06] text-xs font-medium tracking-[0.14em] uppercase transition-all cursor-pointer active:scale-95"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <div className="w-px h-5 bg-slate-900/10 mx-0.5" />

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
          title={soundEnabled ? 'Sound On' : 'Sound Off'}
          className={`p-2 rounded-full transition-all cursor-pointer ${
            soundEnabled
              ? 'text-amber-600 hover:bg-amber-500/15'
              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-900/[0.06]'
          }`}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => setSettingsOpen((prev) => !prev)}
          aria-label="Timer settings"
          title="Timer Settings"
          className={`p-2 rounded-full transition-all cursor-pointer ${
            settingsOpen
              ? 'bg-amber-500/20 text-amber-800 border border-amber-400/50'
              : 'text-slate-700 hover:text-slate-950 hover:bg-slate-900/[0.06]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
  )
}
