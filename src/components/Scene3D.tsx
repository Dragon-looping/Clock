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
        camera={{ position: [0, 0.15, 7.8], fov: 44, near: 0.1, far: 50 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
      >
        <color attach="background" args={['#030306']} />
        <fog attach="fog" args={['#030306', 9, 23]} />

        {/* Key, Rim & Fill Lighting */}
        <ambientLight intensity={0.35} color="#1e1b2e" />
        <directionalLight
          position={[4, 6, 5]}
          intensity={1.6}
          color="#f8fafc"
          castShadow
        />
        <pointLight
          position={[-4, 2, 3]}
          intensity={14}
          distance={14}
          color="#9d4edd"
        />
        <pointLight
          position={[4.5, -2.5, 2.5]}
          intensity={10}
          distance={12}
          color="#f472b6"
        />
        <pointLight
          position={[2, 3.5, -2]}
          intensity={12}
          distance={10}
          color="#c084fc"
        />

        {/* Custom Studio Reflections for Metallic Chrome & Glossy Cat Fur */}
        <Environment resolution={256}>
          <group rotation={[-Math.PI / 4, 0, 0]}>
            <Lightformer
              form="ring"
              intensity={2.4}
              color="#c084fc"
              scale={[10, 10, 1]}
              position={[0, 5, -5]}
            />
            <Lightformer
              form="rect"
              intensity={1.8}
              color="#f8fafc"
              scale={[8, 2, 1]}
              position={[-6, 3, 4]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={2.2}
              color="#f472b6"
              scale={[6, 1.5, 1]}
              position={[6, -2, 3]}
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

          {/* Subtle Ground Shadow Catcher */}
          <ContactShadows
            position={[0, -3.25, 0]}
            opacity={0.55}
            scale={12}
            blur={2.8}
            far={4.5}
            color="#4c1d95"
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
