import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import type { MotionValue } from 'motion/react'

const SHARD_COUNT = 5

function Crystal({
  lowPower,
  reduce,
  scrollProgress,
}: {
  lowPower: boolean
  reduce: boolean
  scrollProgress: MotionValue<number>
}) {
  const groupRef = useRef<THREE.Group>(null)
  const shardsRef = useRef<THREE.Group>(null)
  const pointer = useRef({ x: 0, y: 0 })

  const { crystalGeo, shardGeo, goldMat, shardMat } = useMemo(() => {
    const crystalGeo = new THREE.IcosahedronGeometry(1.25, lowPower ? 0 : 1)
    const shardGeo = new THREE.OctahedronGeometry(0.13, 0)
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#d4ae64'),
      metalness: 1,
      roughness: 0.15,
      clearcoat: lowPower ? 0 : 1,
      clearcoatRoughness: 0.12,
      flatShading: true,
    })
    const shardMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f1dcaa'),
      metalness: 1,
      roughness: 0.18,
      flatShading: true,
    })
    return { crystalGeo, shardGeo, goldMat, shardMat }
  }, [lowPower])

  useEffect(() => {
    return () => {
      crystalGeo.dispose()
      shardGeo.dispose()
      goldMat.dispose()
      shardMat.dispose()
    }
  }, [crystalGeo, shardGeo, goldMat, shardMat])

  useEffect(() => {
    if (reduce || lowPower) return
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reduce, lowPower])

  const shardPositions = useMemo(
    () =>
      Array.from({ length: SHARD_COUNT }, (_, i) => {
        const angle = (i / SHARD_COUNT) * Math.PI * 2
        return {
          radius: 1.9 + (i % 2) * 0.35,
          angle,
          yOffset: ((i % 3) - 1) * 0.45,
          speed: 0.35 + i * 0.08,
        }
      }),
    [],
  )

  useFrame((state, delta) => {
    if (reduce || !groupRef.current) return
    const t = state.clock.elapsedTime
    const sp = scrollProgress.get()

    // Idle float + scroll drift
    const floatY = Math.sin(t * 0.9) * 0.14
    const targetY = floatY + sp * 1.6
    const targetScale = 1 - sp * 0.42

    groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, targetY, 4, delta)
    groupRef.current.scale.setScalar(THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 5, delta))

    // Mouse parallax + gentle idle spin + scroll spin
    const targetRotX = -pointer.current.y * 0.28 + Math.sin(t * 0.5) * 0.08
    const targetRotY = t * 0.25 + pointer.current.x * 0.4 + sp * 2.2
    groupRef.current.rotation.x = THREE.MathUtils.damp(groupRef.current.rotation.x, targetRotX, 4, delta)
    groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetRotY, 4, delta)

    if (shardsRef.current) {
      shardsRef.current.rotation.y = t * 0.22
      shardsRef.current.rotation.z = Math.sin(t * 0.4) * 0.12
    }
  })

  return (
    <group ref={groupRef}>
      <mesh geometry={crystalGeo} material={goldMat} />
      <group ref={shardsRef}>
        {shardPositions.map((s, i) => (
          <mesh
            key={i}
            geometry={shardGeo}
            material={shardMat}
            position={[Math.cos(s.angle) * s.radius, s.yOffset, Math.sin(s.angle) * s.radius]}
            rotation={[s.angle, s.angle * 0.5, 0]}
          />
        ))}
      </group>
    </group>
  )
}

export default function HeroScene({
  reduce,
  scrollProgress,
}: {
  reduce: boolean
  scrollProgress: MotionValue<number>
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(true)
  const [tabVisible, setTabVisible] = useState(true)
  const [lowPower, setLowPower] = useState(false)

  useEffect(() => {
    const checkPower = () => {
      const mobile = window.innerWidth < 768
      const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4
      setLowPower(mobile || lowCores)
    }
    checkPower()
    window.addEventListener('resize', checkPower, { passive: true })

    const onVis = () => setTabVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', onVis)

    const el = wrapRef.current
    let io: IntersectionObserver | undefined
    if (el) {
      io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 })
      io.observe(el)
    }

    return () => {
      window.removeEventListener('resize', checkPower)
      document.removeEventListener('visibilitychange', onVis)
      io?.disconnect()
    }
  }, [])

  const active = inView && tabVisible && !reduce

  return (
    <div ref={wrapRef} className="pointer-events-none absolute inset-0 z-0 opacity-85" aria-hidden>
      <Canvas
        dpr={[1, 1.5]}
        frameloop={active ? 'always' : 'demand'}
        camera={{ position: [0, 0, 5.4], fov: 42 }}
        gl={{ antialias: !lowPower, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.45} color="#ede6f7" />
        <directionalLight position={[4, 5, 4]} intensity={2.2} color="#f1dcaa" />
        <directionalLight position={[-4, -3, 2]} intensity={1.1} color="#6b4a9a" />
        <Environment resolution={128}>
          <Lightformer form="rect" intensity={3} position={[3, 3, 4]} scale={[6, 6, 1]} color="#f8e6b8" />
          <Lightformer form="circle" intensity={2} position={[-4, 2, -2]} scale={4} color="#8f6d33" />
          <Lightformer form="rect" intensity={1.5} position={[0, -4, 2]} scale={[8, 3, 1]} color="#503477" />
        </Environment>
        <Crystal lowPower={lowPower} reduce={reduce} scrollProgress={scrollProgress} />
      </Canvas>
    </div>
  )
}
