import { memo, useEffect, useMemo, useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import tabbySpriteUrl from '../assets/tabby-run-sprite.png'
import type { TimerStatus } from '../hooks/useCountdown'

interface ChronoCatProps {
  status: TimerStatus
}

export const CAT_ORBIT_RADIUS = 2.72
export const CAT_CLOCK_CENTER_Y = 0.1
export const CAT_ORBIT_SPEED = 0.56
const TOTAL_FRAMES = 6
const FRAME_RATE = 12.5

export const ChronoCat = memo(function ChronoCat({ status }: ChronoCatProps) {
  const orbitGroupRef = useRef<THREE.Group>(null)
  const orbitAngleRef = useRef(Math.PI / 2)
  const frameTimeRef = useRef(0)
  const currentFrameRef = useRef(0)

  const rawTexture = useLoader(THREE.TextureLoader, tabbySpriteUrl)

  const spriteTexture = useMemo(() => {
    const tex = rawTexture.clone()
    tex.colorSpace = THREE.SRGBColorSpace
    tex.magFilter = THREE.LinearFilter
    tex.minFilter = THREE.LinearMipmapLinearFilter
    tex.wrapS = THREE.ClampToEdgeWrapping
    tex.wrapT = THREE.ClampToEdgeWrapping
    tex.repeat.set(1 / TOTAL_FRAMES, 1)
    tex.offset.set(0, 0)
    tex.needsUpdate = true
    return tex
  }, [rawTexture])

  useEffect(() => {
    return () => {
      spriteTexture.dispose()
    }
  }, [spriteTexture])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const speedMult = status === 'completed' ? 1.35 : 1.0

    // Continuous clockwise 360-degree orbit (runs independently of timer pause/resume)
    orbitAngleRef.current -= dt * CAT_ORBIT_SPEED * speedMult
    const angle = orbitAngleRef.current

    if (orbitGroupRef.current) {
      const x = Math.cos(angle) * CAT_ORBIT_RADIUS
      const y = CAT_CLOCK_CENTER_Y + Math.sin(angle) * CAT_ORBIT_RADIUS
      orbitGroupRef.current.position.set(x, y, 0.24)
      orbitGroupRef.current.rotation.z = angle - Math.PI / 2
    }

    // Advance 6-frame quadruped gallop cycle
    frameTimeRef.current += dt * FRAME_RATE * speedMult
    const nextFrame = Math.floor(frameTimeRef.current) % TOTAL_FRAMES
    if (nextFrame !== currentFrameRef.current) {
      currentFrameRef.current = nextFrame
      spriteTexture.offset.x = nextFrame / TOTAL_FRAMES
    }
  })

  return (
    <group
      ref={orbitGroupRef}
      position={[0, CAT_CLOCK_CENTER_Y + CAT_ORBIT_RADIUS, 0.24]}
    >
      {/* Anchor sprite so paws rest right on the clock rim */}
      <mesh position={[0, 0.44, 0]}>
        <planeGeometry args={[1.08, 1.08]} />
        <meshBasicMaterial
          map={spriteTexture}
          transparent
          alphaTest={0.08}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
})
