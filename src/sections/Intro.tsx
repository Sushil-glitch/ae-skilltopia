import { useRef } from 'react'
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from 'motion/react'
import { MANIFESTO, VALUES } from '../lib/content'
import { Eyebrow } from '../components/ui'

const HIGHLIGHT = new Set(['quiz', 'competitions', 'question', 'think', 'fast,', 'discover'])

function Word({ w, range, progress }: { w: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.14, 1])
  const key = w.toLowerCase().replace(/[—.]/g, '')
  return (
    <motion.span style={{ opacity }} className={`mr-[0.25em] inline-block ${HIGHLIGHT.has(key) ? 'italic text-gold' : ''}`}>
      {w}
    </motion.span>
  )
}

function wrap(min: number, max: number, v: number) {
  const r = max - min
  return ((((v - min) % r) + r) % r) + min
}

/** Scroll-velocity marquee: speed and skew react to how fast you scroll. */
function VelocityRow({ base, children }: { base: number; children: string[] }) {
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const { scrollY } = useScroll()
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const factor = useTransform(vel, [-2000, 0, 2000], [-4, 0, 4], { clamp: false })
  const skew = useTransform(vel, [-2500, 2500], [-8, 8])
  const dir = useRef(1)
  const pos = useTransform(x, (v) => `${wrap(-50, 0, v)}%`)

  useAnimationFrame((_, delta) => {
    if (reduce) return
    const f = factor.get()
    if (f < 0) dir.current = -1
    else if (f > 0) dir.current = 1
    x.set(x.get() + dir.current * base * (delta / 1000) * (1 + Math.abs(f)))
  })

  const row = [...children, ...children]
  return (
    <div className="overflow-hidden whitespace-nowrap">
      <motion.div style={{ x: pos, skewX: skew }} className="flex w-max">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
            {row.map((t, i) => (
              <span key={i} className="display flex items-center text-[clamp(3rem,9vw,8rem)] font-light">
                <span className={i % 2 ? 'italic text-transparent [-webkit-text-stroke:1px_var(--color-royal)]' : 'text-violet'}>{t}</span>
                <svg viewBox="0 0 24 24" className="mx-[0.35em] h-[0.4em] w-[0.4em] text-gold" aria-hidden>
                  <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="currentColor" />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  )
}

export function Intro() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = MANIFESTO.split(' ')

  return (
    <section id="about" className="relative overflow-hidden rounded-t-[2.5rem] bg-ivory py-24 text-violet md:rounded-t-[4rem] md:py-36">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-[220px_1fr] md:px-8">
        <div className="md:pt-3">
          <Eyebrow tone="royal">Introducing Skilltopia</Eyebrow>
        </div>
        <div ref={ref}>
          <p className="display text-[clamp(1.9rem,4.4vw,3.9rem)] font-light !leading-[1.12] !tracking-[-0.02em]">
            {words.map((w, i) => (
              <Word key={i} w={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
            ))}
          </p>
        </div>
      </div>
      <div className="mt-20 space-y-2 md:mt-28">
        <VelocityRow base={-2.2}>{VALUES}</VelocityRow>
        <VelocityRow base={2.2}>{[...VALUES].reverse()}</VelocityRow>
      </div>
    </section>
  )
}
