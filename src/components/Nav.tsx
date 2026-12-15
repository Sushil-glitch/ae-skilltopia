import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { NAV_LINKS } from '../lib/content'
import { useSmooth } from '../lib/smooth'
import { Button, LogoMark } from './ui'

export function Nav({ ready }: { ready: boolean }) {
  const { scrollY } = useScroll()
  const { scrollTo } = useSmooth()
  const [hidden, setHidden] = useState(false)
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(y > prev && y > 240 && !open)
    setSolid(y > 40)
  })

  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.id)
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const go = (id: string) => {
    setOpen(false)
    scrollTo(`#${id}`)
  }

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: ready && !hidden ? 0 : -100 }}
        transition={{ duration: 0.7, ease: [0.19, 1, 0.22, 1], delay: ready && !solid ? 0.9 : 0 }}
        className="fixed inset-x-0 top-0 z-50 px-4 pt-4 md:px-8"
      >
        <nav
          aria-label="Primary"
          className={`mx-auto flex max-w-7xl items-center justify-between rounded-full py-2 pl-4 pr-2 transition-[background,box-shadow,backdrop-filter] duration-500 ${
            solid || open ? 'bg-ink/70 shadow-[0_10px_40px_-20px_rgba(0,0,0,.6)] ring-1 ring-ivory/10 backdrop-blur-xl' : ''
          }`}
        >
          <a href="#top" onClick={(e) => (e.preventDefault(), setOpen(false), scrollTo(0))} className="flex items-center gap-2.5 text-ivory">
            <LogoMark />
            <span className="display text-xl font-medium tracking-tight">Skilltopia</span>
          </a>
          <ul className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  onClick={(e) => (e.preventDefault(), go(l.id))}
                  className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${active === l.id ? 'text-ivory' : 'text-ivory/75 hover:text-ivory'}`}
                >
                  {active === l.id && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-gold" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                  <span className="relative">{l.label}</span>
                </a>
              </li>
            ))}
            <li>
              <a
                href="https://ae-elevate.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-gold transition-colors hover:text-ivory"
              >
                <span>Quiz Elevate</span>
                <ArrowUpRight size={14} />
              </a>
            </li>
          </ul>
          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <Button href="#enquire" className="!px-5 !py-2.5 text-sm">
                Partner with us
              </Button>
            </div>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="relative grid h-11 w-11 place-items-center rounded-full bg-ivory/10 text-ivory lg:hidden"
            >
              <span className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-500 ${open ? 'rotate-45' : '-translate-y-1'}`} />
              <span className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-500 ${open ? '-rotate-45' : 'translate-y-1'}`} />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="grain fixed inset-0 z-40 flex flex-col justify-end bg-royal px-6 pb-10 pt-28 lg:hidden"
            initial={{ clipPath: 'circle(0% at 92% 40px)' }}
            animate={{ clipPath: 'circle(150% at 92% 40px)' }}
            exit={{ clipPath: 'circle(0% at 92% 40px)' }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="space-y-1">
              {[...NAV_LINKS, { id: 'enquire', label: 'Partner with us' }].map((l, i) => (
                <li key={l.id} className="overflow-hidden">
                  <motion.a
                    href={`#${l.id}`}
                    onClick={(e) => (e.preventDefault(), go(l.id))}
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.25 + i * 0.06, duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
                    className="display flex items-baseline gap-4 py-1 text-[clamp(2.4rem,11vw,4rem)] text-ivory"
                  >
                    <span className="font-sans text-xs tracking-widest text-gold">0{i + 1}</span>
                    {l.label}
                  </motion.a>
                </li>
              ))}
              <li className="overflow-hidden">
                <motion.a
                  href="https://ae-elevate.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.25 + (NAV_LINKS.length + 1) * 0.06, duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
                  className="display flex items-baseline gap-4 py-1 text-[clamp(2.4rem,11vw,4rem)] text-gold"
                >
                  <span className="font-sans text-xs tracking-widest text-ivory/60">0{NAV_LINKS.length + 2}</span>
                  <span>Quiz Elevate</span>
                  <ArrowUpRight size={24} className="self-center" />
                </motion.a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
