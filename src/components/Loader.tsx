import { useCallback, useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'

const WORD = 'SKILLTOPIA'.split('')
const CYCLE = ['Think', 'Answer', 'Achieve']
const MIN_MS = 950
const FALLBACK_MS = 1150

/** Plays once per session, capped at ~1.5s, and can be skipped via click or keypress. */
export function Loader({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion()
  const progress = useMotionValue(0)
  const pct = useTransform(progress, (v) => String(Math.round(v)).padStart(3, '0'))
  const width = useTransform(progress, (v) => `${v}%`)
  const ringProgress = useTransform(progress, [0, 100], [0, 1])
  const [word, setWord] = useState(0)
  const [exit, setExit] = useState(false)
  const finishedRef = useRef(false)

  const finish = useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    animate(progress, 100, { duration: 0.2, ease: 'easeOut' }).then(() => setExit(true))
  }, [progress])

  const skip = useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    progress.set(100)
    setExit(true)
  }, [progress])

  useEffect(() => {
    if (reduce) {
      onDone()
      return
    }
    const start = performance.now()
    // creep toward 90 while waiting for assets
    const creep = animate(progress, 90, { duration: MIN_MS / 1000, ease: [0.3, 0.1, 0.2, 1] })
    const ready = Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => window.addEventListener('load', r, { once: true })),
    ])
    let waitTimer: ReturnType<typeof setTimeout> | undefined
    ready.then(() => {
      const wait = Math.max(0, MIN_MS - (performance.now() - start))
      waitTimer = setTimeout(finish, wait)
    })
    const fallback = setTimeout(finish, FALLBACK_MS)
    const cyc = setInterval(() => setWord((w) => (w + 1) % CYCLE.length), 360)
    const onKey = () => skip()
    window.addEventListener('keydown', onKey, { once: true })
    return () => {
      creep.stop()
      if (waitTimer) clearTimeout(waitTimer)
      clearTimeout(fallback)
      clearInterval(cyc)
      window.removeEventListener('keydown', onKey)
    }
  }, [finish, onDone, progress, reduce, skip])

  if (reduce) return null

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label="Loading Skilltopia. Click or press any key to skip."
      onClick={skip}
      className="grain fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-ink"
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      animate={exit ? { clipPath: 'inset(0% 0% 100% 0%)' } : undefined}
      transition={{ duration: 0.35, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => exit && onDone()}
    >
      {/* rotating orbit ring */}
      <motion.svg
        viewBox="0 0 200 200"
        className="pointer-events-none absolute h-[min(86vw,620px)] w-[min(86vw,620px)] text-royal"
        initial={{ rotate: -90, opacity: 0, scale: 0.85 }}
        animate={{ rotate: 270, opacity: 1, scale: exit ? 1.4 : 1 }}
        transition={{ rotate: { duration: 6, ease: 'linear' }, opacity: { duration: 0.4 }, scale: { duration: 0.35, ease: [0.76, 0, 0.24, 1] } }}
        aria-hidden
      >
        <circle cx="100" cy="100" r="94" fill="none" stroke="currentColor" strokeWidth="0.6" />
        <motion.circle
          cx="100"
          cy="100"
          r="94"
          fill="none"
          stroke="#C9A45C"
          strokeWidth="1.2"
          strokeLinecap="round"
          style={{ pathLength: ringProgress }}
        />
        <circle cx="100" cy="6" r="3" fill="#C9A45C" />
      </motion.svg>

      <motion.div animate={exit ? { y: -40, opacity: 0 } : undefined} transition={{ duration: 0.3, ease: [0.76, 0, 0.24, 1] }} className="relative flex flex-col items-center px-6 text-center">
        <div className="display flex text-[clamp(1.75rem,5.2vw,4.2rem)] font-light text-ivory" aria-hidden>
          {WORD.map((c, i) => (
            <span key={i} className="inline-block [perspective:600px]">
              <motion.span
                className={`inline-block ${i >= 5 ? 'italic text-gold' : ''}`}
                initial={{ rotateX: -95, opacity: 0, y: '30%' }}
                animate={{ rotateX: 0, opacity: 1, y: '0%' }}
                style={{ transformOrigin: '50% 100%' }}
                transition={{ delay: 0.05 + i * 0.03, duration: 0.55, ease: [0.19, 1, 0.22, 1] }}
              >
                {c}
              </motion.span>
            </span>
          ))}
        </div>
        <div className="mt-5 inline-flex items-baseline justify-center gap-[0.55em] text-mist">
          <span className="eyebrow leading-none">Ready to</span>
          <span className="relative inline-block h-[1.15em] min-w-[9.5ch] overflow-hidden align-baseline text-left">
            {CYCLE.map((w, i) => (
              <motion.span
                key={w}
                className="eyebrow absolute left-0 top-0 whitespace-nowrap leading-none text-gold"
                animate={{ y: i === word ? 0 : i === (word + CYCLE.length - 1) % CYCLE.length ? -18 : 18, opacity: i === word ? 1 : 0 }}
                transition={{ duration: 0.3, ease: [0.19, 1, 0.22, 1] }}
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
