import { motion, AnimatePresence } from 'framer-motion'
import type { TimeBreakdown, TimerStatus } from '../hooks/useCountdown'

interface CountdownDisplayProps {
  breakdown: TimeBreakdown
  status: TimerStatus
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0')
}

interface DigitGroupProps {
  value: string
  label: string
  large?: boolean
  completed?: boolean
}

function DigitGroup({ value, label, large = false, completed = false }: DigitGroupProps) {
  return (
    <div className="flex flex-col items-center">
      <span
        className={`font-mono-tabular font-bold tracking-tight text-white leading-none transition-all duration-300 ${
          completed ? 'digit-sunlit-complete text-amber-100' : 'digit-sunlit'
        } ${
          large
            ? 'text-[2.45rem] sm:text-[3.8rem] md:text-[4.8rem]'
            : 'text-[1.85rem] sm:text-[3.0rem] md:text-[3.85rem]'
        }`}
      >
        {value}
      </span>
      <span className="mt-1.5 text-[9px] sm:text-[10px] font-semibold tracking-[0.26em] text-amber-50/90 uppercase drop-shadow-[0_1px_6px_rgba(15,23,42,0.55)]">
        {label}
      </span>
    </div>
  )
}

function Separator({ large = false }: { large?: boolean }) {
  return (
    <span
      className={`font-mono-tabular font-light text-amber-100/80 self-start leading-none select-none drop-shadow-[0_2px_8px_rgba(15,23,42,0.45)] ${
        large
          ? 'text-[2.1rem] sm:text-[3.3rem] md:text-[4.2rem] mx-1 sm:mx-2.5'
          : 'text-[1.6rem] sm:text-[2.6rem] md:text-[3.4rem] mx-0.5 sm:mx-2'
      }`}
    >
      :
    </span>
  )
}

export function CountdownDisplay({ breakdown, status }: CountdownDisplayProps) {
  const showDays = breakdown.days > 0
  const isCompleted = status === 'completed'
  const isPaused = status === 'paused'

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center pointer-events-none select-none px-4">
      <div className="flex flex-col items-center justify-center -translate-y-2 sm:-translate-y-3">
        <AnimatePresence mode="wait">
          {isCompleted ? (
            <motion.div
              key="times-up"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center text-center"
            >
              <motion.div
                animate={{ opacity: [0.9, 1, 0.9], scale: [1, 1.03, 1] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-[0.18em] text-white digit-sunlit-complete uppercase"
              >
                TIME&apos;S UP
              </motion.div>
              <span className="mt-3 text-xs sm:text-sm tracking-[0.3em] text-amber-100/90 uppercase font-mono-tabular drop-shadow">
                00 : 00 : 00
              </span>
            </motion.div>
          ) : (
            <motion.div
              key={showDays ? 'with-days' : 'hms-focus'}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-start justify-center"
            >
              {showDays && (
                <>
                  <DigitGroup
                    value={pad2(breakdown.days)}
                    label="Days"
                    large={false}
                    completed={isCompleted}
                  />
                  <Separator large={false} />
                </>
              )}
              <DigitGroup
                value={pad2(breakdown.hours)}
                label="Hours"
                large={!showDays}
                completed={isCompleted}
              />
              <Separator large={!showDays} />
              <DigitGroup
                value={pad2(breakdown.minutes)}
                label="Min"
                large={!showDays}
                completed={isCompleted}
              />
              <Separator large={!showDays} />
              <DigitGroup
                value={pad2(breakdown.seconds)}
                label="Sec"
                large={!showDays}
                completed={isCompleted}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle Daylight Status Indicator */}
        <AnimatePresence>
          {isPaused && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="mt-4 px-3.5 py-1 rounded-full bg-white/75 border border-amber-300/70 backdrop-blur-md text-[10px] font-semibold tracking-[0.28em] text-slate-800 uppercase shadow-sm"
            >
              Paused
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
