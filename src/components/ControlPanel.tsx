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
      {/* Handcrafted Washi-Paper Settings Panel */}
      <AnimatePresence>
        {settingsOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto mb-3 w-full max-w-[360px] rounded-2xl bg-[#fbf6ea]/95 border border-[#c4ad88] ring-1 ring-inset ring-[#e5d8bf] shadow-[0_14px_36px_rgba(62,48,32,0.2)] p-4 sm:p-5 text-[#2b3d2e]"
          >
            {/* Header + Tab Switch */}
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#dfd1b8]">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#efe5d2] border border-[#d6c5a7]">
                <button
                  type="button"
                  onClick={() => setMode('duration')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    mode === 'duration'
                      ? 'bg-[#fffdf8] text-[#28422c] border border-[#c7b18c] shadow-sm'
                      : 'text-[#6c6455] hover:text-[#2b3d2e]'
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
                      ? 'bg-[#fffdf8] text-[#28422c] border border-[#c7b18c] shadow-sm'
                      : 'text-[#6c6455] hover:text-[#2b3d2e]'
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
                className="p-1.5 rounded-lg text-[#6e6454] hover:text-[#2b3d2e] hover:bg-[#efe5d2] transition-colors cursor-pointer"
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
                          className="w-full text-center font-mono-tabular text-lg font-medium py-2 rounded-xl bg-[#fffdf8] border border-[#ccb897] focus:border-[#5f8d68] focus:outline-none focus:ring-2 focus:ring-[#8db894]/35 text-[#253828] shadow-inner transition-all"
                        />
                        <span className="mt-1.5 text-[10px] font-semibold tracking-[0.14em] text-[#6d6657] uppercase">
                          {field.label}
                        </span>
                      </label>
                    ))}
                  </div>

                  {/* Countryside Quick Presets */}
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
                        className="flex-1 py-1.5 rounded-lg text-xs font-mono-tabular font-medium text-[#3b4e3d] bg-[#f4ead5] hover:bg-[#ead9b7] border border-[#d2c09f] transition-colors cursor-pointer"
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
                    className="w-full font-mono-tabular text-sm px-3.5 py-2.5 rounded-xl bg-[#fffdf8] border border-[#ccb897] focus:border-[#5f8d68] focus:outline-none focus:ring-2 focus:ring-[#8db894]/35 text-[#253828] transition-all"
                  />
                  {dateError && (
                    <p className="text-xs text-[#a13d3d] font-medium">{dateError}</p>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#3c6244] hover:bg-[#315238] border border-[#2c4932] text-[#fbf6ea] text-xs font-semibold tracking-[0.18em] uppercase shadow-[0_3px_10px_rgba(44,73,50,0.22)] transition-all cursor-pointer active:scale-[0.99]"
              >
                Start Countdown
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Handcrafted Cream & Sage Countryside Control Bar */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 px-2.5 py-2 rounded-full bg-[#fbf6ea]/94 border border-[#c4ad88] ring-1 ring-inset ring-[#ede1cb] shadow-[0_8px_26px_rgba(62,48,32,0.18)]"
      >
        {status === 'running' ? (
          <button
            type="button"
            onClick={onPause}
            className="flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-[#edf5f9] hover:bg-[#dfeef6] border border-[#92bdd4] text-[#22475e] text-xs font-semibold tracking-[0.15em] uppercase shadow-sm transition-all duration-200 hover:-translate-y-0.5 cursor-pointer active:translate-y-0"
          >
            <Pause className="w-3.5 h-3.5 fill-current" />
            <span>Pause</span>
          </button>
        ) : status === 'paused' ? (
          <button
            type="button"
            onClick={onResume}
            className="flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-[#fffaf0] hover:bg-[#f5ebd4] border border-[#c4a265] text-[#28422c] text-xs font-semibold tracking-[0.15em] uppercase shadow-sm transition-all duration-200 hover:-translate-y-0.5 cursor-pointer active:translate-y-0"
          >
            <Play className="w-3.5 h-3.5 fill-[#3c6244] text-[#3c6244]" />
            <span>Resume</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onStart}
            className="flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-[#fffaf0] hover:bg-[#f5ebd4] border border-[#c4a265] text-[#28422c] text-xs font-semibold tracking-[0.15em] uppercase shadow-sm transition-all duration-200 hover:-translate-y-0.5 cursor-pointer active:translate-y-0"
          >
            <Play className="w-3.5 h-3.5 fill-[#3c6244] text-[#3c6244]" />
            <span>Start</span>
          </button>
        )}

        <button
          type="button"
          onClick={onReset}
          aria-label="Reset timer"
          title="Reset"
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#f5eedf]/70 hover:bg-[#ebe0c8] border border-transparent hover:border-[#cbb692] text-[#3a4a3c] text-xs font-medium tracking-[0.13em] uppercase transition-all duration-200 hover:-translate-y-0.5 cursor-pointer active:translate-y-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <div className="w-px h-5 bg-[#cbb692]/70 mx-0.5" />

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
          title={soundEnabled ? 'Sound On' : 'Sound Off'}
          className={`p-2 rounded-full border transition-all duration-200 cursor-pointer ${
            soundEnabled
              ? 'bg-[#f4ead5]/80 border-[#cbb692] text-[#8c5a18] hover:bg-[#ead9b7]'
              : 'border-transparent text-[#8b8170] hover:text-[#3a4a3c] hover:bg-[#efe5d2]'
          }`}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => setSettingsOpen((prev) => !prev)}
          aria-label="Timer settings"
          title="Timer Settings"
          className={`p-2 rounded-full border transition-all duration-200 cursor-pointer ${
            settingsOpen
              ? 'bg-[#3c6244] border-[#2c4932] text-[#fbf6ea]'
              : 'border-transparent text-[#3a4a3c] hover:text-[#253828] hover:bg-[#efe5d2]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
  )
}
