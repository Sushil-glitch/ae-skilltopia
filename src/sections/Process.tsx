import { useRef } from 'react'
import { motion, useScroll, useSpring } from 'motion/react'
import { PROCESS } from '../lib/content'
import { Eyebrow, MaskWords } from '../components/ui'

const WAVE = 'M20 0 C 38 60, 2 120, 20 180 S 38 300, 20 360 S 2 480, 20 540 S 38 660, 20 720 S 2 840, 20 900 S 38 960, 20 1000'

export function Process() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.6'] })
  const draw = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  return (
    <section id="process" className="relative overflow-hidden bg-ivory py-16 text-violet md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="max-w-3xl">
          <Eyebrow tone="royal">How it works</Eyebrow>
          <MaskWords text="From first hello to final buzzer." className="display mt-5 text-[clamp(2.4rem,5.4vw,4.8rem)] font-light" />
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-violet/70">A clear, collaborative path — so your team always knows what happens next.</p>
        </div>

        <div ref={ref} className="relative mt-12 md:mt-16">
          <div className="pointer-events-none absolute bottom-24 left-[22px] top-[26px] w-10 -translate-x-1/2 md:bottom-[6.75rem] md:left-1/2" aria-hidden>
            <svg viewBox="0 0 40 1000" preserveAspectRatio="none" className="h-full w-full">
              <path d={WAVE} fill="none" stroke="#16275a" strokeOpacity="0.14" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              <motion.path d={WAVE} fill="none" stroke="#e02e2b" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ pathLength: draw }} />
            </svg>
          </div>

          <ol className="relative space-y-10 md:space-y-4">
            {PROCESS.map((s, i) => {
              const right = i % 2 === 1
              return (
                <li key={s.title} className={`relative grid pl-16 md:grid-cols-2 md:pl-0 ${right ? '' : ''}`}>
                  <motion.span
                    className="absolute left-[22px] top-1 z-10 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-full border-2 border-gold bg-ivory text-sm font-bold text-royal md:left-1/2"
                    initial={{ scale: 0.4, backgroundColor: '#faf9f6', color: '#16275a' }}
                    whileInView={{ scale: 1, backgroundColor: '#e02e2b', color: '#faf9f6' }}
                    viewport={{ once: true, margin: '0px 0px -40% 0px' }}
                    transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                  >
                    {i + 1}
                  </motion.span>
                  <motion.div
                    className={`${right ? 'md:col-start-2 md:pl-20' : 'md:pr-20 md:text-right'}`}
                    initial={{ opacity: 0, rotateY: right ? -40 : 40, rotateX: 25, z: -120 }}
                    whileInView={{ opacity: 1, rotateY: 0, rotateX: 0, z: 0 }}
                    style={{ transformPerspective: 1000, transformOrigin: right ? '0% 50%' : '100% 50%' }}
                    viewport={{ once: true, margin: '0px 0px -25% 0px' }}
                    transition={{ duration: 1, ease: [0.19, 1, 0.22, 1] }}
                  >
                    <h3 className="display text-[clamp(2.4rem,5vw,4.4rem)] font-light">
                      <span className="italic text-royal">{s.title}</span>
                    </h3>
                    <p className={`mt-3 max-w-sm text-lg leading-relaxed text-violet/70 ${right ? '' : 'md:ml-auto'}`}>{s.body}</p>
                  </motion.div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
