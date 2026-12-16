import { useEffect, useState } from 'react'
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

      {/* Soft sunlit atmospheric sheen for readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(255, 253, 245, 0.14) 0%, rgba(186, 230, 253, 0.06) 45%, rgba(15, 23, 42, 0.12) 100%)',
        }}
      />
    </div>
  )
}
