import { useEffect, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring } from 'motion/react'

/** Gold scroll progress bar pinned to the very top of the viewport. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 30, restDelta: 0.001 })

  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[95] h-[2px] origin-left bg-gradient-to-r from-[#8f6d33] via-gold to-[#f1dcaa]"
    />
  )
}

/** Desktop-only custom cursor: small gold dot + soft ring that grows over interactive elements. */
export function CustomCursor() {
  const reduce = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hovering, setHovering] = useState(false)

  const mx = useMotionValue(-100)
  const my = useMotionValue(-100)
  const rx = useSpring(mx, { stiffness: 220, damping: 24, mass: 0.4 })
  const ry = useSpring(my, { stiffness: 220, damping: 24, mass: 0.4 })

  useEffect(() => {
    const check = () => {
      const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
      const wide = window.innerWidth >= 768
      const lowPower = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4
      setEnabled(!reduce && fine && wide && !lowPower)
    }
    check()
    window.addEventListener('resize', check, { passive: true })
    return () => window.removeEventListener('resize', check)
  }, [reduce])

  useEffect(() => {
    if (!enabled) return
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX)
      my.set(e.clientY)
      setVisible(true)
      const target = e.target as HTMLElement | null
      setHovering(!!target?.closest('a, button, [role="button"], input, select, textarea'))
    }
    const onLeave = () => setVisible(false)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [enabled, mx, my])

  if (!enabled) return null

  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[110] -ml-1 -mt-1 h-2 w-2 rounded-full bg-gold"
        style={{ x: mx, y: my, opacity: visible ? 1 : 0 }}
        animate={{ scale: hovering ? 0.6 : 1 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[109] -ml-4 -mt-4 h-8 w-8 rounded-full border border-gold/55 bg-gold/[0.04]"
        style={{ x: rx, y: ry, opacity: visible ? 1 : 0 }}
        animate={{ scale: hovering ? 1.8 : 1, borderColor: hovering ? 'rgba(201,164,92,0.9)' : 'rgba(201,164,92,0.5)' }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      />
    </>
  )
}
