import { useEffect, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'

const WORD = 'SKILLTOPIA'.split('')
const CYCLE = ['Think', 'Answer', 'Achieve']
const MIN_MS = 1600
const FALLBACK_MS = 3200

/** Plays on every fresh load / refresh (component state only — no storage). */
export function Loader({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion()
  const progress = useMotionValue(0)
  const pct = useTransform(progress, (v) => String(Math.round(v)).padStart(3, '0'))
  const width = useTransform(progress, (v) => `${v}%`)
  const [word, setWord] = useState(0)
  const [exit, setExit] = useState(false)

  useEffect(() => {
    let finished = false
    const start = performance.now()
    const finish = () => {
      if (finished) return
      finished = true
      animate(progress, 100, { duration: 0.35, ease: 'easeOut' }).then(() => setExit(true))
    }
    // creep toward 90 while waiting for assets
    const creep = animate(progress, 90, { duration: reduce ? 0.3 : MIN_MS / 1000, ease: [0.3, 0.1, 0.2, 1] })
    const ready = Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => window.addEventListener('load', r, { once: true })),
    ])
    ready.then(() => {
      const wait = Math.max(0, (reduce ? 400 : MIN_MS) - (performance.now() - start))
      setTimeout(finish, wait)
    })
    const fallback = setTimeout(finish, FALLBACK_MS)
    const cyc = setInterval(() => setWord((w) => (w + 1) % CYCLE.length), 560)
    return () => {
      creep.stop()
      clearTimeout(fallback)
      clearInterval(cyc)
    }
  }, [progress, reduce])

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label="Loading Skilltopia"
      className="grain fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-ink"
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      animate={exit ? { clipPath: 'inset(0% 0% 100% 0%)' } : undefined}
      transition={{ duration: reduce ? 0.2 : 1, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => exit && onDone()}
    >
      {/* rotating orbit ring */}
      <motion.svg
        viewBox="0 0 200 200"
        className="absolute h-[min(70vw,520px)] w-[min(70vw,520px)] text-royal"
        initial={{ rotate: -90, opacity: 0, scale: 0.8 }}
        animate={{ rotate: 270, opacity: 1, scale: exit ? 1.6 : 1 }}
        transition={{ rotate: { duration: 6, ease: 'linear' }, opacity: { duration: 0.6 }, scale: { duration: 1, ease: [0.76, 0, 0.24, 1] } }}
        aria-hidden
      >
        <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeWidth="0.6" />
        <motion.circle
          cx="100"
          cy="100"
          r="92"
          fill="none"
          stroke="#C9A45C"
          strokeWidth="1.2"
          strokeLinecap="round"
          style={{ pathLength: useTransform(progress, [0, 100], [0, 1]) }}
        />
        <circle cx="100" cy="8" r="3" fill="#C9A45C" />
      </motion.svg>

      <motion.div animate={exit ? { y: -60, opacity: 0 } : undefined} transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }} className="relative flex flex-col items-center">
        <div className="display flex text-[clamp(2.6rem,9vw,7rem)] font-light text-ivory" aria-hidden>
          {WORD.map((c, i) => (
            <span key={i} className="inline-block [perspective:600px]">
              <motion.span
                className={`inline-block ${i >= 5 ? 'italic text-gold' : ''}`}
                initial={{ rotateX: -95, opacity: 0, y: '30%' }}
                animate={{ rotateX: 0, opacity: 1, y: '0%' }}
                style={{ transformOrigin: '50% 100%' }}
                transition={{ delay: 0.1 + i * 0.045, duration: 0.9, ease: [0.19, 1, 0.22, 1] }}
              >
                {c}
              </motion.span>
            </span>
          ))}
        </div>
        <div className="mt-6 flex h-6 items-center gap-3 overflow-hidden text-mist">
          <span className="eyebrow">Ready to</span>
          <span className="relative block h-6 w-24 overflow-hidden">
            {CYCLE.map((w, i) => (
              <motion.span
                key={w}
                className="eyebrow absolute left-0 top-1 text-gold"
                animate={{ y: i === word ? 0 : i === (word + CYCLE.length - 1) % CYCLE.length ? -24 : 24, opacity: i === word ? 1 : 0 }}
                transition={{ duration: 0.45, ease: [0.19, 1, 0.22, 1] }}
              >
                {w}?
              </motion.span>
            ))}
          </span>
        </div>
      </motion.div>

      <div className="absolute inset-x-6 bottom-8 flex items-end justify-between gap-6 text-mist md:inset-x-12">
        <span className="eyebrow">Quiz competitions for schools</span>
        <motion.span className="display text-5xl font-light tabular-nums text-ivory md:text-7xl">{pct}</motion.span>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-violet">
        <motion.div className="h-full bg-gold" style={{ width }} />
      </div>
    </motion.div>
  )
}
