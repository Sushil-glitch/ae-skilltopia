import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { Check, RotateCcw, Timer, X, ArrowRight, Play } from 'lucide-react'
import { QUIZ } from '../lib/content'
import { Button, Eyebrow, Mascot, MaskWords } from '../components/ui'

const SECONDS = 20
const LETTERS = ['A', 'B', 'C', 'D']
const EXPO = [0.19, 1, 0.22, 1] as const
type Phase = 'intro' | 'play' | 'done'

function Burst() {
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden>
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-gold"
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(a) * 70, y: Math.sin(a) * 40, opacity: 0, scale: 0.3 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        )
      })}
    </span>
  )
}

function TimerRing({ left }: { left: number }) {
  const pct = left / SECONDS
  return (
    <div className="relative grid h-14 w-14 place-items-center" role="timer" aria-label={`${left} seconds left`}>
      <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90">
        <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="3" />
        <motion.circle
          cx="24" cy="24" r="21" fill="none" strokeWidth="3" strokeLinecap="round"
          stroke={left <= 5 ? '#b3261e' : '#503477'}
          animate={{ pathLength: pct }}
          transition={{ duration: 1, ease: 'linear' }}
        />
      </svg>
      <span className={`text-sm font-bold tabular-nums ${left <= 5 ? 'text-[#b3261e]' : ''}`}>{left}</span>
    </div>
  )
}

function Score({ score }: { score: number }) {
  const v = useMotionValue(0)
  const shown = useTransform(v, (n) => Math.round(n))
  useEffect(() => {
    const c = animate(v, score, { duration: 1.4, ease: EXPO, delay: 0.3 })
    return () => c.stop()
  }, [score, v])
  return <motion.span>{shown}</motion.span>
}

export function Quiz() {
  const reduce = useReducedMotion()
  const [phase, setPhase] = useState<Phase>('intro')
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [timedOut, setTimedOut] = useState(false)
  const [score, setScore] = useState(0)
  const [left, setLeft] = useState(SECONDS)
  const [answers, setAnswers] = useState<boolean[]>([])
  const cardRef = useRef<HTMLDivElement>(null)

  const q = QUIZ[idx]
  const answered = picked !== null || timedOut

  useEffect(() => {
    if (phase !== 'play' || answered) return
    if (left <= 0) {
      setTimedOut(true)
      setAnswers((a) => [...a, false])
      return
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, answered, left])

  const choose = useCallback(
    (i: number) => {
      if (answered || phase !== 'play') return
      setPicked(i)
      const ok = i === q.answer
      if (ok) setScore((s) => s + 1)
      setAnswers((a) => [...a, ok])
    },
    [answered, phase, q],
  )

  const next = useCallback(() => {
    if (idx + 1 >= QUIZ.length) {
      setPhase('done')
      return
    }
    setIdx((i) => i + 1)
    setPicked(null)
    setTimedOut(false)
    setLeft(SECONDS)
  }, [idx])

  const start = () => {
    setIdx(0)
    setPicked(null)
    setTimedOut(false)
    setScore(0)
    setAnswers([])
    setLeft(SECONDS)
    setPhase('play')
    requestAnimationFrame(() => cardRef.current?.focus({ preventScroll: true }))
  }

  // keyboard: 1-4 / A-D to answer, Enter for next
  useEffect(() => {
    if (phase !== 'play') return
    const onKey = (e: KeyboardEvent) => {
      if (!cardRef.current?.contains(document.activeElement) && document.activeElement !== cardRef.current) return
      const k = e.key.toUpperCase()
      const n = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : LETTERS.indexOf(k)
      if (n >= 0 && n < q.options.length) choose(n)
      if (k === 'ENTER' && answered) {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, q, choose, answered, next])

  const verdict =
    score === QUIZ.length ? 'A perfect round. That’s finalist energy.' : score >= QUIZ.length - 2 ? 'Sharp thinking — you’d go far on stage.' : score >= 2 ? 'Solid start. Every round makes you quicker.' : 'Every champion starts somewhere. Go again?'

  return (
    <section id="quiz" className="relative overflow-hidden bg-lavender py-24 text-violet md:py-36">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-royal/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow tone="royal">Interactive sample</Eyebrow>
          <MaskWords text="Step up to the buzzer." className="display mt-6 text-[clamp(2.8rem,6vw,5.4rem)] font-light" />
          <p className="mt-6 max-w-md text-lg leading-relaxed text-violet/75">
            A taste of the Skilltopia experience — six questions, twenty seconds each. Use your mouse, or press <span className="whitespace-nowrap"><kbd className="rounded bg-ivory px-1.5 py-0.5 text-sm font-semibold">1</kbd>–<kbd className="rounded bg-ivory px-1.5 py-0.5 text-sm font-semibold">4</kbd></span>.
          </p>
          <p className="mt-4 text-sm text-violet/55">Sample questions for illustration only.</p>
          {phase !== 'intro' && (
            <ol className="mt-10 flex gap-2" aria-label="Progress">
              {QUIZ.map((_, i) => (
                <li
                  key={i}
                  className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
                    answers[i] === true ? 'bg-gold' : answers[i] === false ? 'bg-royal/40' : i === idx && phase === 'play' ? 'bg-royal' : 'bg-violet/10'
                  }`}
                />
              ))}
            </ol>
          )}
        </div>

        <motion.div
          ref={cardRef}
          tabIndex={-1}
          className="relative min-h-[520px] overflow-hidden rounded-[2rem] bg-ivory p-6 shadow-[0_40px_80px_-40px_rgba(41,36,63,.35)] ring-1 ring-violet/5 outline-none md:p-10"
        >
          <div className="sr-only" aria-live="polite">
            {answered && phase === 'play' ? (timedOut ? `Time’s up. The answer was ${q.options[q.answer]}.` : picked === q.answer ? 'Correct!' : `Not quite. The answer was ${q.options[q.answer]}.`) : ''}
          </div>
          <AnimatePresence mode="wait">
            {phase === 'intro' && (
              <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }} className="flex min-h-[440px] flex-col items-center justify-center text-center">
                <div className="relative mb-8 grid h-36 w-36 place-items-center">
                  {!reduce && [0, 1, 2].map((r) => (
                    <motion.span key={r} className="absolute inset-0 rounded-full border border-royal/30" animate={{ scale: [1, 1.7], opacity: [0.6, 0] }} transition={{ duration: 2.4, repeat: Infinity, delay: r * 0.8, ease: 'easeOut' }} />
                  ))}
                  <button onClick={start} aria-label="Start the sample quiz" className="relative grid h-28 w-28 place-items-center rounded-full bg-gradient-to-b from-[#e2c07c] to-[#a9843d] text-ink shadow-[0_10px_0_#7d5f28,0_20px_40px_-10px_rgba(0,0,0,.4)] transition-[transform,box-shadow] duration-150 active:translate-y-2 active:shadow-[0_2px_0_#7d5f28]">
                    <Play size={34} fill="currentColor" className="ml-1" />
                  </button>
                </div>
                <p className="display text-3xl">Press the buzzer to begin</p>
                <p className="mt-3 text-violet/60">{QUIZ.length} questions · {SECONDS}s each · instant feedback</p>
              </motion.div>
            )}

            {phase === 'play' && (
              <motion.div
                key={`q-${idx}`}
                className="w-full"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.35, ease: EXPO }}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <span className="eyebrow text-royal">{q.category}</span>
                    <p className="mt-1 text-sm font-medium text-violet/50">Question {idx + 1} of {QUIZ.length}</p>
                  </div>
                  <div className="flex items-center gap-2 text-violet">
                    <Timer size={16} className={left <= 5 && !answered ? 'text-amber-600' : 'text-violet/40'} />
                    <TimerRing left={left} />
                  </div>
                </div>
                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-violet/10" aria-hidden>
                  <motion.div
                    className={`h-full rounded-full transition-colors duration-300 ${
                      left <= 5 && !answered ? 'bg-amber-500' : 'bg-gold'
                    }`}
                    animate={{
                      width: `${(left / SECONDS) * 100}%`,
                      opacity: left <= 5 && !answered && !reduce ? [1, 0.55, 1] : 1,
                    }}
                    transition={{
                      width: { duration: 0.95, ease: 'linear' },
                      opacity: { duration: 0.7, repeat: left <= 5 && !answered && !reduce ? Infinity : 0 },
                    }}
                  />
                </div>
                <h3 className="display mt-8 text-[clamp(1.7rem,3.2vw,2.6rem)] font-normal !leading-[1.1] !tracking-[-0.02em]">{q.question}</h3>
                <LayoutGroup>
                  <div className="mt-8 grid gap-3 sm:grid-cols-2" role="group" aria-label="Answer options">
                    {q.options.map((o, i) => {
                      const isCorrect = i === q.answer
                      const isPicked = i === picked
                      const state = !answered ? 'idle' : isCorrect ? 'correct' : isPicked ? 'wrong' : 'muted'
                      return (
                        <motion.button
                          key={o}
                          onClick={() => choose(i)}
                          disabled={answered}
                          aria-pressed={isPicked}
                          animate={state === 'wrong' && !reduce ? { x: [0, -10, 10, -6, 6, 0] } : state === 'correct' ? { scale: [1, 1.04, 1] } : {}}
                          transition={{ duration: 0.5 }}
                          whileHover={!answered ? { y: -3 } : undefined}
                          whileTap={!answered ? { scale: 0.97 } : undefined}
                          className={`relative flex items-center gap-4 rounded-2xl border p-4 text-left font-semibold transition-colors duration-300 ${
                            state === 'idle' ? 'border-violet/10 bg-lavender/40 hover:border-royal/40 hover:bg-lavender'
                            : state === 'correct' ? 'border-gold bg-gold text-ink'
                            : state === 'wrong' ? 'border-[#b3261e]/40 bg-[#b3261e]/10 text-[#8c1d17]'
                            : 'border-violet/5 opacity-45'
                          }`}
                        >
                          {state === 'correct' && picked === i && !reduce && <Burst />}
                          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm ${state === 'correct' ? 'bg-ink text-gold' : state === 'wrong' ? 'bg-[#b3261e] text-ivory' : 'bg-ivory text-royal'}`}>
                            {state === 'correct' ? <Check size={16} strokeWidth={3} /> : state === 'wrong' ? <X size={16} strokeWidth={3} /> : LETTERS[i]}
                          </span>
                          {o}
                        </motion.button>
                      )
                    })}
                  </div>
                  <AnimatePresence>
                    {answered && (
                      <motion.div layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.5, ease: EXPO }} className="overflow-hidden">
                        <div className="mt-6 flex flex-col gap-5 rounded-2xl bg-violet p-5 text-ivory sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="eyebrow text-gold">{timedOut ? 'Time’s up' : picked === q.answer ? 'Correct!' : 'Not quite'}</p>
                            <p className="mt-2 text-sm leading-relaxed text-ivory/80">{q.fact}</p>
                          </div>
                          <button onClick={next} className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-ink transition-transform hover:scale-105 sm:self-auto">
                            {idx + 1 >= QUIZ.length ? 'See results' : 'Next'} <ArrowRight size={16} />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </LayoutGroup>
              </motion.div>
            )}

            {phase === 'done' && (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease: EXPO }} className="flex min-h-[440px] flex-col items-center justify-center text-center">
                <Mascot className="mb-4 h-32 w-auto" />
                <div className="relative grid h-44 w-44 place-items-center">
                  <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
                    <circle cx="50" cy="50" r="44" fill="none" stroke="#503477" strokeOpacity="0.1" strokeWidth="5" />
                    <motion.circle cx="50" cy="50" r="44" fill="none" stroke="#C9A45C" strokeWidth="5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: score / QUIZ.length }} transition={{ duration: 1.4, ease: EXPO, delay: 0.3 }} />
                  </svg>
                  <p className="display text-6xl">
                    <Score score={score} />
                    <span className="text-2xl text-violet/40">/{QUIZ.length}</span>
                  </p>
                </div>
                <p className="display mt-8 max-w-sm text-3xl">{verdict}</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Button onClick={start} variant="dark" icon={<RotateCcw size={13} strokeWidth={2.4} />}>Play again</Button>
                  <Button href="#enquire">Bring this to your school</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
