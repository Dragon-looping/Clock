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
      {/* Expandable Settings Popover */}
      <AnimatePresence>
        {settingsOpen && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto mb-3 w-full max-w-[360px] rounded-2xl bg-[#0b0a14]/82 border border-purple-400/20 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.75),0_0_35px_rgba(157,78,221,0.18)] p-4 sm:p-5 text-slate-100"
          >
            {/* Header + Mode Switch */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setMode('duration')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    mode === 'duration'
                      ? 'bg-purple-500/25 text-purple-100 border border-purple-400/30 shadow-[0_0_12px_rgba(168,85,247,0.25)]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  Duration
                </button>
                <button
                  type="button"
                  onClick={() => setMode('date')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    mode === 'date'
                      ? 'bg-purple-500/25 text-purple-100 border border-purple-400/30 shadow-[0_0_12px_rgba(168,85,247,0.25)]'
                      : 'text-slate-400 hover:text-slate-200'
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
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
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
                          className="w-full text-center font-mono-tabular text-lg font-semibold py-2 rounded-xl bg-black/50 border border-white/10 focus:border-purple-400/60 focus:outline-none focus:ring-1 focus:ring-purple-500/40 text-white transition-all"
                        />
                        <span className="mt-1.5 text-[10px] tracking-[0.15em] text-slate-400 uppercase">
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
                        className="flex-1 py-1.5 rounded-lg text-xs font-mono-tabular text-purple-200/80 bg-white/[0.04] hover:bg-purple-500/20 border border-white/[0.06] hover:border-purple-400/30 transition-all cursor-pointer"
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
                    className="w-full font-mono-tabular text-sm px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 focus:border-purple-400/60 focus:outline-none focus:ring-1 focus:ring-purple-500/40 text-white transition-all"
                  />
                  {dateError && (
                    <p className="text-xs text-pink-400">{dateError}</p>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white text-xs font-semibold tracking-[0.18em] uppercase shadow-[0_0_24px_rgba(168,85,247,0.4)] transition-all cursor-pointer active:scale-[0.99]"
              >
                Start Countdown
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Floating Glassmorphic Dock */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 px-2.5 py-2 rounded-full bg-[#0b0a14]/75 border border-white/[0.1] backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.75),0_0_25px_rgba(157,78,221,0.14)]"
      >
        {/* Primary Play / Pause / Resume */}
        {status === 'running' ? (
          <button
            type="button"
            onClick={onPause}
            className="flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/35 text-purple-100 text-xs font-semibold tracking-[0.16em] uppercase transition-all cursor-pointer active:scale-95"
          >
            <Pause className="w-3.5 h-3.5 fill-current" />
            <span>Pause</span>
          </button>
        ) : status === 'paused' ? (
          <button
            type="button"
            onClick={onResume}
            className="flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-gradient-to-r from-purple-600/90 to-fuchsia-600/90 hover:from-purple-500 hover:to-fuchsia-500 text-white text-xs font-semibold tracking-[0.16em] uppercase shadow-[0_0_20px_rgba(168,85,247,0.45)] transition-all cursor-pointer active:scale-95"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Resume</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onStart}
            className="flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-gradient-to-r from-purple-600/90 to-fuchsia-600/90 hover:from-purple-500 hover:to-fuchsia-500 text-white text-xs font-semibold tracking-[0.16em] uppercase shadow-[0_0_20px_rgba(168,85,247,0.45)] transition-all cursor-pointer active:scale-95"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Start</span>
          </button>
        )}

        {/* Reset */}
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset timer"
          title="Reset"
          className="flex items-center gap-1.5 px-3 py-2 rounded-full text-slate-300 hover:text-white hover:bg-white/[0.07] text-xs font-medium tracking-[0.14em] uppercase transition-all cursor-pointer active:scale-95"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <div className="w-px h-5 bg-white/10 mx-0.5" />

        {/* Sound Toggle */}
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
          title={soundEnabled ? 'Sound On' : 'Sound Off'}
          className={`p-2 rounded-full transition-all cursor-pointer ${
            soundEnabled
              ? 'text-purple-300 hover:bg-purple-500/15'
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/[0.06]'
          }`}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Settings Toggle */}
        <button
          type="button"
          onClick={() => setSettingsOpen((prev) => !prev)}
          aria-label="Timer settings"
          title="Timer Settings"
          className={`p-2 rounded-full transition-all cursor-pointer ${
            settingsOpen
              ? 'bg-purple-500/25 text-purple-100 border border-purple-400/35'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.07]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
  )
}
