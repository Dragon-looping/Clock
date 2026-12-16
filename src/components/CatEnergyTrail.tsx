import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface CatEnergyTrailProps {
  orbitAngleRef: React.MutableRefObject<number>
  orbitRadius: number
  centerY: number
}

const TRAIL_COUNT = 42

function createTrailSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
  grad.addColorStop(0.3, 'rgba(192, 132, 252, 0.85)')
  grad.addColorStop(0.7, 'rgba(157, 78, 221, 0.25)')
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 64, 64)
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

export function CatEnergyTrail({
  orbitAngleRef,
  orbitRadius,
  centerY,
}: CatEnergyTrailProps) {
  const pointsRef = useRef<THREE.Points>(null)

  const { positions, colors, ages, spriteTexture } = useMemo(() => {
    const pos = new Float32Array(TRAIL_COUNT * 3)
    const col = new Float32Array(TRAIL_COUNT * 3)
    const ageArr = new Float32Array(TRAIL_COUNT)

    // Initialize off-screen until spawned
    for (let i = 0; i < TRAIL_COUNT; i++) {
      pos[i * 3 + 2] = -50
      ageArr[i] = 1
    }

    return {
      positions: pos,
      colors: col,
      ages: ageArr,
      spriteTexture: createTrailSpriteTexture(),
    }
  }, [])

  const headIndexRef = useRef(0)
  const spawnTimerRef = useRef(0)

  useEffect(() => {
    return () => {
      spriteTexture.dispose()
    }
  }, [spriteTexture])

  useFrame((_, delta) => {
    if (!pointsRef.current) return
    const dt = Math.min(delta, 0.05)

    // Spawn a new trailing energy mote along the cat's current orbit position
    spawnTimerRef.current += dt
    if (spawnTimerRef.current >= 0.028) {
      spawnTimerRef.current = 0
      const idx = headIndexRef.current
      headIndexRef.current = (idx + 1) % TRAIL_COUNT

      const angle = orbitAngleRef.current + 0.06
      const jitterR = (Math.random() - 0.5) * 0.09
      const r = orbitRadius + 0.06 + jitterR

      positions[idx * 3] = Math.cos(angle) * r
      positions[idx * 3 + 1] = centerY + Math.sin(angle) * r
      positions[idx * 3 + 2] = 0.22 + (Math.random() - 0.5) * 0.06
      ages[idx] = 0
    }

    // Age and fade all particles in-place
    for (let i = 0; i < TRAIL_COUNT; i++) {
      ages[i] = Math.min(1, ages[i] + dt * 1.35)
      const life = 1 - ages[i]
      const fade = life * life

      // Blend from cyber pink/bright violet to deep fading purple
      colors[i * 3] = 0.78 * fade
      colors[i * 3 + 1] = 0.42 * fade
      colors[i * 3 + 2] = 0.98 * fade
    }

    const geom = pointsRef.current.geometry
    const posAttr = geom.getAttribute('position') as THREE.BufferAttribute
    const colAttr = geom.getAttribute('color') as THREE.BufferAttribute
    posAttr.needsUpdate = true
    colAttr.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.16}
        map={spriteTexture}
        vertexColors
        transparent
        opacity={0.72}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  )
}
