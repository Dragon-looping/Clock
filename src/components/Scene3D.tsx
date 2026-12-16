import { Suspense, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { ChronoClock } from './ChronoClock'
import { ChronoCat } from './ChronoCat'
import { SpaceParticles } from './SpaceParticles'
import type { TimerStatus } from '../hooks/useCountdown'

interface Scene3DProps {
  progress: number
  seconds: number
  status: TimerStatus
}

function ResponsiveRig({ children }: { children: React.ReactNode }) {
  const groupRef = useRef<THREE.Group>(null)
  const { size, camera } = useThree()

  useFrame((state, delta) => {
    const aspect = size.width / Math.max(1, size.height)
    const halfTanFov = Math.tan(THREE.MathUtils.degToRad(22))
    // Ensure +/-3.62 world units fit both vertically (12 o'clock cat) and horizontally
    const minVerticalZ = 3.65 / halfTanFov
    const targetZ = aspect < 1.0
      ? Math.max(minVerticalZ, 3.62 / (halfTanFov * Math.max(0.35, aspect)))
      : minVerticalZ
    const targetY = aspect < 0.8 ? 0.22 : 0.15

    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, Math.min(1, delta * 8))
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, Math.min(1, delta * 8))

    if (groupRef.current) {
      const targetRotY = state.pointer.x * 0.1
      const targetRotX = -state.pointer.y * 0.06
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        delta * 3
      )
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        delta * 3
      )
    }
  })

  return <group ref={groupRef}>{children}</group>
}

export function Scene3D({ progress, seconds, status }: Scene3DProps) {
  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.15, 9.2], fov: 44, near: 0.1, far: 50 }}
        gl={{
          alpha: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        {/* Natural Daylight: Sky Blue & Meadow Green Hemisphere + Warm Sunlight */}
        <hemisphereLight args={['#e0f2fe', '#84cc16', 1.15]} />
        <directionalLight
          position={[5, 8, 6]}
          intensity={2.2}
          color="#fffbeb"
          castShadow
        />
        <directionalLight
          position={[-5, 3, 4]}
          intensity={0.75}
          color="#bae6fd"
        />

        {/* Daylight Environment Reflections */}
        <Environment resolution={256}>
          <group rotation={[-Math.PI / 4, 0, 0]}>
            <Lightformer
              form="ring"
              intensity={2.0}
              color="#fffbeb"
              scale={[10, 10, 1]}
              position={[0, 6, -4]}
            />
            <Lightformer
              form="rect"
              intensity={1.6}
              color="#bae6fd"
              scale={[10, 3, 1]}
              position={[-6, 4, 4]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.2}
              color="#fde68a"
              scale={[8, 2, 1]}
              position={[6, 2, 3]}
              target={[0, 0, 0]}
            />
          </group>
        </Environment>

        <Suspense fallback={null}>
          <SpaceParticles status={status} />

          <ResponsiveRig>
            <ChronoClock progress={progress} seconds={seconds} status={status} />
            <ChronoCat status={status} />
          </ResponsiveRig>

          {/* Soft Daylight Shadow Catcher */}
          <ContactShadows
            position={[0, -3.25, 0]}
            opacity={0.28}
            scale={12}
            blur={3.0}
            far={4.5}
            color="#334155"
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
