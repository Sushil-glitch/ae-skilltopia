import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Info } from 'lucide-react'
import { COMPETITION } from '../lib/content'
import { Eyebrow, MaskWords, Tilt } from '../components/ui'

gsap.registerPlugin(ScrollTrigger)

const GLYPHS: Record<string, string> = {
  pen: 'M14 86 L70 30 L86 46 L30 102 L12 106 Z M62 38 L78 54',
  grid: 'M14 14 H50 V50 H14 Z M64 14 H100 V50 H64 Z M14 64 H50 V100 H14 Z M64 64 H100 V100 H64 Z',
  bolt: 'M62 8 L22 64 H54 L46 106 L92 44 H58 Z',
  crown: 'M12 86 L20 30 L42 56 L57 20 L72 56 L94 30 L102 86 Z M12 100 H102',
}

function StageCard({ s, i }: { s: (typeof COMPETITION.stages)[number]; i: number }) {
  return (
    <article className="group relative flex h-full min-h-[420px] w-full shrink-0 flex-col justify-between overflow-hidden rounded-[2rem] bg-ivory/[0.04] p-7 ring-1 ring-ivory/10 transition-colors duration-500 hover:bg-royal/40 md:p-9 lg:w-[min(32vw,440px)]">
      <div className="flex items-start justify-between">
        <span className="eyebrow text-gold">{s.kicker}</span>
        <svg viewBox="0 0 114 114" className="h-20 w-20 text-gold" aria-hidden>
          <path d={GLYPHS[s.glyph]} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" pathLength={1} className="stage-glyph [stroke-dasharray:1] [stroke-dashoffset:0]" />
        </svg>
      </div>
      <span className="display pointer-events-none absolute -bottom-10 -right-2 text-[12rem] font-light text-ivory/[0.05] transition-transform duration-700 group-hover:-translate-y-4">0{i + 1}</span>
      <div className="relative">
        <h3 className="display text-4xl font-normal text-ivory md:text-5xl">{s.title}</h3>
        <p className="mt-4 max-w-sm leading-relaxed text-mist">{s.body}</p>
      </div>
    </article>
  )
}

export function Competition() {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const el = track.current!
        const dist = () => el.scrollWidth - window.innerWidth
        const tween = gsap.to(el, {
          x: () => -dist(),
          ease: 'none',
          scrollTrigger: {
            trigger: section.current,
            start: 'top top',
            end: () => `+=${dist()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (st) => gsap.set(bar.current, { scaleX: st.progress }),
          },
        })
        gsap.utils.toArray<HTMLElement>('.stage').forEach((card) => {
          gsap.from(card.querySelector('.stage-glyph'), {
            strokeDashoffset: 1,
            duration: 1.4,
            ease: 'power2.out',
            scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 85%' },
          })
          gsap.from(card, { rotationY: -38, z: -220, transformPerspective: 1400, transformOrigin: '0% 50%', ease: 'none', scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'left 55%', scrub: true } })
        })
      })
      mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('.stage').forEach((card) => {
          gsap.from(card, { rotationX: 35, y: 60, opacity: 0, transformPerspective: 1000, transformOrigin: '50% 0%', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 85%' } })
          gsap.from(card.querySelector('.stage-glyph'), { strokeDashoffset: 1, duration: 1.4, scrollTrigger: { trigger: card, start: 'top 75%' } })
        })
      })
    }, section)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={section} id="competition" className="grain relative overflow-hidden bg-violet text-ivory lg:h-screen">
      <div ref={track} className="relative flex flex-col gap-6 px-5 py-24 md:px-8 lg:h-full lg:w-max lg:flex-row lg:items-center lg:gap-8 lg:py-0 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-[10vw]">
        <div className="flex shrink-0 flex-col justify-center lg:w-[min(44vw,620px)] lg:pr-10">
          <Eyebrow>Featured competition</Eyebrow>
          <MaskWords text={COMPETITION.title} className="display mt-6 text-[clamp(2.8rem,6vw,5.6rem)] font-light" />
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-mist">{COMPETITION.intro}</p>
          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-ivory/10 pt-6">
            {COMPETITION.facts.map((f) => (
              <div key={f.label}>
                <dt className="eyebrow text-[0.62rem] text-ivory/50">{f.label}</dt>
                <dd className="mt-2 text-sm font-semibold leading-snug text-ivory md:text-base">{f.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 flex max-w-lg gap-2.5 text-sm leading-relaxed text-ivory/55">
            <Info size={16} className="mt-0.5 shrink-0 text-gold" /> {COMPETITION.note}
          </p>
        </div>
        {COMPETITION.stages.map((s, i) => (
          <div key={s.title} className="stage lg:h-[62vh]">
            <Tilt max={7} className="h-full">
              <StageCard s={s} i={i} />
            </Tilt>
          </div>
        ))}
      </div>
      <div className="absolute inset-x-8 bottom-8 hidden h-px bg-ivory/10 lg:block">
        <div ref={bar} className="h-full origin-left scale-x-0 bg-gold" />
      </div>
    </section>
  )
}
