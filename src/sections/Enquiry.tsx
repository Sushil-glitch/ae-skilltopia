import { useId, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { AlertCircle, Loader2, Mail, Send } from 'lucide-react'
import { Button, Eyebrow, MaskWords } from '../components/ui'
import { CONTACT_EMAIL, EMPTY_ENQUIRY, EnquiryError, submitEnquiry, validateEnquiry, type Enquiry as Data, type EnquiryErrors } from '../lib/enquiry'

const ROLES = ['Principal', 'Vice principal', 'Teacher', 'Coordinator', 'Management / Trustee', 'Other']
const GRADES = ['Primary (1–5)', 'Middle (6–8)', 'Secondary (9–10)', 'Senior secondary (11–12)']
const SIZES = ['Under 250', '250–500', '500–1,000', '1,000+']
const WHEN = ['This term', 'Next term', 'Next academic year', 'Just exploring']

type Status = { kind: 'idle' | 'sending' | 'sent' } | { kind: 'error'; message: string; notConfigured: boolean }

function Field({ label, error, children, id, optional }: { label: string; error?: string; children: ReactNode; id: string; optional?: boolean }) {
  return (
    <div className="relative">
      <label htmlFor={id} className="eyebrow text-[0.64rem] text-violet/55">
        {label} {optional && <span className="normal-case tracking-normal text-violet/35">(optional)</span>}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p id={`${id}-err`} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1.5 text-xs font-medium text-[#b3261e]">
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Enquiry() {
  const uid = useId()
  const [d, setD] = useState<Data>(EMPTY_ENQUIRY)
  const [errors, setErrors] = useState<EnquiryErrors>({})
  const [touched, setTouched] = useState<Partial<Record<keyof Data, boolean>>>({})
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const formRef = useRef<HTMLFormElement>(null)
  const secRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: secRef, offset: ['start end', 'start 0.25'] })
  const inset = useTransform(scrollYProgress, [0, 1], ['inset(0% 5% 0% 5% round 3rem)', 'inset(0% 0% 0% 0% round 0rem)'])

  const set = <K extends keyof Data>(k: K, v: Data[K]) => {
    const next = { ...d, [k]: v }
    setD(next)
    if (touched[k] || status.kind === 'error') setErrors(validateEnquiry(next))
  }
  const blur = (k: keyof Data) => {
    setTouched((t) => ({ ...t, [k]: true }))
    setErrors(validateEnquiry(d))
  }
  const err = (k: keyof Data) => (touched[k] ? errors[k] : undefined)
  const a11y = (k: keyof Data) => ({ id: `${uid}-${k}`, 'aria-invalid': !!err(k), 'aria-describedby': err(k) ? `${uid}-${k}-err` : undefined })

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const v = validateEnquiry(d)
    setErrors(v)
    setTouched(Object.fromEntries(Object.keys(EMPTY_ENQUIRY).map((k) => [k, true])))
    if (Object.keys(v).length) {
      const first = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"] button')
      first?.focus()
      return
    }
    setStatus({ kind: 'sending' })
    try {
      await submitEnquiry(d)
      setStatus({ kind: 'sent' })
    } catch (x) {
      const ex = x instanceof EnquiryError ? x : new EnquiryError('network', 'Something went wrong. Please try again.')
      setStatus({ kind: 'error', message: ex.message, notConfigured: ex.kind === 'not-configured' })
    }
  }

  const mailto = CONTACT_EMAIL
    ? `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Skilltopia partnership enquiry — ${d.school}`)}&body=${encodeURIComponent(
        `School: ${d.school}\nName: ${d.name}\nRole: ${d.role}\nEmail: ${d.email}\nPhone: ${d.phone}\nCity: ${d.city}\nStudents: ${d.students}\nGrades: ${d.grades.join(', ')}\nTimeframe: ${d.timeframe}\n\n${d.message}`,
      )}`
    : ''

  return (
    <motion.section ref={secRef} id="enquire" style={{ clipPath: inset }} className="relative bg-royal py-24 text-ivory md:py-32">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_15%_20%,rgba(201,164,92,.18),transparent_60%)]" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>School partnerships</Eyebrow>
          <MaskWords text="Let’s bring Skilltopia to your school." className="display mt-6 text-[clamp(2.6rem,5.6vw,5.2rem)] font-light" />
          <p className="mt-6 max-w-md text-lg leading-relaxed text-lavender/80">
            Tell us a little about your school. Our team will get in touch to understand your goals and plan a competition that fits your calendar.
          </p>
          <ul className="mt-10 space-y-3 text-sm text-lavender/80">
            {['No commitment — just a conversation', 'Planned around your timetable', 'Format agreed with your team'].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" /> {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-[2rem] bg-ivory p-6 text-violet shadow-[0_50px_100px_-40px_rgba(0,0,0,.55)] md:p-10">
          <AnimatePresence mode="wait">
            {status.kind === 'sent' ? (
              <motion.div key="sent" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="flex min-h-[480px] flex-col items-center justify-center text-center" role="status">
                <svg viewBox="0 0 56 56" className="h-14 w-14 text-gold" aria-hidden>
                  <motion.circle cx="28" cy="28" r="24" fill="none" stroke="currentColor" strokeWidth="2.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
                  <motion.path d="M18 29 L25 36 L39 21" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.35, ease: [0.22, 1, 0.36, 1] }} />
                </svg>
                <h3 className="display mt-6 text-4xl">Enquiry received.</h3>
                <p className="mt-3 max-w-sm text-violet/70">Thank you, {d.name.split(' ')[0]}. Our team will contact you at {d.email}.</p>
                <button onClick={() => (setD(EMPTY_ENQUIRY), setTouched({}), setErrors({}), setStatus({ kind: 'idle' }))} className="mt-8 text-sm font-semibold text-royal underline underline-offset-4">
                  Send another enquiry
                </button>
              </motion.div>
            ) : (
              <motion.form key="form" ref={formRef} onSubmit={submit} noValidate initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} exit={{ opacity: 0 }} className="grid gap-x-6 gap-y-7 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field label="School name" id={`${uid}-school`} error={err('school')}>
                    <input {...a11y('school')} className="field" autoComplete="organization" value={d.school} onChange={(e) => set('school', e.target.value)} onBlur={() => blur('school')} />
                  </Field>
                </div>
                <Field label="Your name" id={`${uid}-name`} error={err('name')}>
                  <input {...a11y('name')} className="field" autoComplete="name" value={d.name} onChange={(e) => set('name', e.target.value)} onBlur={() => blur('name')} />
                </Field>
                <Field label="Your role" id={`${uid}-role`} error={err('role')}>
                  <select {...a11y('role')} className="field cursor-pointer" value={d.role} onChange={(e) => set('role', e.target.value)} onBlur={() => blur('role')}>
                    <option value="">Select…</option>
                    {ROLES.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </Field>
                <Field label="Email" id={`${uid}-email`} error={err('email')}>
                  <input {...a11y('email')} type="email" className="field" autoComplete="email" inputMode="email" value={d.email} onChange={(e) => set('email', e.target.value)} onBlur={() => blur('email')} />
                </Field>
                <Field label="Phone" id={`${uid}-phone`} error={err('phone')}>
                  <input {...a11y('phone')} type="tel" className="field" autoComplete="tel" inputMode="tel" value={d.phone} onChange={(e) => set('phone', e.target.value)} onBlur={() => blur('phone')} />
                </Field>
                <Field label="City" id={`${uid}-city`} error={err('city')}>
                  <input {...a11y('city')} className="field" autoComplete="address-level2" value={d.city} onChange={(e) => set('city', e.target.value)} onBlur={() => blur('city')} />
                </Field>
                <Field label="Approx. students" id={`${uid}-students`} optional>
                  <select {...a11y('students')} className="field cursor-pointer" value={d.students} onChange={(e) => set('students', e.target.value)}>
                    <option value="">Select…</option>
                    {SIZES.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </Field>

                <fieldset className="sm:col-span-2" data-invalid={!!err('grades')} aria-describedby={err('grades') ? `${uid}-grades-err` : undefined}>
                  <legend className="eyebrow text-[0.64rem] text-violet/55">Grade bands interested</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {GRADES.map((g) => {
                      const on = d.grades.includes(g)
                      return (
                        <motion.button
                          type="button"
                          key={g}
                          aria-pressed={on}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            setTouched((t) => ({ ...t, grades: true }))
                            set('grades', on ? d.grades.filter((x) => x !== g) : [...d.grades, g])
                          }}
                          className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-300 ${on ? 'border-royal bg-royal text-ivory' : 'border-violet/15 hover:border-royal/50'}`}
                        >
                          {g}
                        </motion.button>
                      )
                    })}
                  </div>
                  {err('grades') && <p id={`${uid}-grades-err`} className="mt-2 text-xs font-medium text-[#b3261e]">{err('grades')}</p>}
                </fieldset>

                <div className="sm:col-span-2">
                  <Field label="Preferred timeframe" id={`${uid}-timeframe`} optional>
                    <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-labelledby={`${uid}-timeframe`}>
                      {WHEN.map((w) => (
                        <button type="button" role="radio" aria-checked={d.timeframe === w} key={w} onClick={() => set('timeframe', d.timeframe === w ? '' : w)} className={`relative rounded-full px-4 py-2 text-sm font-semibold transition-colors ${d.timeframe === w ? 'text-ink' : 'text-violet/70 hover:text-violet'}`}>
                          {d.timeframe === w && <motion.span layoutId="when-pill" className="absolute inset-0 rounded-full bg-gold" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                          <span className="relative">{w}</span>
                        </button>
                      ))}
                    </div>
                  </Field>
                </div>

                <div className="sm:col-span-2">
                  <Field label="Anything else we should know?" id={`${uid}-message`} error={err('message')} optional>
                    <textarea {...a11y('message')} rows={3} className="field resize-none" value={d.message} onChange={(e) => set('message', e.target.value)} onBlur={() => blur('message')} />
                    <span className={`absolute bottom-[-1.3rem] right-0 text-[0.7rem] tabular-nums ${d.message.length > 1000 ? 'text-[#b3261e]' : 'text-violet/40'}`}>{d.message.length}/1000</span>
                  </Field>
                </div>

                <AnimatePresence>
                  {status.kind === 'error' && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden sm:col-span-2" role="alert">
                      <div className="flex gap-3 rounded-2xl bg-[#b3261e]/8 p-4 text-sm text-[#8c1d17] ring-1 ring-[#b3261e]/20">
                        <AlertCircle size={18} className="mt-0.5 shrink-0" />
                        <div>
                          <p className="font-semibold">{status.message}</p>
                          {mailto ? (
                            <a href={mailto} className="mt-2 inline-flex items-center gap-1.5 font-semibold text-royal underline underline-offset-4">
                              <Mail size={14} /> Email your enquiry to {CONTACT_EMAIL} instead
                            </a>
                          ) : status.notConfigured ? (
                            <p className="mt-1 text-[#8c1d17]/80">Please try again later.</p>
                          ) : null}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 sm:col-span-2">
                  <p className="max-w-xs text-xs leading-relaxed text-violet/50">We’ll only use these details to respond to your enquiry.</p>
                  <Button type="submit" variant="dark" disabled={status.kind === 'sending'} icon={status.kind === 'sending' ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}>
                    {status.kind === 'sending' ? 'Sending…' : 'Send enquiry'}
                  </Button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.section>
  )
}
