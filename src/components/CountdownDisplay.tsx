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
        className={`font-mono-tabular font-bold tracking-tight leading-none transition-all duration-300 ${
          completed
            ? 'text-[#7c4d14] digit-countryside-complete'
            : 'text-[#1e3324] digit-countryside'
        } ${
          large
            ? 'text-[2.4rem] sm:text-[3.7rem] md:text-[4.6rem]'
            : 'text-[1.8rem] sm:text-[2.9rem] md:text-[3.7rem]'
        }`}
      >
        {value}
      </span>
      <span className="mt-1.5 text-[9px] sm:text-[10px] font-semibold tracking-[0.26em] text-[#35493a] uppercase">
        {label}
      </span>
    </div>
  )
}

function Separator({ large = false }: { large?: boolean }) {
  return (
    <span
      className={`font-mono-tabular font-semibold text-[#9a7844]/85 self-start leading-none select-none ${
        large
          ? 'text-[2.05rem] sm:text-[3.15rem] md:text-[3.95rem] mx-1 sm:mx-2.5'
          : 'text-[1.5rem] sm:text-[2.5rem] md:text-[3.2rem] mx-0.5 sm:mx-2'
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
      {/* Translucent Frosted-Glass Inner Dial (mountains & clouds faintly visible behind digits) */}
      <div
        aria-hidden="true"
        className="absolute w-[min(64vw,62vh)] aspect-square rounded-full bg-[#fffaf0]/30 backdrop-blur-[7px] border border-white/40 shadow-[inset_0_2px_24px_rgba(255,255,255,0.48)]"
      />

      <div className="relative flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {isCompleted ? (
            <motion.div
              key="times-up"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center text-center"
            >
              <motion.div
                animate={{ opacity: [0.88, 1, 0.88], scale: [1, 1.02, 1] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                className="font-serif-anime text-3xl sm:text-5xl md:text-6xl font-bold tracking-[0.14em] text-[#7c4d14] digit-countryside-complete uppercase"
              >
                TIME&apos;S UP
              </motion.div>
              <span className="mt-2.5 text-xs sm:text-sm tracking-[0.28em] text-[#3c4f3e] uppercase font-mono-tabular font-semibold">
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

        {/* Handcrafted Cream Paper Status Badge */}
        <AnimatePresence>
          {isPaused && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="mt-4 px-3.5 py-1 rounded-full bg-[#fbf6ea]/92 border border-[#c8b28e] text-[10px] font-semibold tracking-[0.24em] text-[#2c4230] uppercase shadow-sm"
            >
              Paused
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
