import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

const WORD = 'SKILLTOPIA'.split('')
const BEATS = ['Think', 'Answer', 'Achieve']
const DURATION_MS = 1250
const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Editorial curtain loader that plays on initial load and refresh
 * without a numeric 1–100% counter. Skippable via click or keypress.
 */
export function Loader({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion()
  const [beat, setBeat] = useState(0)
  const [exit, setExit] = useState(false)
  const finishedRef = useRef(false)

  const finish = useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    setExit(true)
  }, [])

  useEffect(() => {
    if (reduce) {
      onDone()
      return
    }
    const start = performance.now()
    let waitTimer: ReturnType<typeof setTimeout> | undefined

    const ready = Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => window.addEventListener('load', r, { once: true })),
    ])
    ready.then(() => {
      const wait = Math.max(0, DURATION_MS - (performance.now() - start))
      waitTimer = setTimeout(finish, wait)
    })

    const fallback = setTimeout(finish, DURATION_MS + 400)
    const cyc = setInterval(() => setBeat((b) => (b + 1) % BEATS.length), 380)
    const onKey = () => finish()
    window.addEventListener('keydown', onKey, { once: true })

    return () => {
      if (waitTimer) clearTimeout(waitTimer)
      clearTimeout(fallback)
      clearInterval(cyc)
      window.removeEventListener('keydown', onKey)
    }
  }, [finish, onDone, reduce])

  if (reduce) return null

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label="Loading Skilltopia. Click or press any key to skip."
      onClick={finish}
      className="grain fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-ink"
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      animate={exit ? { clipPath: 'inset(0% 0% 100% 0%)' } : undefined}
      transition={{ duration: 0.55, ease: EASE }}
      onAnimationComplete={() => exit && onDone()}
    >
      {/* expanding gold orbit ring */}
      <motion.svg
        viewBox="0 0 200 200"
        className="pointer-events-none absolute h-[min(86vw,600px)] w-[min(86vw,600px)] text-royal"
        initial={{ rotate: -90, opacity: 0, scale: 0.88 }}
        animate={{ rotate: 180, opacity: exit ? 0 : 1, scale: exit ? 1.25 : 1 }}
        transition={{
          rotate: { duration: 4.5, ease: 'linear' },
          opacity: { duration: 0.45, ease: EASE },
          scale: { duration: 0.55, ease: EASE },
        }}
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
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.15, ease: EASE }}
        />
        <circle cx="100" cy="6" r="2.8" fill="#C9A45C" />
      </motion.svg>

      {/* wordmark + editorial beat */}
      <motion.div
        animate={exit ? { y: -32, opacity: 0 } : undefined}
        transition={{ duration: 0.4, ease: EASE }}
        className="relative flex flex-col items-center px-6 text-center"
      >
        <div className="display flex text-[clamp(1.75rem,5.2vw,4.2rem)] font-light text-ivory" aria-hidden>
          {WORD.map((c, i) => (
            <span key={i} className="inline-block overflow-hidden pb-[0.06em]">
              <motion.span
                className={`inline-block ${i >= 5 ? 'italic text-gold' : ''}`}
                initial={{ y: '110%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ delay: 0.06 + i * 0.032, duration: 0.65, ease: EASE }}
              >
                {c}
              </motion.span>
            </span>
          ))}
        </div>

        <div className="mt-5 flex items-center gap-3 text-mist">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
          <span className="relative inline-block h-[1.2em] min-w-[9ch] overflow-hidden text-center">
            {BEATS.map((w, i) => (
              <motion.span
                key={w}
                className="eyebrow absolute inset-x-0 top-0 whitespace-nowrap leading-none text-gold"
                animate={{
                  y: i === beat ? 0 : i === (beat + BEATS.length - 1) % BEATS.length ? -18 : 18,
                  opacity: i === beat ? 1 : 0,
                }}
                transition={{ duration: 0.3, ease: EASE }}
              >
                {w}
              </motion.span>
            ))}
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
        </div>
      </motion.div>

      <div className="absolute inset-x-6 bottom-8 flex items-center justify-between text-mist/70 md:inset-x-12">
        <span className="eyebrow text-[0.65rem]">Quiz competitions for schools</span>
        <span className="text-[0.7rem] tracking-widest uppercase text-ivory/45">Click anywhere to enter</span>
      </div>
    </motion.div>
  )
}
