import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { Check } from 'lucide-react'
import { QUIZ } from '../lib/content'

const EXPO = [0.22, 1, 0.36, 1] as const
const ASK_MS = 2600
const REVEAL_MS = 1700
const LETTERS = ['A', 'B', 'C', 'D']
const SPARKS = [
  { x: -38, y: -28 },
  { x: 42, y: -32 },
  { x: -26, y: 24 },
  { x: 36, y: 22 },
  { x: 0, y: -42 },
  { x: 52, y: 0 },
]

/**
 * Signature hero visual: a live quiz board in CSS 3D.
 * Question cards flip over like a game-show board, the correct answer lifts
 * toward the viewer, and the whole stage tilts in depth with the cursor.
 */
export function HeroStage({ ready }: { ready: boolean }) {
  const reduce = useReducedMotion() ?? false
  const [q, setQ] = useState(0)
  const [reveal, setReveal] = useState(reduce)
  const [tick, setTick] = useState(0)

  // pointer → 3D tilt
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 70, damping: 16 })
  const sy = useSpring(py, { stiffness: 70, damping: 16 })
  const rotY = useTransform(sx, [-0.5, 0.5], [-18, 18])
  const rotX = useTransform(sy, [-0.5, 0.5], [14, -14])
  const shine = useTransform(sx, [-0.5, 0.5], ['-30%', '130%'])

  useEffect(() => {
    if (reduce) return
    const move = (e: PointerEvent) => {
      px.set(e.clientX / window.innerWidth - 0.5)
      py.set(e.clientY / window.innerHeight - 0.5)
    }
    window.addEventListener('pointermove', move, { passive: true })
    // idle sway for touch devices
    let raf = 0
    const idle = !window.matchMedia('(hover: hover)').matches
    const loop = (t: number) => {
      px.set(Math.sin(t / 2600) * 0.35)
      py.set(Math.cos(t / 3400) * 0.25)
      raf = requestAnimationFrame(loop)
    }
    if (idle) raf = requestAnimationFrame(loop)
    return () => {
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [px, py, reduce])

  // ask → reveal → flip to next question
  useEffect(() => {
    if (!ready || reduce) return
    setReveal(false)
    setTick(0)
    const countdown = setInterval(() => setTick((t) => t + 1), ASK_MS / 5)
    const r = setTimeout(() => setReveal(true), ASK_MS)
    const n = setTimeout(() => setQ((i) => (i + 1) % QUIZ.length), ASK_MS + REVEAL_MS)
    return () => (clearInterval(countdown), clearTimeout(r), clearTimeout(n))
  }, [q, ready, reduce])

  const item = QUIZ[q]
  const secs = Math.max(0, 5 - tick)

  return (
    <motion.div
      className="relative mx-auto aspect-[1/1.22] w-full max-w-[540px] [perspective:1400px] sm:aspect-[1/1.02]"
      initial={{ opacity: 0, rotateX: 50, y: 80 }}
      animate={ready ? { opacity: 1, rotateX: 0, y: 0 } : undefined}
      transition={{ duration: 1.6, ease: EXPO, delay: 0.35 }}
      aria-hidden
    >
      <motion.div className="relative h-full w-full [transform-style:preserve-3d]" style={{ rotateX: rotX, rotateY: rotY }}>
        {/* depth stack: cards waiting behind */}
        {[2, 1].map((k) => (
          <div
            key={k}
            className="absolute inset-x-[6%] top-[6%] h-[72%] rounded-[1.75rem] ring-1 ring-ivory/10"
            style={{
              transform: `translateZ(${-k * 70}px) translateY(${-k * 22}px) scale(${1 - k * 0.04})`,
              background: k === 1 ? 'rgba(80,52,119,.55)' : 'rgba(80,52,119,.28)',
            }}
          />
        ))}

        {/* the question card — flips like a scoreboard */}
        <div className="absolute inset-x-[6%] top-[6%] h-[72%] [transform-style:preserve-3d]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={q}
              className="absolute inset-0 flex origin-bottom flex-col justify-between rounded-[1.75rem] bg-ivory p-[6.5%] text-[#2b2540] shadow-[0_60px_80px_-40px_rgba(0,0,0,.7)] [transform-style:preserve-3d] [backface-visibility:hidden]"
              initial={{ rotateX: -100, opacity: 0 }}
              animate={{ rotateX: 0, opacity: 1 }}
              exit={{ rotateX: 100, opacity: 0, transition: { duration: 0.6, ease: [0.7, 0, 0.84, 0] } }}
              transition={{ duration: 0.9, ease: EXPO }}
            >
              <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[1.75rem]">
                <motion.div className="absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/60 to-transparent" style={{ left: shine }} />
              </div>
              <div>
                <div className="flex items-center justify-between" style={{ transform: 'translateZ(30px)' }}>
                  <span className="eyebrow rounded-full bg-lavender px-3 py-1.5 text-[0.6rem] text-[#2b2540]">
                    Round {(q % 3) + 1} · {item.category}
                  </span>
                  <span className="relative grid h-11 w-11 place-items-center text-sm font-bold tabular-nums text-[#2b2540]">
                    <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90">
                      <circle cx="22" cy="22" r="19" fill="none" stroke="#503477" strokeOpacity=".16" strokeWidth="3" />
                      <motion.circle cx="22" cy="22" r="19" fill="none" stroke={reveal ? '#C9A45C' : '#503477'} strokeWidth="3" strokeLinecap="round" animate={{ pathLength: reveal ? 1 : secs / 5 }} transition={{ duration: 0.5 }} />
                    </svg>
                    {reveal ? <Check size={16} strokeWidth={3} className="text-[#8f6d33]" /> : secs}
                  </span>
                </div>
                <p className="display mt-[5%] text-[clamp(1.15rem,2.1vw,1.75rem)] font-normal !leading-[1.14] !tracking-[-0.015em] text-[#2b2540]" style={{ transform: 'translateZ(45px)' }}>
                  {item.question}
                </p>
                <div className="mt-[5%] grid grid-cols-2 gap-2.5 [transform-style:preserve-3d]">
                  {item.options.map((o, i) => {
                    const correct = reveal && i === item.answer
                    return (
                      <motion.div
                        key={o}
                        className={`flex items-center gap-2.5 rounded-xl border-[1.5px] px-3 py-2.5 text-[clamp(0.72rem,1.05vw,0.88rem)] font-semibold transition-colors duration-300 ${
                          correct
                            ? 'border-gold bg-gold text-[#17132a] shadow-[0_20px_30px_-12px_rgba(201,164,92,.8)]'
                            : reveal
                              ? 'border-[#2b2540]/25 bg-ivory text-[#2b2540]/85'
                              : 'border-[#2b2540]/35 bg-lavender/70 text-[#2b2540]'
                        }`}
                        initial={{ z: 0, opacity: 0, rotateX: -40 }}
                        animate={{ z: correct ? 90 : 25, opacity: 1, rotateX: 0 }}
                        transition={{ duration: 0.7, ease: EXPO, delay: reveal ? 0 : 0.25 + i * 0.07 }}
                      >
                        <span
                          className={`grid h-6 w-6 shrink-0 place-items-center rounded-md text-[0.7rem] font-bold ${
                            correct ? 'bg-[#17132a] text-gold' : 'border border-[#2b2540]/20 bg-ivory text-[#2b2540]'
                          }`}
                        >
                          {LETTERS[i]}
                        </span>
                        <span className="truncate">{o}</span>
                      </motion.div>
                    )
                  })}
                </div>
              </div>

              {/* progress row */}
              <div className="mt-4 border-t border-[#2b2540]/12 pt-3" style={{ transform: 'translateZ(20px)' }}>
                <div className="flex items-center justify-between text-xs font-semibold text-[#2b2540]/80">
                  <span>
                    Question {q + 1} of {QUIZ.length}
                  </span>
                  <span className="tabular-nums">{reveal ? 'Answer revealed' : `${secs}s left`}</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#2b2540]/12">
                  <motion.div
                    className={`h-full rounded-full ${reveal ? 'bg-gold' : 'bg-royal'}`}
                    animate={{ width: `${reveal ? 100 : (secs / 5) * 100}%` }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                  />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* "Correct!" chip anchored to the card's top-right corner + gold confetti sparks */}
          <AnimatePresence>
            {reveal && !reduce && (
              <motion.div
                className="absolute -right-3 -top-5 z-20 rounded-full bg-gold px-4 py-2 text-sm font-bold text-ink shadow-[0_20px_40px_-12px_rgba(0,0,0,.6)]"
                initial={{ opacity: 0, z: 40, scale: 0.6, rotateY: -60 }}
                animate={{ opacity: 1, z: 170, scale: 1, rotateY: 0 }}
                exit={{ opacity: 0, z: 60, scale: 0.8 }}
                transition={{ type: 'spring', stiffness: 380, damping: 22 }}
              >
                {SPARKS.map((sp, idx) => (
                  <motion.span
                    key={idx}
                    aria-hidden
                    className="pointer-events-none absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-[#f1dcaa]"
                    initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                    animate={{ x: sp.x, y: sp.y, scale: 0, opacity: 0 }}
                    transition={{ duration: 0.7, ease: EXPO }}
                  />
                ))}
                Correct!
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* buzzer — floats furthest forward and presses on reveal */}
        <div className="absolute bottom-[8%] left-[0%] [transform-style:preserve-3d]" style={{ transform: 'translateZ(150px)' }}>
          <div className="relative h-[clamp(58px,7vw,84px)] w-[clamp(58px,7vw,84px)]">
            <div className="absolute inset-x-0 bottom-0 h-1/2 rounded-full bg-[#5b4320] shadow-[0_25px_40px_-10px_rgba(0,0,0,.7)]" />
            <motion.div
              className="absolute inset-x-0 top-0 grid aspect-square place-items-center rounded-full bg-gradient-to-b from-[#f0d595] to-[#b08a42] shadow-[inset_0_-6px_0_rgba(0,0,0,.18)]"
              animate={{ y: reveal ? 8 : 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 18 }}
            >
              <span className="display text-2xl italic text-ink/80">?</span>
            </motion.div>
          </div>
        </div>

        {/* progress pips on the stage floor */}
        <div className="absolute inset-x-[18%] bottom-[4%] flex justify-center gap-1.5" style={{ transform: 'translateZ(60px)' }}>
          {QUIZ.map((_, i) => (
            <span key={i} className={`h-1 rounded-full transition-all duration-500 ${i === q ? 'w-8 bg-gold' : 'w-3 bg-ivory/25'}`} />
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}
