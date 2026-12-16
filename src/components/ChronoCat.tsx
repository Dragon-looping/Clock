import { memo, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { TimerStatus } from '../hooks/useCountdown'
import { CatEnergyTrail } from './CatEnergyTrail'

interface ChronoCatProps {
  status: TimerStatus
}

export const CAT_ORBIT_RADIUS = 2.88
export const CAT_CLOCK_CENTER_Y = 0.1
export const CAT_ORBIT_SPEED = 0.58

export const ChronoCat = memo(function ChronoCat({ status }: ChronoCatProps) {
  const orbitGroupRef = useRef<THREE.Group>(null)
  const orbitAngleRef = useRef(Math.PI / 2)
  const stridePhaseRef = useRef(0)
  const bodyGroupRef = useRef<THREE.Group>(null)
  const headGroupRef = useRef<THREE.Group>(null)
  const tailGroupRef = useRef<THREE.Group>(null)
  const leftEyeRef = useRef<THREE.Group>(null)
  const rightEyeRef = useRef<THREE.Group>(null)
  const leftEarRef = useRef<THREE.Group>(null)
  const rightEarRef = useRef<THREE.Group>(null)

  const frontLeftLegRef = useRef<THREE.Group>(null)
  const frontRightLegRef = useRef<THREE.Group>(null)
  const rearLeftLegRef = useRef<THREE.Group>(null)
  const rearRightLegRef = useRef<THREE.Group>(null)

  const eyeMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const catAuraLightRef = useRef<THREE.PointLight>(null)
  const topGlowMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const hoveredRef = useRef(false)

  // Blink state stored in ref to avoid React re-renders in useFrame
  const blinkState = useRef({
    nextBlinkTime: 2.8,
    isBlinking: false,
    blinkStart: 0,
  })

  // Glossy luxury black fur material
  const furMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#07070c',
        roughness: 0.26,
        metalness: 0.2,
        clearcoat: 0.92,
        clearcoatRoughness: 0.14,
        sheen: 0.9,
        sheenRoughness: 0.3,
        sheenColor: new THREE.Color('#9d4edd'),
      }),
    []
  )

  // Sleek horizontal running tail geometry
  const tailGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.08, -0.22),
      new THREE.Vector3(0, 0.2, -0.44),
      new THREE.Vector3(0, 0.28, -0.64),
      new THREE.Vector3(0, 0.22, -0.78),
    ])
    return new THREE.TubeGeometry(curve, 28, 0.036, 12, false)
  }, [])

  useEffect(() => {
    return () => {
      furMaterial.dispose()
      tailGeometry.dispose()
      document.body.style.cursor = 'auto'
    }
  }, [furMaterial, tailGeometry])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const dt = Math.min(delta, 0.05)
    const isCompleted = status === 'completed'
    const angularSpeed = isCompleted ? CAT_ORBIT_SPEED * 1.35 : CAT_ORBIT_SPEED

    // Clockwise circular orbit around the outer clock ring
    orbitAngleRef.current -= dt * angularSpeed
    const angle = orbitAngleRef.current

    if (orbitGroupRef.current) {
      const x = Math.cos(angle) * CAT_ORBIT_RADIUS
      const y = CAT_CLOCK_CENTER_Y + Math.sin(angle) * CAT_ORBIT_RADIUS
      orbitGroupRef.current.position.set(x, y, 0.24)

      // Align local +Y radially outward and local +X along the clockwise tangent
      const tangentZ = angle - Math.PI / 2
      orbitGroupRef.current.rotation.z = tangentZ
      // Subtle inward bank toward the viewer for 3D depth
      orbitGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        orbitGroupRef.current.rotation.x,
        hoveredRef.current ? 0.14 : 0.06,
        dt * 5
      )
    }

    // Synchronized feline gallop cycle
    stridePhaseRef.current += dt * angularSpeed * 14.5
    const phase = stridePhaseRef.current

    if (frontLeftLegRef.current && frontRightLegRef.current) {
      frontLeftLegRef.current.rotation.x = Math.sin(phase) * 0.68
      frontRightLegRef.current.rotation.x = Math.sin(phase + 0.55) * 0.68
    }

    if (rearLeftLegRef.current && rearRightLegRef.current) {
      rearLeftLegRef.current.rotation.x = Math.sin(phase + Math.PI) * 0.74
      rearRightLegRef.current.rotation.x = Math.sin(phase + Math.PI + 0.55) * 0.74
    }

    if (bodyGroupRef.current) {
      bodyGroupRef.current.position.y = 0.34 + Math.abs(Math.sin(phase)) * 0.055
      bodyGroupRef.current.rotation.x = Math.cos(phase) * 0.09
    }

    if (tailGroupRef.current) {
      tailGroupRef.current.rotation.x = Math.sin(phase - 0.9) * 0.18
      tailGroupRef.current.rotation.y = Math.cos(phase * 0.5) * 0.14
    }

    if (headGroupRef.current) {
      headGroupRef.current.rotation.x = -Math.cos(phase) * 0.06 - 0.06
      headGroupRef.current.rotation.y = Math.sin(t * 1.1) * 0.06
    }

    if (leftEarRef.current && rightEarRef.current) {
      const earBob = Math.sin(phase * 2) * 0.045
      leftEarRef.current.rotation.z = 0.22 + earBob
      rightEarRef.current.rotation.z = -0.22 - earBob
    }

    // Natural occasional blinking
    const bs = blinkState.current
    if (!bs.isBlinking && t >= bs.nextBlinkTime) {
      bs.isBlinking = true
      bs.blinkStart = t
      bs.nextBlinkTime = t + 3.0 + Math.random() * 2.8
    }

    let eyeScaleY = 1
    if (bs.isBlinking) {
      const elapsed = t - bs.blinkStart
      const duration = 0.15
      if (elapsed >= duration) {
        bs.isBlinking = false
      } else {
        const phase = elapsed / duration
        eyeScaleY = Math.max(0.06, Math.abs(Math.cos(phase * Math.PI)))
      }
    }

    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = eyeScaleY
      rightEyeRef.current.scale.y = eyeScaleY
    }

    if (eyeMatRef.current) {
      eyeMatRef.current.emissiveIntensity = isCompleted
        ? 4.6 + Math.sin(t * 6) * 1.2
        : hoveredRef.current
          ? 4.4
          : 3.4
    }

    // Subtle neon pulse when passing the 12 o'clock top of the clock
    const topPass = Math.pow(Math.max(0, Math.sin(angle)), 6)
    if (catAuraLightRef.current) {
      catAuraLightRef.current.intensity = 1.6 + topPass * 3.8 + (isCompleted ? 1.5 : 0)
    }
    if (topGlowMatRef.current) {
      topGlowMatRef.current.opacity = topPass * 0.42
    }
  })

  return (
    <>
      <CatEnergyTrail
        orbitAngleRef={orbitAngleRef}
        orbitRadius={CAT_ORBIT_RADIUS}
        centerY={CAT_CLOCK_CENTER_Y}
      />

      {/* Subtle 12 o'clock zenith halo that glows as the cat passes the top */}
      <mesh position={[0, CAT_CLOCK_CENTER_Y + CAT_ORBIT_RADIUS - 0.1, 0.14]}>
        <ringGeometry args={[0.18, 0.42, 32]} />
        <meshBasicMaterial
          ref={topGlowMatRef}
          color="#c084fc"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <group
        ref={orbitGroupRef}
        position={[0, CAT_CLOCK_CENTER_Y + CAT_ORBIT_RADIUS, 0.24]}
        onPointerOver={(e) => {
          e.stopPropagation()
          hoveredRef.current = true
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          hoveredRef.current = false
          document.body.style.cursor = 'auto'
        }}
      >
        <pointLight
          ref={catAuraLightRef}
          position={[0, 0.25, 0.2]}
          color="#c084fc"
          intensity={1.6}
          distance={2.6}
        />
      {/* Cat model oriented along local +X (rotated +90deg around Y from +Z muzzle) */}
      <group rotation={[0, Math.PI / 2, 0]} scale={0.56}>
        <group ref={bodyGroupRef} position={[0, 0.34, 0]}>
          {/* Sleek Elongated Feline Torso */}
          <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.78, 1.45, 0.85]} material={furMaterial} castShadow>
            <capsuleGeometry args={[0.17, 0.32, 16, 24]} />
          </mesh>

          {/* Muscular Chest */}
          <mesh position={[0, 0.02, 0.22]} scale={[0.92, 0.95, 1.05]} material={furMaterial} castShadow>
            <sphereGeometry args={[0.165, 24, 24]} />
          </mesh>

          {/* Hindquarters */}
          <mesh position={[0, 0.03, -0.24]} scale={[0.88, 0.95, 1.05]} material={furMaterial} castShadow>
            <sphereGeometry args={[0.16, 24, 24]} />
          </mesh>

          {/* Neck */}
          <mesh position={[0, 0.16, 0.32]} rotation={[0.42, 0, 0]} material={furMaterial}>
            <cylinderGeometry args={[0.095, 0.125, 0.2, 20]} />
          </mesh>

          {/* Cyberpunk Neon Collar */}
          <mesh position={[0, 0.13, 0.3]} rotation={[Math.PI / 2 + 0.42, 0, 0]}>
            <torusGeometry args={[0.125, 0.013, 12, 32]} />
            <meshStandardMaterial
              color="#f472b6"
              emissive="#c084fc"
              emissiveIntensity={2.8}
              toneMapped={false}
            />
          </mesh>

          {/* Front Left Leg */}
          <group ref={frontLeftLegRef} position={[-0.1, -0.04, 0.24]}>
            <mesh position={[0, -0.14, 0]} material={furMaterial} castShadow>
              <capsuleGeometry args={[0.042, 0.22, 10, 14]} />
            </mesh>
            <mesh position={[0, -0.28, 0.03]} scale={[1, 0.65, 1.35]} material={furMaterial}>
              <sphereGeometry args={[0.046, 14, 14]} />
            </mesh>
          </group>

          {/* Front Right Leg */}
          <group ref={frontRightLegRef} position={[0.1, -0.04, 0.24]}>
            <mesh position={[0, -0.14, 0]} material={furMaterial} castShadow>
              <capsuleGeometry args={[0.042, 0.22, 10, 14]} />
            </mesh>
            <mesh position={[0, -0.28, 0.03]} scale={[1, 0.65, 1.35]} material={furMaterial}>
              <sphereGeometry args={[0.046, 14, 14]} />
            </mesh>
          </group>

          {/* Rear Left Leg */}
          <group ref={rearLeftLegRef} position={[-0.105, -0.02, -0.24]}>
            <mesh position={[0, -0.15, -0.02]} rotation={[-0.15, 0, 0]} material={furMaterial} castShadow>
              <capsuleGeometry args={[0.048, 0.24, 10, 14]} />
            </mesh>
            <mesh position={[0, -0.3, 0.02]} scale={[1, 0.65, 1.4]} material={furMaterial}>
              <sphereGeometry args={[0.048, 14, 14]} />
            </mesh>
          </group>

          {/* Rear Right Leg */}
          <group ref={rearRightLegRef} position={[0.105, -0.02, -0.24]}>
            <mesh position={[0, -0.15, -0.02]} rotation={[-0.15, 0, 0]} material={furMaterial} castShadow>
              <capsuleGeometry args={[0.048, 0.24, 10, 14]} />
            </mesh>
            <mesh position={[0, -0.3, 0.02]} scale={[1, 0.65, 1.4]} material={furMaterial}>
              <sphereGeometry args={[0.048, 14, 14]} />
            </mesh>
          </group>

          {/* Sculpted Feline Head */}
          <group ref={headGroupRef} position={[0, 0.27, 0.4]}>
            <mesh scale={[1.02, 0.92, 0.98]} material={furMaterial} castShadow>
              <sphereGeometry args={[0.175, 28, 28]} />
            </mesh>

            {/* Muzzle */}
            <mesh position={[0, -0.055, 0.14]} scale={[1, 0.8, 1.1]} material={furMaterial}>
              <sphereGeometry args={[0.068, 18, 18]} />
            </mesh>

            {/* Nose */}
            <mesh position={[0, -0.036, 0.205]} rotation={[0.3, 0, 0]}>
              <coneGeometry args={[0.015, 0.018, 3]} />
              <meshStandardMaterial color="#1f1633" metalness={0.5} roughness={0.2} />
            </mesh>

            {/* Left Ear */}
            <group ref={leftEarRef} position={[-0.11, 0.15, -0.02]} rotation={[0.12, -0.2, 0.22]}>
              <mesh material={furMaterial} castShadow>
                <coneGeometry args={[0.065, 0.17, 4]} />
              </mesh>
              <mesh position={[0, -0.01, 0.018]} scale={[0.55, 0.72, 0.35]}>
                <coneGeometry args={[0.055, 0.14, 4]} />
                <meshStandardMaterial
                  color="#c084fc"
                  emissive="#9d4edd"
                  emissiveIntensity={2.0}
                  toneMapped={false}
                />
              </mesh>
            </group>

            {/* Right Ear */}
            <group ref={rightEarRef} position={[0.11, 0.15, -0.02]} rotation={[0.12, 0.2, -0.22]}>
              <mesh material={furMaterial} castShadow>
                <coneGeometry args={[0.065, 0.17, 4]} />
              </mesh>
              <mesh position={[0, -0.01, 0.018]} scale={[0.55, 0.72, 0.35]}>
                <coneGeometry args={[0.055, 0.14, 4]} />
                <meshStandardMaterial
                  color="#c084fc"
                  emissive="#9d4edd"
                  emissiveIntensity={2.0}
                  toneMapped={false}
                />
              </mesh>
            </group>

            {/* Glowing Violet Almond Eyes */}
            <group ref={leftEyeRef} position={[-0.07, 0.015, 0.148]} rotation={[0, -0.24, 0.14]}>
              <mesh scale={[1.25, 0.78, 0.45]}>
                <sphereGeometry args={[0.031, 14, 14]} />
                <meshStandardMaterial
                  ref={eyeMatRef}
                  color="#e9d5ff"
                  emissive="#c084fc"
                  emissiveIntensity={3.2}
                  toneMapped={false}
                />
              </mesh>
              <mesh position={[0, 0, 0.014]} scale={[0.24, 0.85, 0.2]}>
                <sphereGeometry args={[0.024, 10, 10]} />
                <meshBasicMaterial color="#05030a" />
              </mesh>
            </group>

            <group ref={rightEyeRef} position={[0.07, 0.015, 0.148]} rotation={[0, 0.24, -0.14]}>
              <mesh scale={[1.25, 0.78, 0.45]}>
                <sphereGeometry args={[0.031, 14, 14]} />
                <meshStandardMaterial
                  color="#e9d5ff"
                  emissive="#c084fc"
                  emissiveIntensity={3.2}
                  toneMapped={false}
                />
              </mesh>
              <mesh position={[0, 0, 0.014]} scale={[0.24, 0.85, 0.2]}>
                <sphereGeometry args={[0.024, 10, 10]} />
                <meshBasicMaterial color="#05030a" />
              </mesh>
            </group>
          </group>

          {/* Flowing Tail */}
          <group ref={tailGroupRef} position={[0, 0.08, -0.34]}>
            <mesh geometry={tailGeometry} material={furMaterial} castShadow />
            <mesh position={[0, 0.22, -0.78]}>
              <sphereGeometry args={[0.038, 12, 12]} />
              <meshStandardMaterial
                color="#d8b4fe"
                emissive="#9d4edd"
                emissiveIntensity={1.8}
                toneMapped={false}
              />
            </mesh>
          </group>
        </group>
      </group>
    </group>
    </>
  )
})
