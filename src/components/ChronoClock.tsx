import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { TimerStatus } from '../hooks/useCountdown'

interface ChronoClockProps {
  progress: number
  seconds: number
  status: TimerStatus
}

export function ChronoClock({ progress, seconds, status }: ChronoClockProps) {
  const outerTicksRef = useRef<THREE.Group>(null)
  const midRingRef = useRef<THREE.Mesh>(null)
  const gyroRing1Ref = useRef<THREE.Mesh>(null)
  const gyroRing2Ref = useRef<THREE.Mesh>(null)
  const goldAccentMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const progressMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const shockwaveRef = useRef<THREE.Mesh>(null)
  const shockwaveMatRef = useRef<THREE.MeshBasicMaterial>(null)

  const isCompleted = status === 'completed'
  const isRunning = status === 'running'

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

  const remainingFraction = Math.max(0.001, 1 - progress)
  const progressArc = isCompleted ? Math.PI * 2 : remainingFraction * Math.PI * 2

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const speedMult = isCompleted ? 2.2 : isRunning ? 1.0 : 0.25

    if (outerTicksRef.current) {
      outerTicksRef.current.rotation.z -= delta * 0.05 * speedMult
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.z += delta * 0.12 * speedMult
    }
    if (gyroRing1Ref.current) {
      gyroRing1Ref.current.rotation.z += delta * 0.14 * speedMult
      gyroRing1Ref.current.rotation.x = Math.sin(t * 0.35) * 0.14
      gyroRing1Ref.current.rotation.y = Math.cos(t * 0.28) * 0.1
    }
    if (gyroRing2Ref.current) {
      gyroRing2Ref.current.rotation.z -= delta * 0.1 * speedMult
      gyroRing2Ref.current.rotation.x = Math.cos(t * 0.3) * 0.12
      gyroRing2Ref.current.rotation.y = Math.sin(t * 0.4) * 0.12
    }

    if (goldAccentMatRef.current) {
      goldAccentMatRef.current.emissiveIntensity = isCompleted
        ? 1.6 + Math.sin(t * 5.0) * 0.8
        : 0.45 + Math.sin(t * 2.0) * 0.15
    }

    if (progressMatRef.current) {
      progressMatRef.current.emissiveIntensity = isCompleted
        ? 2.2 + Math.cos(t * 5.0) * 0.9
        : 0.75 + Math.sin(t * 2.2) * 0.2
    }

    if (shockwaveRef.current && shockwaveMatRef.current) {
      if (isCompleted) {
        const wave = (t * 0.7) % 1
        const scale = 1 + wave * 1.4
        shockwaveRef.current.scale.set(scale, scale, 1)
        shockwaveMatRef.current.opacity = (1 - wave) * 0.55
        shockwaveRef.current.visible = true
      } else {
        shockwaveRef.current.visible = false
      }
    }
  })

  const secondAngle = -(seconds / 60) * Math.PI * 2 + Math.PI / 2

  return (
    <group position={[0, 0.1, 0]}>
      {/* Main Pearl-White Ceramic & Sunlit Glass Chassis Ring */}
      <mesh receiveShadow castShadow>
        <torusGeometry args={[2.65, 0.16, 32, 128]} />
        <meshPhysicalMaterial
          color="#f8fafc"
          metalness={0.18}
          roughness={0.18}
          clearcoat={0.9}
          clearcoatRoughness={0.12}
        />
      </mesh>

      {/* Warm Golden Outer Rim */}
      <mesh position={[0, 0, 0.08]}>
        <torusGeometry args={[2.79, 0.032, 20, 128]} />
        <meshStandardMaterial
          color="#fbbf24"
          metalness={0.86}
          roughness={0.2}
        />
      </mesh>

      {/* Subtle Sky-Blue Inner Chamfer */}
      <mesh position={[0, 0, 0.09]}>
        <torusGeometry args={[2.51, 0.025, 20, 128]} />
        <meshStandardMaterial
          color="#bae6fd"
          metalness={0.65}
          roughness={0.22}
        />
      </mesh>

      {/* Warm Golden Accent Ring */}
      <mesh position={[0, 0, 0.12]}>
        <torusGeometry args={[2.65, 0.022, 16, 128]} />
        <meshStandardMaterial
          ref={goldAccentMatRef}
          color="#fde68a"
          emissive="#f59e0b"
          emissiveIntensity={0.45}
          metalness={0.7}
          roughness={0.22}
        />
      </mesh>

      {/* Live Sky-Blue / Golden Progress Arc */}
      <mesh position={[0, 0, 0.15]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[2.32, 0.024, 16, 128, progressArc]} />
        <meshStandardMaterial
          ref={progressMatRef}
          color={isCompleted ? '#fbbf24' : '#38bdf8'}
          emissive={isCompleted ? '#f59e0b' : '#0ea5e9'}
          emissiveIntensity={0.75}
          roughness={0.2}
          metalness={0.3}
        />
      </mesh>

      {/* Sunlit Golden Seconds Pip */}
      <mesh
        position={[
          Math.cos(secondAngle) * 2.32,
          Math.sin(secondAngle) * 2.32,
          0.17,
        ]}
      >
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshStandardMaterial
          color="#fffbeb"
          emissive="#f59e0b"
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>

      {/* 60 Precision Tick Marks */}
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
              color={tick.isMajor ? '#f59e0b' : '#e2e8f0'}
              emissive={tick.isMajor ? '#d97706' : '#000000'}
              emissiveIntensity={tick.isMajor ? 0.35 : 0}
              metalness={0.65}
              roughness={0.25}
            />
          </mesh>
        ))}
      </group>

      {/* Counter-Rotating Inner Sky-Gold Frame */}
      <mesh ref={midRingRef} position={[0, 0, -0.14]}>
        <torusGeometry args={[2.12, 0.04, 16, 6]} />
        <meshStandardMaterial
          color="#e0f2fe"
          metalness={0.55}
          roughness={0.25}
        />
      </mesh>

      {/* 12 Golden Hour Gems */}
      <group position={[0, 0, -0.05]}>
        {orbitalNodes.map((node, idx) => (
          <mesh key={idx} position={[node.x, node.y, 0]}>
            <octahedronGeometry args={[0.045, 0]} />
            <meshStandardMaterial
              color="#fde68a"
              emissive="#f59e0b"
              emissiveIntensity={0.45}
              metalness={0.8}
              roughness={0.18}
            />
          </mesh>
        ))}
      </group>

      {/* Delicate Outer Sky-Glass Halo Rings */}
      <mesh ref={gyroRing1Ref} position={[0, 0, -0.22]}>
        <torusGeometry args={[3.02, 0.014, 12, 128]} />
        <meshStandardMaterial
          color="#bae6fd"
          metalness={0.75}
          roughness={0.2}
        />
      </mesh>

      <mesh ref={gyroRing2Ref} position={[0, 0, -0.28]}>
        <torusGeometry args={[3.18, 0.01, 12, 128]} />
        <meshStandardMaterial
          color="#fde68a"
          metalness={0.7}
          roughness={0.22}
          transparent
          opacity={0.75}
        />
      </mesh>

      {/* Frosted Sunlit Glass Aperture Core (ensures high digit contrast over bright sky) */}
      <mesh position={[0, 0, -0.12]}>
        <circleGeometry args={[2.28, 96]} />
        <meshPhysicalMaterial
          color="#0f172a"
          metalness={0.05}
          roughness={0.15}
          transparent
          opacity={0.42}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>

      {/* Completion Golden Shockwave Ring */}
      <mesh ref={shockwaveRef} position={[0, 0, 0.2]} visible={false}>
        <ringGeometry args={[2.58, 2.72, 96]} />
        <meshBasicMaterial
          ref={shockwaveMatRef}
          color="#fbbf24"
          transparent
          opacity={0.55}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}
