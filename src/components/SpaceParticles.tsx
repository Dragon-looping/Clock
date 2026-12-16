import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { TimerStatus } from '../hooks/useCountdown'

interface SpaceParticlesProps {
  status: TimerStatus
}

function createGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
  gradient.addColorStop(0.3, 'rgba(254, 243, 199, 0.7)')
  gradient.addColorStop(0.65, 'rgba(253, 230, 138, 0.22)')
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

export function SpaceParticles({ status }: SpaceParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null)
  const count = 110

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)

    const warmGold = new THREE.Color('#fde68a')
    const cream = new THREE.Color('#fffbeb')
    const sky = new THREE.Color('#e0f2fe')

    for (let i = 0; i < count; i++) {
      const r = 3.2 + Math.random() * 9.5
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.75
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1.5

      const pick = Math.random()
      const c = pick < 0.45 ? warmGold : pick < 0.8 ? cream : sky
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }

    return { positions: pos, colors: col }
  }, [])

  const glowTexture = useMemo(() => createGlowTexture(), [])

  useEffect(() => {
    return () => {
      glowTexture.dispose()
    }
  }, [glowTexture])

  useFrame((state, delta) => {
    if (!pointsRef.current) return
    const speed = status === 'completed' ? 0.14 : 0.032
    pointsRef.current.rotation.y += delta * speed
    pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.12) * 0.06
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.14}
        map={glowTexture}
        vertexColors
        transparent
        opacity={0.78}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  )
}
