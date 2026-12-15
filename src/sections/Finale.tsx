import { useEffect, useRef } from 'react'
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { Button, Mascot } from '../components/ui'
import StickerSlapFooter from '../components/ui/sticker-slap-footer'
import { NAV_LINKS } from '../lib/content'
import { CONTACT_EMAIL } from '../lib/enquiry'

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
  return (
    <StickerSlapFooter
      wordmark="skilltopia"
      homeHref="#top"
      navLabel="quiz"
      navHref="#quiz"
      chatHref="#enquire"
      chatLabel="partner with us"
      jobsLabel="explore"
      jobs={[
        ...NAV_LINKS.map((l) => ({ title: l.label.toLowerCase(), href: `#${l.id}` })),
        { title: 'quiz elevate ↗', href: 'https://ae-elevate.vercel.app/' },
      ]}
      officeLabel="for schools"
      address={['hosted on your campus', 'written & stage rounds']}
      mapLabel="How it works"
      mapHref="#process"
      contactLabel="get in touch"
      email={CONTACT_EMAIL || 'hello@skilltopia.in'}
      copiedLabel="copied! talk soon"
      note="*an educational initiative for schools — built to spark curiosity."
      showTopBar={false}
      wordmarkStyle="display"
      fontDisplay="'Fraunces Variable', Georgia, serif"
      socials={[]}
      stickers={[
        { kind: 'burst', text: 'quiz!', x: 25, y: 66, size: 8.5, rotate: -14 },
        { kind: 'bulb', x: 38, y: 34, size: 7.8, rotate: 10 },
        { kind: 'bolt', x: 50, y: 62, size: 7.5, rotate: -8 },
        { kind: 'daisy', x: 60, y: 30, size: 8.2, rotate: 12 },
        { kind: 'bubble', text: 'think!', x: 68, y: 66, size: 8.5, rotate: -6 },
        { kind: 'trophy', x: 76, y: 38, size: 8.0, rotate: 11 },
      ]}
      credits={[]}
      height="auto"
      wordmarkMaxHeight="28svh"
      paper="#17132a"
      panel="#29243f"
      ink="#17132a"
      cream="#faf8f3"
      accent="#c9a45c"
      fontSans="'Manrope Variable', ui-sans-serif, system-ui, sans-serif"
    />
  )
}
