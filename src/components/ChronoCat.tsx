import { memo, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { TimerStatus } from '../hooks/useCountdown'

interface ChronoCatProps {
  status: TimerStatus
}

export const CAT_ORBIT_RADIUS = 2.86
export const CAT_CLOCK_CENTER_Y = 0.1
export const CAT_ORBIT_SPEED = 0.62

function createTabbyBodyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!

  // Rich warm orange fur base
  const grad = ctx.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, '#e3741c')
  grad.addColorStop(0.55, '#eb882d')
  grad.addColorStop(1, '#f8dfc2')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)

  // Darker orange mackerel tabby stripes
  ctx.strokeStyle = 'rgba(156, 54, 6, 0.72)'
  ctx.lineCap = 'round'
  for (let i = 0; i < 11; i++) {
    const x = 16 + i * 22
    ctx.lineWidth = 6 + (i % 2) * 2
    ctx.beginPath()
    ctx.moveTo(x, 12)
    ctx.quadraticCurveTo(x + (i % 2 === 0 ? 10 : -10), 95, x + 2, 185)
    ctx.stroke()
  }

  // Soft fur brush strokes
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 232, 200, 0.22)' : 'rgba(170, 62, 10, 0.16)'
    const fx = Math.random() * 256
    const fy = Math.random() * 256
    ctx.fillRect(fx, fy, 1.5, 5)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function createTabbyHeadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#ea8328'
  ctx.fillRect(0, 0, 256, 256)

  // Forehead tabby 'M' stripes
  ctx.strokeStyle = 'rgba(148, 48, 5, 0.78)'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath()
    ctx.moveTo(128 + i * 16, 42)
    ctx.quadraticCurveTo(128 + i * 19, 82, 128 + i * 14, 118)
    ctx.stroke()
  }

  // Cheek stripes
  for (let s = -1; s <= 1; s += 2) {
    for (let j = 0; j < 2; j++) {
      ctx.beginPath()
      ctx.moveTo(128 + s * 42, 138 + j * 16)
      ctx.quadraticCurveTo(128 + s * 76, 146 + j * 14, 128 + s * 98, 162 + j * 12)
      ctx.stroke()
    }
  }

  // Soft cream chin/lower face highlight
  const chinGrad = ctx.createRadialGradient(128, 195, 8, 128, 195, 65)
  chinGrad.addColorStop(0, 'rgba(255, 245, 230, 0.85)')
  chinGrad.addColorStop(1, 'rgba(255, 245, 230, 0)')
  ctx.fillStyle = chinGrad
  ctx.fillRect(0, 120, 256, 136)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function createTabbyTailTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#e87f24'
  ctx.fillRect(0, 0, 256, 128)

  // Alternating dark-orange tabby rings along the tail
  ctx.fillStyle = 'rgba(154, 52, 6, 0.78)'
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(14 + i * 30, 0, 13, 128)
  }

  // Cream tail tip
  const tipGrad = ctx.createLinearGradient(220, 0, 256, 0)
  tipGrad.addColorStop(0, 'rgba(255, 242, 222, 0)')
  tipGrad.addColorStop(1, 'rgba(255, 242, 222, 0.9)')
  ctx.fillStyle = tipGrad
  ctx.fillRect(216, 0, 40, 128)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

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

  const blinkState = useRef({
    nextBlinkTime: 2.5,
    isBlinking: false,
    blinkStart: 0,
  })

  const {
    bodyTexture,
    headTexture,
    tailTexture,
    bodyMaterial,
    headMaterial,
    tailMaterial,
    creamMaterial,
    pinkMaterial,
    eyeIrisMaterial,
    tailGeometry,
  } = useMemo(() => {
    const bTex = createTabbyBodyTexture()
    const hTex = createTabbyHeadTexture()
    const tTex = createTabbyTailTexture()

    const bMat = new THREE.MeshStandardMaterial({
      map: bTex,
      roughness: 0.78,
      metalness: 0.02,
    })

    const hMat = new THREE.MeshStandardMaterial({
      map: hTex,
      roughness: 0.76,
      metalness: 0.02,
    })

    const tMat = new THREE.MeshStandardMaterial({
      map: tTex,
      roughness: 0.78,
      metalness: 0.02,
    })

    const cMat = new THREE.MeshStandardMaterial({
      color: '#fff4e2',
      roughness: 0.82,
      metalness: 0.01,
    })

    const pMat = new THREE.MeshStandardMaterial({
      color: '#f48fb1',
      roughness: 0.45,
      metalness: 0.04,
    })

    const irisMat = new THREE.MeshStandardMaterial({
      color: '#d97706',
      emissive: '#92400e',
      emissiveIntensity: 0.25,
      roughness: 0.14,
      metalness: 0.1,
    })

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.08, -0.2),
      new THREE.Vector3(0, 0.22, -0.4),
      new THREE.Vector3(0, 0.34, -0.58),
      new THREE.Vector3(0, 0.38, -0.74),
    ])
    const tGeom = new THREE.TubeGeometry(curve, 28, 0.052, 14, false)

    return {
      bodyTexture: bTex,
      headTexture: hTex,
      tailTexture: tTex,
      bodyMaterial: bMat,
      headMaterial: hMat,
      tailMaterial: tMat,
      creamMaterial: cMat,
      pinkMaterial: pMat,
      eyeIrisMaterial: irisMat,
      tailGeometry: tGeom,
    }
  }, [])

  useEffect(() => {
    return () => {
      bodyTexture.dispose()
      headTexture.dispose()
      tailTexture.dispose()
      bodyMaterial.dispose()
      headMaterial.dispose()
      tailMaterial.dispose()
      creamMaterial.dispose()
      pinkMaterial.dispose()
      eyeIrisMaterial.dispose()
      tailGeometry.dispose()
    }
  }, [
    bodyTexture,
    headTexture,
    tailTexture,
    bodyMaterial,
    headMaterial,
    tailMaterial,
    creamMaterial,
    pinkMaterial,
    eyeIrisMaterial,
    tailGeometry,
  ])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const dt = Math.min(delta, 0.05)
    const speed = status === 'completed' ? CAT_ORBIT_SPEED * 1.4 : CAT_ORBIT_SPEED

    // Continuous clockwise 360-degree orbit (independent of timer pause/resume)
    orbitAngleRef.current -= dt * speed
    const angle = orbitAngleRef.current

    if (orbitGroupRef.current) {
      const x = Math.cos(angle) * CAT_ORBIT_RADIUS
      const y = CAT_CLOCK_CENTER_Y + Math.sin(angle) * CAT_ORBIT_RADIUS
      orbitGroupRef.current.position.set(x, y, 0.24)
      orbitGroupRef.current.rotation.z = angle - Math.PI / 2
      orbitGroupRef.current.rotation.x = 0.06
    }

    // Natural 4-leg kitten gallop synchronized to movement speed
    stridePhaseRef.current += dt * speed * 14.5
    const phase = stridePhaseRef.current

    if (frontLeftLegRef.current && frontRightLegRef.current) {
      frontLeftLegRef.current.rotation.x = Math.sin(phase) * 0.7
      frontRightLegRef.current.rotation.x = Math.sin(phase + 0.55) * 0.7
    }

    if (rearLeftLegRef.current && rearRightLegRef.current) {
      rearLeftLegRef.current.rotation.x = Math.sin(phase + Math.PI) * 0.76
      rearRightLegRef.current.rotation.x = Math.sin(phase + Math.PI + 0.55) * 0.76
    }

    if (bodyGroupRef.current) {
      bodyGroupRef.current.position.y = 0.34 + Math.abs(Math.sin(phase)) * 0.06
      bodyGroupRef.current.rotation.x = Math.cos(phase) * 0.1
    }

    if (tailGroupRef.current) {
      tailGroupRef.current.rotation.x = Math.sin(phase - 0.9) * 0.2
      tailGroupRef.current.rotation.y = Math.cos(phase * 0.5) * 0.16
    }

    if (headGroupRef.current) {
      headGroupRef.current.rotation.x = -Math.cos(phase) * 0.06 - 0.05
      headGroupRef.current.rotation.y = Math.sin(t * 1.1) * 0.07
    }

    if (leftEarRef.current && rightEarRef.current) {
      const earBounce = Math.sin(phase * 2) * 0.05
      leftEarRef.current.rotation.z = 0.24 + earBounce
      rightEarRef.current.rotation.z = -0.24 - earBounce
    }

    const bs = blinkState.current
    if (!bs.isBlinking && t >= bs.nextBlinkTime) {
      bs.isBlinking = true
      bs.blinkStart = t
      bs.nextBlinkTime = t + 2.8 + Math.random() * 2.6
    }

    let eyeScaleY = 1
    if (bs.isBlinking) {
      const elapsed = t - bs.blinkStart
      const duration = 0.15
      if (elapsed >= duration) {
        bs.isBlinking = false
      } else {
        eyeScaleY = Math.max(0.08, Math.abs(Math.cos((elapsed / duration) * Math.PI)))
      }
    }

    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = eyeScaleY
      rightEyeRef.current.scale.y = eyeScaleY
    }
  })

  return (
    <group
      ref={orbitGroupRef}
      position={[0, CAT_CLOCK_CENTER_Y + CAT_ORBIT_RADIUS, 0.24]}
    >
      {/* Kitten oriented along local +X */}
      <group rotation={[0, Math.PI / 2, 0]} scale={0.58}>
        <group ref={bodyGroupRef} position={[0, 0.34, 0]}>
          {/* Plump Kitten Torso */}
          <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.88, 1.32, 0.92]} material={bodyMaterial} castShadow>
            <capsuleGeometry args={[0.18, 0.26, 16, 24]} />
          </mesh>

          {/* Fluffy Cream Chest Bib */}
          <mesh position={[0, 0.02, 0.22]} scale={[0.85, 0.95, 0.8]} material={creamMaterial} castShadow>
            <sphereGeometry args={[0.145, 20, 20]} />
          </mesh>

          {/* Rounded Hindquarters */}
          <mesh position={[0, 0.02, -0.2]} scale={[0.92, 0.96, 1.02]} material={bodyMaterial} castShadow>
            <sphereGeometry args={[0.175, 22, 22]} />
          </mesh>

          {/* Neck */}
          <mesh position={[0, 0.15, 0.26]} rotation={[0.38, 0, 0]} material={bodyMaterial}>
            <cylinderGeometry args={[0.11, 0.135, 0.16, 20]} />
          </mesh>

          {/* Front Left Leg + Cream Paw */}
          <group ref={frontLeftLegRef} position={[-0.1, -0.04, 0.2]}>
            <mesh position={[0, -0.13, 0]} material={bodyMaterial} castShadow>
              <capsuleGeometry args={[0.048, 0.19, 12, 16]} />
            </mesh>
            <mesh position={[0, -0.26, 0.025]} scale={[1.05, 0.72, 1.32]} material={creamMaterial} castShadow>
              <sphereGeometry args={[0.056, 16, 16]} />
            </mesh>
          </group>

          {/* Front Right Leg + Cream Paw */}
          <group ref={frontRightLegRef} position={[0.1, -0.04, 0.2]}>
            <mesh position={[0, -0.13, 0]} material={bodyMaterial} castShadow>
              <capsuleGeometry args={[0.048, 0.19, 12, 16]} />
            </mesh>
            <mesh position={[0, -0.26, 0.025]} scale={[1.05, 0.72, 1.32]} material={creamMaterial} castShadow>
              <sphereGeometry args={[0.056, 16, 16]} />
            </mesh>
          </group>

          {/* Rear Left Leg + Cream Paw */}
          <group ref={rearLeftLegRef} position={[-0.11, -0.02, -0.2]}>
            <mesh position={[0, -0.14, -0.01]} rotation={[-0.14, 0, 0]} material={bodyMaterial} castShadow>
              <capsuleGeometry args={[0.054, 0.2, 12, 16]} />
            </mesh>
            <mesh position={[0, -0.28, 0.02]} scale={[1.05, 0.72, 1.36]} material={creamMaterial} castShadow>
              <sphereGeometry args={[0.058, 16, 16]} />
            </mesh>
          </group>

          {/* Rear Right Leg + Cream Paw */}
          <group ref={rearRightLegRef} position={[0.11, -0.02, -0.2]}>
            <mesh position={[0, -0.14, -0.01]} rotation={[-0.14, 0, 0]} material={bodyMaterial} castShadow>
              <capsuleGeometry args={[0.054, 0.2, 12, 16]} />
            </mesh>
            <mesh position={[0, -0.28, 0.02]} scale={[1.05, 0.72, 1.36]} material={creamMaterial} castShadow>
              <sphereGeometry args={[0.058, 16, 16]} />
            </mesh>
          </group>

          {/* Expressive Kitten Head */}
          <group ref={headGroupRef} position={[0, 0.28, 0.34]}>
            <mesh scale={[1.06, 0.96, 1.0]} material={headMaterial} castShadow>
              <sphereGeometry args={[0.205, 28, 28]} />
            </mesh>

            {/* Soft Chubby Cheeks */}
            <mesh position={[-0.11, -0.04, 0.09]} scale={[1, 0.85, 0.9]} material={headMaterial}>
              <sphereGeometry args={[0.09, 16, 16]} />
            </mesh>
            <mesh position={[0.11, -0.04, 0.09]} scale={[1, 0.85, 0.9]} material={headMaterial}>
              <sphereGeometry args={[0.09, 16, 16]} />
            </mesh>

            {/* Cream Whisker Pads / Muzzle */}
            <mesh position={[-0.042, -0.065, 0.165]} scale={[1, 0.85, 0.9]} material={creamMaterial}>
              <sphereGeometry args={[0.052, 16, 16]} />
            </mesh>
            <mesh position={[0.042, -0.065, 0.165]} scale={[1, 0.85, 0.9]} material={creamMaterial}>
              <sphereGeometry args={[0.052, 16, 16]} />
            </mesh>
            <mesh position={[0, -0.095, 0.15]} scale={[0.9, 0.65, 0.9]} material={creamMaterial}>
              <sphereGeometry args={[0.048, 14, 14]} />
            </mesh>

            {/* Cute Pink Nose */}
            <mesh position={[0, -0.038, 0.215]} rotation={[0.35, 0, Math.PI]}>
              <coneGeometry args={[0.022, 0.022, 3]} />
              <meshStandardMaterial color="#f2849e" roughness={0.35} />
            </mesh>

            {/* Delicate White Whiskers */}
            {[-1, 1].map((side) =>
              [-0.015, 0.008, 0.03].map((wy, idx) => (
                <mesh
                  key={`${side}-${idx}`}
                  position={[side * 0.11, -0.06 + wy, 0.16]}
                  rotation={[0, side * -0.18, side * (0.14 - idx * 0.12)]}
                >
                  <cylinderGeometry args={[0.0022, 0.001, 0.14, 6]} />
                  <meshBasicMaterial color="#fffaf0" />
                </mesh>
              ))
            )}

            {/* Large Upright Kitten Ears with Pink Inner Ears & Cream Tufts */}
            <group ref={leftEarRef} position={[-0.125, 0.175, -0.01]} rotation={[0.1, -0.18, 0.24]}>
              <mesh material={bodyMaterial} castShadow>
                <coneGeometry args={[0.088, 0.21, 5]} />
              </mesh>
              <mesh position={[0, -0.015, 0.026]} scale={[0.62, 0.76, 0.4]} material={pinkMaterial}>
                <coneGeometry args={[0.075, 0.18, 5]} />
              </mesh>
              <mesh position={[0.02, -0.045, 0.045]} scale={[0.5, 0.6, 0.4]} material={creamMaterial}>
                <sphereGeometry args={[0.045, 10, 10]} />
              </mesh>
            </group>

            <group ref={rightEarRef} position={[0.125, 0.175, -0.01]} rotation={[0.1, 0.18, -0.24]}>
              <mesh material={bodyMaterial} castShadow>
                <coneGeometry args={[0.088, 0.21, 5]} />
              </mesh>
              <mesh position={[0, -0.015, 0.026]} scale={[0.62, 0.76, 0.4]} material={pinkMaterial}>
                <coneGeometry args={[0.075, 0.18, 5]} />
              </mesh>
              <mesh position={[-0.02, -0.045, 0.045]} scale={[0.5, 0.6, 0.4]} material={creamMaterial}>
                <sphereGeometry args={[0.045, 10, 10]} />
              </mesh>
            </group>

            {/* Large Expressive Golden-Brown Eyes with Catchlights */}
            <group ref={leftEyeRef} position={[-0.082, 0.022, 0.172]} rotation={[0, -0.24, 0.08]}>
              {/* Dark Eyeliner Rim */}
              <mesh position={[0, 0, -0.004]} scale={[1.15, 1.12, 0.45]}>
                <sphereGeometry args={[0.045, 16, 16]} />
                <meshBasicMaterial color="#3b1d0a" />
              </mesh>
              {/* Golden-Amber Iris */}
              <mesh scale={[1.05, 1.02, 0.5]} material={eyeIrisMaterial}>
                <sphereGeometry args={[0.041, 18, 18]} />
              </mesh>
              {/* Pupil */}
              <mesh position={[0, 0, 0.016]} scale={[0.48, 0.78, 0.25]}>
                <sphereGeometry args={[0.03, 14, 14]} />
                <meshBasicMaterial color="#140903" />
              </mesh>
              {/* Anime White Catchlight */}
              <mesh position={[0.013, 0.015, 0.023]}>
                <sphereGeometry args={[0.01, 10, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>

            <group ref={rightEyeRef} position={[0.082, 0.022, 0.172]} rotation={[0, 0.24, -0.08]}>
              <mesh position={[0, 0, -0.004]} scale={[1.15, 1.12, 0.45]}>
                <sphereGeometry args={[0.045, 16, 16]} />
                <meshBasicMaterial color="#3b1d0a" />
              </mesh>
              <mesh scale={[1.05, 1.02, 0.5]} material={eyeIrisMaterial}>
                <sphereGeometry args={[0.041, 18, 18]} />
              </mesh>
              <mesh position={[0, 0, 0.016]} scale={[0.48, 0.78, 0.25]}>
                <sphereGeometry args={[0.03, 14, 14]} />
                <meshBasicMaterial color="#140903" />
              </mesh>
              <mesh position={[0.013, 0.015, 0.023]}>
                <sphereGeometry args={[0.01, 10, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          </group>

          {/* Fluffy Striped Tabby Tail */}
          <group ref={tailGroupRef} position={[0, 0.06, -0.32]}>
            <mesh geometry={tailGeometry} material={tailMaterial} castShadow />
          </group>
        </group>
      </group>
    </group>
  )
})
