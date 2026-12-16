import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import countrysideBg from '../assets/countryside-bg.jpg'

export function CountrysideBackdrop() {
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2
      setOffset({ x: -nx * 10, y: -ny * 7 })
    }
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [])

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-[#4ea8de] pointer-events-none"
    >
      {/* Supplied anime countryside landscape with subtle depth parallax */}
      <img
        src={countrysideBg}
        alt=""
        className="w-full h-full object-cover object-center transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `scale(1.04) translate3d(${offset.x}px, ${offset.y}px, 0)`,
        }}
      />

      {/* Slowly Drifting Soft Cloud Wisps */}
      <motion.div
        animate={{ x: ['-6%', '6%', '-6%'] }}
        transition={{ duration: 48, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-8 left-[6%] w-[42vw] h-[18vh] rounded-full bg-white/20 blur-3xl"
      />
      <motion.div
        animate={{ x: ['5%', '-7%', '5%'] }}
        transition={{ duration: 60, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[8%] right-[4%] w-[36vw] h-[15vh] rounded-full bg-white/18 blur-3xl"
      />

      {/* Gentle Swaying Meadow Grass Silhouette along Bottom Edge */}
      <motion.div
        animate={{ skewX: [-1.8, 1.8, -1.8] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-x-0 bottom-0 h-14 opacity-35 origin-bottom"
        style={{
          background:
            'linear-gradient(to top, rgba(63, 98, 18, 0.55) 0%, rgba(101, 163, 13, 0.18) 55%, transparent 100%)',
        }}
      />

      {/* Soft Sunlit Atmospheric Sheen */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(255, 253, 245, 0.12) 0%, rgba(186, 230, 253, 0.05) 45%, rgba(15, 23, 42, 0.1) 100%)',
        }}
      />
    </div>
  )
}
