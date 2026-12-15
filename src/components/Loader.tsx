import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

const DURATION_MS = 1200
const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Minimal curtain loader showing only the Skilltopia gold loader mark
 * on initial open & refresh. Skippable via click or keypress.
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

    const waitForImages = () =>
      Promise.all(
        Array.from(document.images).map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>((resolve) => {
                img.addEventListener('load', () => resolve(), { once: true })
                img.addEventListener('error', () => resolve(), { once: true })
              }),
        ),
      )

    const ready = Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => window.addEventListener('load', r, { once: true })),
      waitForImages(),
    ])
    ready.then(() => {
      const wait = Math.max(0, DURATION_MS - (performance.now() - start))
      waitTimer = setTimeout(finish, wait)
    })

    const fallback = setTimeout(finish, 2500)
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
      className="grain fixed inset-0 z-[100] flex cursor-pointer items-center justify-center overflow-hidden bg-ink"
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      animate={exit ? { clipPath: 'inset(0% 0% 100% 0%)' } : undefined}
      transition={{ duration: 0.55, ease: EASE }}
      onAnimationComplete={() => exit && onDone()}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(45% 45% at 50% 50%, rgba(44, 74, 117, 0.28), transparent 70%), radial-gradient(25% 25% at 50% 50%, rgba(200, 169, 110, 0.12), transparent 70%)',
        }}
        aria-hidden
      />
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: exit ? 0.94 : 1, opacity: exit ? 0 : 1 }}
        transition={{ duration: 0.45, ease: EASE }}
        className="relative flex flex-col items-center gap-6 px-6 text-center"
      >
        <div className="sk-uiverse-loader" aria-hidden />
        <div className="display flex items-baseline text-[clamp(2.1rem,5vw,3.6rem)] font-light leading-none tracking-[0.04em] text-ivory">
          <span>Skill</span>
          <span className="ml-[0.06em] italic text-gold">topia</span>
        </div>
      </motion.div>
    </motion.div>
  )
}
