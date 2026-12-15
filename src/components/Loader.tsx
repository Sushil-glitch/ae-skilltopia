import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { LogoMark } from './ui'

const WORD = 'SKILLTOPIA'.split('')
const DURATION_MS = 1250
const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Smooth editorial curtain loader on initial open & refresh.
 * Skippable via click or keypress; skipped under prefers-reduced-motion.
 */
export function Loader({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion()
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

    const fallback = setTimeout(finish, DURATION_MS + 350)
    const onKey = () => finish()
    window.addEventListener('keydown', onKey, { once: true })

    return () => {
      if (waitTimer) clearTimeout(waitTimer)
      clearTimeout(fallback)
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
      transition={{ duration: 0.6, ease: EASE }}
      onAnimationComplete={() => exit && onDone()}
    >
      {/* soft radial ambient glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(45% 45% at 50% 50%, rgba(107, 74, 154, 0.28), transparent 70%), radial-gradient(25% 25% at 50% 50%, rgba(201, 164, 92, 0.12), transparent 70%)',
        }}
        aria-hidden
      />

      {/* expanding gold orbit ring */}
      <motion.svg
        viewBox="0 0 200 200"
        className="pointer-events-none absolute h-[min(86vw,580px)] w-[min(86vw,580px)] text-royal"
        initial={{ rotate: -90, opacity: 0, scale: 0.9 }}
        animate={{ rotate: 180, opacity: exit ? 0 : 1, scale: exit ? 1.25 : 1 }}
        transition={{
          rotate: { duration: 4.5, ease: 'linear' },
          opacity: { duration: 0.45, ease: EASE },
          scale: { duration: 0.6, ease: EASE },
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
      </motion.svg>

      {/* emblem + wordmark + hairline */}
      <motion.div
        animate={exit ? { y: -28, opacity: 0 } : undefined}
        transition={{ duration: 0.4, ease: EASE }}
        className="relative flex flex-col items-center px-6 text-center"
      >
        <motion.div
          initial={{ scale: 0.6, opacity: 0, rotate: -25 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ duration: 0.65, ease: EASE }}
          className="mb-5"
        >
          <LogoMark size={44} />
        </motion.div>

        <div className="display flex text-[clamp(1.75rem,5.2vw,4.2rem)] font-light text-ivory" aria-hidden>
          {WORD.map((c, i) => (
            <span key={i} className="inline-block overflow-hidden pb-[0.06em]">
              <motion.span
                className={`inline-block ${i >= 5 ? 'italic text-gold' : ''}`}
                initial={{ y: '110%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ delay: 0.08 + i * 0.03, duration: 0.65, ease: EASE }}
              >
                {c}
              </motion.span>
            </span>
          ))}
        </div>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ delay: 0.25, duration: 0.85, ease: EASE }}
          className="mt-5 h-px w-36 origin-center bg-gradient-to-r from-transparent via-gold to-transparent"
          aria-hidden
        />

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.6, ease: EASE }}
          className="eyebrow mt-4 text-[0.65rem] text-mist"
        >
          Curiosity · Confidence · Competition
        </motion.p>
      </motion.div>

      <div className="absolute inset-x-6 bottom-8 flex items-center justify-between text-mist/70 md:inset-x-12">
        <span className="eyebrow text-[0.65rem]">Quiz competitions for schools</span>
        <span className="text-[0.7rem] tracking-widest uppercase text-ivory/45">Click anywhere to enter</span>
      </div>
    </motion.div>
  )
}
