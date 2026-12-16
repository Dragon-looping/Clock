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
  const shockwaveRef = useRef<THREE.Mesh>(null)
  const shockwaveMatRef = useRef<THREE.MeshBasicMaterial>(null)

  const isCompleted = status === 'completed'

  // 12 slim engraved hour markers
  const hourMarkers = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2
      const isCardinal = i % 3 === 0
      const radius = 2.47
      return {
        index: i,
        isCardinal,
        angle,
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        rotZ: angle + Math.PI / 2,
      }
    })
  }, [])

  // 4 delicate botanical leaf pairs at the cardinal points (12, 3, 6, 9 o'clock)
  const botanicalMotifs = useMemo(() => {
    return [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, idx) => ({
      idx,
      x: Math.cos(angle) * 2.65,
      y: Math.sin(angle) * 2.65,
      rotZ: angle - Math.PI / 2,
    }))
  }, [])

  const remainingFraction = Math.max(0.001, 1 - progress)
  const progressArc = isCompleted ? Math.PI * 2 : remainingFraction * Math.PI * 2

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (shockwaveRef.current && shockwaveMatRef.current) {
      if (isCompleted) {
        const wave = (t * 0.55) % 1
        const scale = 1 + wave * 1.15
        shockwaveRef.current.scale.set(scale, scale, 1)
        shockwaveMatRef.current.opacity = (1 - wave) * 0.4
        shockwaveRef.current.visible = true
      } else {
        shockwaveRef.current.visible = false
      }
    }
  })

  const secondAngle = -(seconds / 60) * Math.PI * 2 + Math.PI / 2

  return (
    <group position={[0, 0.1, 0]}>
      {/* Slim Warm Ivory Ceramic Outer Frame */}
      <mesh receiveShadow castShadow>
        <torusGeometry args={[2.65, 0.052, 32, 160]} />
        <meshPhysicalMaterial
          color="#f7f1e3"
          metalness={0.05}
          roughness={0.28}
          clearcoat={0.55}
          clearcoatRoughness={0.22}
        />
      </mesh>

      {/* Delicate Champagne-Gold Outer Rim (cat running path) */}
      <mesh position={[0, 0, 0.032]}>
        <torusGeometry args={[2.705, 0.014, 20, 160]} />
        <meshStandardMaterial
          color="#d8b467"
          metalness={0.78}
          roughness={0.24}
        />
      </mesh>

      {/* Soft Natural Wood-Inspired Inner Accent Ring */}
      <mesh position={[0, 0, 0.025]}>
        <torusGeometry args={[2.595, 0.013, 18, 160]} />
        <meshStandardMaterial
          color="#9b7853"
          metalness={0.08}
          roughness={0.58}
        />
      </mesh>

      {/* Subtle Sky-Blue Inner Reflection Hairline */}
      <mesh position={[0, 0, 0.042]}>
        <torusGeometry args={[2.56, 0.009, 16, 160]} />
        <meshPhysicalMaterial
          color="#9ad0ec"
          metalness={0.25}
          roughness={0.18}
          clearcoat={0.8}
        />
      </mesh>

      {/* Delicate Sky-Blue / Champagne-Gold Progress Arc */}
      <mesh position={[0, 0, 0.055]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[2.52, 0.012, 16, 160, progressArc]} />
        <meshStandardMaterial
          color={isCompleted ? '#d8b467' : '#6cb4db'}
          metalness={0.28}
          roughness={0.28}
        />
      </mesh>

      {/* Tiny Sunlit Golden Seconds Bead */}
      <mesh
        position={[
          Math.cos(secondAngle) * 2.52,
          Math.sin(secondAngle) * 2.52,
          0.068,
        ]}
      >
        <sphereGeometry args={[0.034, 16, 16]} />
        <meshStandardMaterial
          color="#e5c073"
          emissive="#c9973b"
          emissiveIntensity={0.35}
          metalness={0.6}
          roughness={0.2}
        />
      </mesh>

      {/* Engraved 12-Hour Tick Marks */}
      <group position={[0, 0, 0.03]}>
        {hourMarkers.map((marker) => (
          <mesh
            key={marker.index}
            position={[marker.x, marker.y, 0]}
            rotation={[0, 0, marker.rotZ]}
          >
            <boxGeometry
              args={[marker.isCardinal ? 0.022 : 0.012, marker.isCardinal ? 0.1 : 0.055, 0.01]}
            />
            <meshStandardMaterial
              color={marker.isCardinal ? '#c2984f' : '#9c8669'}
              metalness={0.45}
              roughness={0.35}
            />
          </mesh>
        ))}
      </group>

      {/* Small Handcrafted Botanical Leaf Motifs at Cardinal Points */}
      <group position={[0, 0, 0.056]}>
        {botanicalMotifs.map((motif) => (
          <group key={motif.idx} position={[motif.x, motif.y, 0]} rotation={[0, 0, motif.rotZ]}>
            <mesh position={[-0.045, 0, 0]} rotation={[0, 0, 0.55]} scale={[0.55, 1.35, 0.35]}>
              <sphereGeometry args={[0.028, 12, 12]} />
              <meshStandardMaterial color="#d8b467" metalness={0.7} roughness={0.26} />
            </mesh>
            <mesh position={[0.045, 0, 0]} rotation={[0, 0, -0.55]} scale={[0.55, 1.35, 0.35]}>
              <sphereGeometry args={[0.028, 12, 12]} />
              <meshStandardMaterial color="#d8b467" metalness={0.7} roughness={0.26} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Translucent Sunlit Glass Reflection Surface (lets frosted backdrop show through) */}
      <mesh position={[0, 0, -0.02]}>
        <circleGeometry args={[2.54, 128]} />
        <meshPhysicalMaterial
          color="#fffaf0"
          roughness={0.14}
          metalness={0.02}
          clearcoat={1}
          clearcoatRoughness={0.08}
          reflectivity={0.85}
          transparent
          opacity={0.18}
        />
      </mesh>

      {/* Gentle Champagne-Gold Completion Ripple */}
      <mesh ref={shockwaveRef} position={[0, 0, 0.1]} visible={false}>
        <ringGeometry args={[2.63, 2.71, 96]} />
        <meshBasicMaterial
          ref={shockwaveMatRef}
          color="#e5c073"
          transparent
          opacity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}
