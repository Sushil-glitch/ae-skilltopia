import { useEffect, useRef, type ReactNode } from 'react'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { GraduationCap } from 'lucide-react'
import { Button } from '../components/ui'
import { HeroStage } from './HeroStage'

const EXPO = [0.19, 1, 0.22, 1] as const

/** Each line flips up from below in 3D, like a card turning toward you. */
function Line({ children, i, ready, className = '' }: { children: ReactNode; i: number; ready: boolean; className?: string }) {
  return (
    <span className="block overflow-hidden pb-[0.08em] [perspective:800px]">
      <motion.span
        className={`block origin-bottom ${className}`}
        initial={{ y: '100%', rotateX: -80 }}
        animate={ready ? { y: '0%', rotateX: 0 } : undefined}
        transition={{ duration: 1.3, ease: EXPO, delay: 0.15 + i * 0.1 }}
      >
        {children}
      </motion.span>
    </span>
  )
}

export function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion() ?? false
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 18 })
  const sy = useSpring(my, { stiffness: 60, damping: 18 })

  useEffect(() => {
    if (reduce) return
    const move = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5)
      my.set(e.clientY / window.innerHeight - 0.5)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [mx, my, reduce])

  // cursor-responsive typography
  const wght = useTransform(sx, [-0.5, 0.5], [300, 800])
  const soft = useTransform(sy, [-0.5, 0.5], [100, 0])
  const fvs = useMotionTemplate`'opsz' 144, 'wght' ${wght}, 'SOFT' ${soft}, 'WONK' 1`
  const tx = useTransform(sx, (v) => v * -18)
  const ty = useTransform(sy, (v) => v * -12)
  const gx = useTransform(sx, (v) => `${60 + v * 30}%`)
  const gy = useTransform(sy, (v) => `${45 + v * 30}%`)
  const glow = useMotionTemplate`radial-gradient(55% 55% at ${gx} ${gy}, rgba(80,52,119,.6), transparent 70%)`

  // scroll-out: the whole hero tips back in 3D as you leave it
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const tilt = useTransform(scrollYProgress, [0, 1], [0, 18])
  const out = useTransform(scrollYProgress, [0, 1], [1, 0.88])
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0])

  return (
    <section ref={ref} id="top" className="grain relative overflow-hidden bg-ink [perspective:1600px]">
      <motion.div className="absolute inset-0" style={{ background: glow }} />
      {/* faint ruled lines, like an exam sheet */}
      <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_bottom,#ede6f7_1px,transparent_1px)] [background-size:100%_44px]" />

      <motion.div
        style={{ rotateX: tilt, scale: out, opacity: fade }}
        className="relative z-10 mx-auto grid min-h-[100svh] max-w-7xl origin-top items-center gap-10 px-5 pb-12 pt-28 md:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-6 lg:pb-14"
      >
        <div>
          <motion.div style={{ x: tx, y: ty }}>
            <motion.div
              className="eyebrow mb-6 flex items-center gap-3 text-gold"
              initial={{ opacity: 0, x: -20 }}
              animate={ready ? { opacity: 1, x: 0 } : undefined}
              transition={{ duration: 1, ease: EXPO, delay: 0.1 }}
            >
              <GraduationCap size={16} /> Quiz competitions for schools
            </motion.div>
            <h1 className="display text-[clamp(3.2rem,13vw,5.5rem)] font-light text-ivory lg:text-[clamp(4rem,7vw,8.4rem)]" aria-label="Where curious minds compete.">
              <Line i={0} ready={ready}>Where</Line>
              <Line i={1} ready={ready} className="pl-[0.5em]">
                <motion.span className="gold-text italic" style={{ fontVariationSettings: fvs }}>
                  curious
                </motion.span>
              </Line>
              <Line i={2} ready={ready}>
                minds <span className="font-normal">compete.</span>
              </Line>
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 1.1, ease: EXPO, delay: 0.65 }}
            className="mt-8 max-w-md"
          >
            <p className="text-[1.05rem] leading-relaxed text-mist">
              Skilltopia organises and conducts quiz competitions for schools — giving your students a stage for curiosity, confidence and achievement.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button href="#enquire">Host a competition</Button>
              <Button href="#quiz" variant="ghost">
                Try a sample quiz
              </Button>
            </div>
          </motion.div>
        </div>

        <div className="relative lg:-mr-6">
          <HeroStage ready={ready} />
        </div>
      </motion.div>
    </section>
  )
}
