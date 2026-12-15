import { useEffect, useRef } from 'react'
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { ArrowUp } from 'lucide-react'
import { Button, LogoMark, Mascot, Magnetic } from '../components/ui'
import { NAV_LINKS } from '../lib/content'
import { CONTACT_EMAIL } from '../lib/enquiry'
import { useSmooth } from '../lib/smooth'

const EXPO = [0.19, 1, 0.22, 1] as const

export function FinalCTA() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const x = useMotionValue(50)
  const y = useMotionValue(50)
  const sx = useSpring(x, { stiffness: 90, damping: 20 })
  const sy = useSpring(y, { stiffness: 90, damping: 20 })
  const mask = useMotionTemplate`radial-gradient(circle at ${sx}% ${sy}%, #000 0, #000 14%, transparent 30%)`

  // on touch / no-hover devices the spotlight wanders on its own
  useEffect(() => {
    if (reduce || window.matchMedia('(hover: hover)').matches) return
    const a = animate(x, [20, 80, 50, 20], { duration: 8, repeat: Infinity, ease: 'easeInOut' })
    const b = animate(y, [30, 60, 80, 30], { duration: 6, repeat: Infinity, ease: 'easeInOut' })
    return () => (a.stop(), b.stop())
  }, [reduce, x, y])

  const move = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    x.set(((e.clientX - r.left) / r.width) * 100)
    y.set(((e.clientY - r.top) / r.height) * 100)
  }

  const Text = ({ className }: { className: string }) => (
    <p className={`display text-center text-[clamp(3.2rem,11vw,11rem)] font-light ${className}`}>
      Ready when <br />
      your <span className="italic">students</span> are.
    </p>
  )

  return (
    <section ref={ref} onPointerMove={move} className="grain relative overflow-hidden bg-ink py-28 md:py-40" aria-label="Get started">
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <div className="relative select-none" aria-hidden>
          <Text className="text-transparent [-webkit-text-stroke:1px_rgba(237,230,247,.22)]" />
          <motion.div className="absolute inset-0" style={{ WebkitMaskImage: reduce ? undefined : mask, maskImage: reduce ? undefined : mask }}>
            <Text className="gold-text" />
          </motion.div>
        </div>
        <h2 className="sr-only">Ready when your students are.</h2>
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 1, ease: EXPO }} className="mt-12 flex flex-col items-center gap-6 text-center">
          <p className="max-w-md text-lg text-mist">Give your students a stage to discover what they’re capable of.</p>
          <Button href="#enquire" className="!px-8 !py-4 text-base">Start a partnership</Button>
        </motion.div>
      </div>
      <Mascot className="absolute -bottom-4 right-4 hidden h-56 w-auto md:block lg:right-16" />
    </section>
  )
}

export function Footer() {
  const { scrollTo } = useSmooth()
  const letters = 'Skilltopia'.split('')
  return (
    <footer className="relative overflow-hidden bg-violet pt-20 text-ivory">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:grid-cols-[1.4fr_1fr_1fr_auto] md:px-8">
        <div>
          <div className="flex items-center gap-3">
            <LogoMark size={36} />
            <span className="display text-2xl">Skilltopia</span>
          </div>
          <p className="mt-5 max-w-xs leading-relaxed text-mist">Quiz competitions that spark curiosity, build confidence and celebrate achievement in schools.</p>
        </div>
        <nav aria-label="Footer">
          <p className="eyebrow mb-5 text-gold">Explore</p>
          <ul className="space-y-2.5">
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`} onClick={(e) => (e.preventDefault(), scrollTo(`#${l.id}`))} className="group relative inline-block text-ivory/75 transition-colors hover:text-ivory">
                  {l.label}
                  <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-gold transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="eyebrow mb-5 text-gold">Get in touch</p>
          <ul className="space-y-2.5 text-ivory/75">
            <li>
              <a href="#enquire" onClick={(e) => (e.preventDefault(), scrollTo('#enquire'))} className="hover:text-ivory">Partnership enquiry</a>
            </li>
            {CONTACT_EMAIL && (
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-ivory">{CONTACT_EMAIL}</a>
              </li>
            )}
          </ul>
        </div>
        <Magnetic strength={0.4}>
          <button onClick={() => scrollTo(0)} aria-label="Back to top" className="group relative grid h-28 w-28 place-items-center">
            <svg viewBox="0 0 100 100" className="absolute inset-0 animate-[spin_14s_linear_infinite] text-mist" aria-hidden>
              <defs>
                <path id="circ" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" />
              </defs>
              <text fontSize="9.5" letterSpacing="3.2" fill="currentColor" fontWeight="700">
                <textPath href="#circ">BACK TO TOP • BACK TO TOP •</textPath>
              </text>
            </svg>
            <span className="grid h-12 w-12 place-items-center rounded-full bg-gold text-ink transition-transform duration-500 group-hover:-translate-y-1">
              <ArrowUp size={18} />
            </span>
          </button>
        </Magnetic>
      </div>

      <div className="mx-auto mt-16 flex max-w-7xl flex-wrap justify-between gap-3 border-t border-ivory/10 px-5 py-6 text-xs text-ivory/50 md:px-8">
        <span>© {new Date().getFullYear()} Skilltopia. All rights reserved.</span>
        <span>An educational initiative for schools.</span>
      </div>

      <motion.div
        className="display pointer-events-none flex select-none justify-center overflow-hidden px-2 text-[clamp(4rem,20.5vw,22rem)] font-light leading-[0.78] text-ivory/[0.09]"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.05 }}
        aria-hidden
      >
        {letters.map((c, i) => (
          <motion.span
            key={i}
            className={i >= 5 ? 'italic' : ''}
            variants={{
              hidden: { y: '35%', opacity: 0 },
              show: { y: '8%', opacity: 1, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: i * 0.04 } },
            }}
          >
            {c}
          </motion.span>
        ))}
      </motion.div>
    </footer>
  )
}
