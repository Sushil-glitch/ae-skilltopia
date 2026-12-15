import { useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { BENEFITS } from '../lib/content'
import { Eyebrow, MaskWords } from '../components/ui'

type Aud = 'students' | 'schools'
const THEMES = [
  'bg-royal text-ivory',
  'bg-gold text-ivory',
  'bg-lavender text-violet',
  'bg-ivory text-violet',
]

function Card({ i, n, item, progress }: { i: number; n: number; item: { title: string; body: string }; progress: MotionValue<number> }) {
  const scale = useTransform(progress, [i / n, 1], [1, 1 - (n - i) * 0.045])
  const rotateX = useTransform(progress, [i / n, 1], [0, i === n - 1 ? 0 : 12])
  const z = useTransform(progress, [i / n, 1], [0, -(n - i) * 40])

  return (
    <div className="sticky h-[44vh] min-h-[260px] max-h-[360px]" style={{ top: `calc(6.5rem + ${i * 1.4}rem)` }}>
      <motion.article
        style={{ scale, rotateX, z, transformPerspective: 1200 }}
        className={`relative flex h-[calc(100%-1.5rem)] origin-top flex-col justify-between overflow-hidden rounded-[2rem] p-7 shadow-[0_-20px_60px_-30px_rgba(0,0,0,.5)] md:p-9 ${THEMES[i % THEMES.length]}`}
      >
        <div className="flex items-start justify-between">
          <span className="eyebrow opacity-70">Benefit 0{i + 1}</span>
        </div>
        <div>
          <h3 className="display max-w-xl text-[clamp(2rem,4.4vw,3.8rem)] font-light">{item.title}</h3>
          <p className="mt-4 max-w-md text-base leading-relaxed opacity-80 md:text-lg">{item.body}</p>
        </div>
      </motion.article>
    </div>
  )
}

export function Benefits() {
  const [aud, setAud] = useState<Aud>('students')
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const items = BENEFITS[aud]

  return (
    <section id="benefits" className="grain relative bg-ink py-16 text-ivory md:py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>Why it matters</Eyebrow>
          <MaskWords text="Built for the stage, designed for growth." className="display mt-6 text-[clamp(2.6rem,5.4vw,5rem)] font-light" />
          <p className="mt-6 max-w-md text-lg leading-relaxed text-mist">A Skilltopia competition gives something to everyone in the hall — the students on stage and the school behind them.</p>
          <div role="tablist" aria-label="Benefits for" className="mt-10 inline-flex rounded-full bg-ivory/5 p-1.5 ring-1 ring-ivory/10">
            {([
              ['students', 'For students'],
              ['schools', 'For schools'],
            ] as const).map(([k, label]) => (
              <button
                key={k}
                role="tab"
                aria-selected={aud === k}
                aria-controls="benefit-cards"
                onClick={() => setAud(k)}
                className={`relative flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${aud === k ? 'text-ivory' : 'text-ivory/70 hover:text-ivory'}`}
              >
                {aud === k && <motion.span layoutId="aud-pill" className="absolute inset-0 rounded-full bg-gold" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <span className="relative">{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div ref={ref} id="benefit-cards" role="tabpanel" className="relative">
          <AnimatePresence mode="wait">
            <motion.div key={aud} initial={{ opacity: 0, y: 40, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.55, ease: [0.19, 1, 0.22, 1] }}>
              {items.map((it, i) => (
                <Card key={it.title} i={i} n={items.length} item={it} progress={scrollYProgress} />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
