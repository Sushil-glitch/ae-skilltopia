import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

type Ctx = { scrollTo: (target: string | number, offset?: number) => void; lenis: () => Lenis | null }
const SmoothCtx = createContext<Ctx>({ scrollTo: () => {}, lenis: () => null })

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function SmoothScroll({ children, locked }: { children: ReactNode; locked: boolean }) {
  const ref = useRef<Lenis | null>(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const lenis = new Lenis({
      lerp: 0.075,
      smoothWheel: true,
      wheelMultiplier: 1.05,
      touchMultiplier: 1.25,
      syncTouch: true,
      anchors: { offset: -72 },
    })
    ref.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      ref.current = null
    }
  }, [])

  useEffect(() => {
    const l = ref.current
    document.documentElement.style.overflow = locked ? 'hidden' : ''
    if (!l) return
    if (locked) l.stop()
    else {
      l.start()
      ScrollTrigger.refresh()
    }
  }, [locked])

  const scrollTo = useCallback((target: string | number, offset = -72) => {
    const l = ref.current
    const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : null
    if (l) l.scrollTo(el ?? (target as number), { offset, duration: 1.4 })
    else if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    else if (typeof target === 'number') window.scrollTo({ top: target })
    if (el && typeof target === 'string') history.replaceState(null, '', target)
  }, [])

  return <SmoothCtx.Provider value={{ scrollTo, lenis: () => ref.current }}>{children}</SmoothCtx.Provider>
}

export const useSmooth = () => useContext(SmoothCtx)
