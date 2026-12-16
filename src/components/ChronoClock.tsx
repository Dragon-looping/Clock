import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { TimerStatus } from '../hooks/useCountdown'

interface ChronoClockProps {
  progress: number // 0 to 1 elapsed
  seconds: number
  status: TimerStatus
}

export function ChronoClock({ progress, seconds, status }: ChronoClockProps) {
  const outerTicksRef = useRef<THREE.Group>(null)
  const midRingRef = useRef<THREE.Mesh>(null)
  const gyroRing1Ref = useRef<THREE.Mesh>(null)
  const gyroRing2Ref = useRef<THREE.Mesh>(null)
  const neonCoreRef = useRef<THREE.MeshStandardMaterial>(null)
  const neonAccentRef = useRef<THREE.MeshStandardMaterial>(null)
  const shockwaveRef = useRef<THREE.Mesh>(null)
  const shockwaveMatRef = useRef<THREE.MeshBasicMaterial>(null)

  const isCompleted = status === 'completed'
  const isRunning = status === 'running'

  // Precompute 60 precision tick marks around the clock perimeter
  const ticks = useMemo(() => {
    return Array.from({ length: 60 }, (_, i) => {
      const angle = (i / 60) * Math.PI * 2
      const isMajor = i % 5 === 0
      const radius = 2.48
      return {
        index: i,
        isMajor,
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        rotZ: angle + Math.PI / 2,
      }
    })
  }, [])

  // Precompute 12 orbital nodes
  const orbitalNodes = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2
      const radius = 2.84
      return {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
      }
    })
  }, [])

  // Remaining arc (sweeps from full 2*PI down to 0)
  const remainingFraction = Math.max(0.001, 1 - progress)
  const progressArc = isCompleted ? Math.PI * 2 : remainingFraction * Math.PI * 2

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const speedMult = isCompleted ? 2.6 : isRunning ? 1.0 : 0.25

    if (outerTicksRef.current) {
      outerTicksRef.current.rotation.z -= delta * 0.06 * speedMult
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.z += delta * 0.14 * speedMult
    }
    if (gyroRing1Ref.current) {
      gyroRing1Ref.current.rotation.z += delta * 0.18 * speedMult
      gyroRing1Ref.current.rotation.x = Math.sin(t * 0.35) * 0.16
      gyroRing1Ref.current.rotation.y = Math.cos(t * 0.28) * 0.12
    }
    if (gyroRing2Ref.current) {
      gyroRing2Ref.current.rotation.z -= delta * 0.12 * speedMult
      gyroRing2Ref.current.rotation.x = Math.cos(t * 0.3) * 0.14
      gyroRing2Ref.current.rotation.y = Math.sin(t * 0.4) * 0.15
    }

    // Pulse neon intensity
    if (neonCoreRef.current) {
      if (isCompleted) {
        const pulse = 2.5 + Math.sin(t * 6.0) * 1.8
        neonCoreRef.current.emissiveIntensity = pulse
        neonCoreRef.current.emissive.set('#e879f9')
      } else if (isRunning) {
        const beat = 1.8 + Math.sin(t * 3.14159) * 0.45
        neonCoreRef.current.emissiveIntensity = beat
        neonCoreRef.current.emissive.set('#9d4edd')
      } else {
        neonCoreRef.current.emissiveIntensity = 1.1 + Math.sin(t * 1.2) * 0.2
        neonCoreRef.current.emissive.set('#7b2cbf')
      }
    }

    if (neonAccentRef.current) {
      neonAccentRef.current.emissiveIntensity = isCompleted
        ? 3.2 + Math.cos(t * 6.0) * 1.5
        : 1.6 + Math.sin(t * 2.0) * 0.35
    }

    // Shockwave ring on completion
    if (shockwaveRef.current && shockwaveMatRef.current) {
      if (isCompleted) {
        const wave = (t * 0.75) % 1
        const scale = 1 + wave * 1.45
        shockwaveRef.current.scale.set(scale, scale, 1)
        shockwaveMatRef.current.opacity = (1 - wave) * 0.55
        shockwaveRef.current.visible = true
      } else {
        shockwaveRef.current.visible = false
      }
    }
  })

  // Subtle seconds-hand orbital pip
  const secondAngle = -(seconds / 60) * Math.PI * 2 + Math.PI / 2

  return (
    <group position={[0, 0.1, 0]}>
      {/* Main Obsidian Metallic Chassis Ring */}
      <mesh receiveShadow castShadow>
        <torusGeometry args={[2.65, 0.16, 32, 128]} />
        <meshStandardMaterial
          color="#0a0a10"
          metalness={0.88}
          roughness={0.22}
        />
      </mesh>

      {/* Brushed Chrome Outer Trim */}
      <mesh position={[0, 0, 0.08]}>
        <torusGeometry args={[2.79, 0.032, 20, 128]} />
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={0.96}
          roughness={0.14}
        />
      </mesh>

      {/* Brushed Chrome Inner Chamfer */}
      <mesh position={[0, 0, 0.09]}>
        <torusGeometry args={[2.51, 0.025, 20, 128]} />
        <meshStandardMaterial
          color="#94a3b8"
          metalness={0.92}
          roughness={0.18}
        />
      </mesh>

      {/* Primary Glowing Neon Purple Ring */}
      <mesh position={[0, 0, 0.12]}>
        <torusGeometry args={[2.65, 0.024, 16, 128]} />
        <meshStandardMaterial
          ref={neonCoreRef}
          color="#c084fc"
          emissive="#9d4edd"
          emissiveIntensity={2.0}
          toneMapped={false}
        />
      </mesh>

      {/* Live Countdown Progress Arc */}
      <mesh position={[0, 0, 0.15]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[2.32, 0.022, 16, 128, progressArc]} />
        <meshStandardMaterial
          ref={neonAccentRef}
          color="#f472b6"
          emissive={isCompleted ? '#f472b6' : '#a855f7'}
          emissiveIntensity={2.1}
          toneMapped={false}
        />
      </mesh>

      {/* Seconds Orbital Pip */}
      <mesh
        position={[
          Math.cos(secondAngle) * 2.32,
          Math.sin(secondAngle) * 2.32,
          0.17,
        ]}
      >
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#f472b6"
          emissiveIntensity={3.5}
          toneMapped={false}
        />
      </mesh>

      {/* Rotating 60 Precision Tick Marks */}
      <group ref={outerTicksRef} position={[0, 0, 0.06]}>
        {ticks.map((tick) => (
          <mesh
            key={tick.index}
            position={[tick.x, tick.y, 0]}
            rotation={[0, 0, tick.rotZ]}
          >
            <boxGeometry
              args={[tick.isMajor ? 0.032 : 0.014, tick.isMajor ? 0.16 : 0.08, 0.03]}
            />
            <meshStandardMaterial
              color={tick.isMajor ? '#e9d5ff' : '#475569'}
              emissive={tick.isMajor ? '#a855f7' : '#000000'}
              emissiveIntensity={tick.isMajor ? 1.5 : 0}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>

      {/* Counter-Rotating Segmented Inner Tech Ring */}
      <mesh ref={midRingRef} position={[0, 0, -0.14]}>
        <torusGeometry args={[2.12, 0.045, 16, 6]} />
        <meshStandardMaterial
          color="#13111c"
          metalness={0.9}
          roughness={0.25}
        />
      </mesh>

      {/* Orbital Satellite Nodes */}
      <group position={[0, 0, -0.05]}>
        {orbitalNodes.map((node, idx) => (
          <mesh key={idx} position={[node.x, node.y, 0]}>
            <octahedronGeometry args={[0.045, 0]} />
            <meshStandardMaterial
              color="#c084fc"
              emissive="#7e22ce"
              emissiveIntensity={1.6}
              metalness={0.7}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>

      {/* Gyroscope Accent Ring 1 */}
      <mesh ref={gyroRing1Ref} position={[0, 0, -0.22]}>
        <torusGeometry args={[3.02, 0.014, 12, 128]} />
        <meshStandardMaterial
          color="#64748b"
          metalness={0.95}
          roughness={0.15}
        />
      </mesh>

      {/* Gyroscope Accent Ring 2 */}
      <mesh ref={gyroRing2Ref} position={[0, 0, -0.28]}>
        <torusGeometry args={[3.18, 0.01, 12, 128]} />
        <meshStandardMaterial
          color="#a855f7"
          emissive="#7e22ce"
          emissiveIntensity={1.2}
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Holographic Smoked Glass Aperture Core */}
      <mesh position={[0, 0, -0.12]}>
        <circleGeometry args={[2.28, 96]} />
        <meshPhysicalMaterial
          color="#07050f"
          metalness={0.15}
          roughness={0.12}
          transparent
          opacity={0.72}
          clearcoat={1}
          clearcoatRoughness={0.1}
          reflectivity={0.9}
        />
      </mesh>

      {/* Subtle Backplate Depth Ring */}
      <mesh position={[0, 0, -0.35]}>
        <ringGeometry args={[1.6, 2.35, 64]} />
        <meshStandardMaterial
          color="#090714"
          metalness={0.85}
          roughness={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Completion Shockwave Ring */}
      <mesh ref={shockwaveRef} position={[0, 0, 0.2]} visible={false}>
        <ringGeometry args={[2.58, 2.72, 96]} />
        <meshBasicMaterial
          ref={shockwaveMatRef}
          color="#f472b6"
          transparent
          opacity={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}
