import { useId, useRef, useState, type ReactNode } from 'react'
import { AlertCircle, CalendarCheck, Loader2, Mail, PhoneCall, Send, Trophy } from 'lucide-react'
import { Button, Eyebrow, MaskWords } from '../components/ui'
import { CONTACT_EMAIL, EMPTY_ENQUIRY, EnquiryError, submitEnquiry, validateEnquiry, type Enquiry as Data, type EnquiryErrors } from '../lib/enquiry'

const ROLES = ['Principal', 'Vice principal', 'Teacher', 'Coordinator', 'Management / Trustee', 'Other']
const GRADES = ['Primary (1–5)', 'Middle (6–8)', 'Secondary (9–10)', 'Senior (11–12)']
const HIGHLIGHTS = [
  { icon: PhoneCall, title: 'Quick intro call', desc: 'A 15-minute chat to understand your school’s goals.' },
  { icon: CalendarCheck, title: 'Tailored schedule', desc: 'Rounds and grade bands planned around your timetable.' },
  { icon: Trophy, title: 'Hosted on campus', desc: 'End-to-end execution by the Skilltopia team.' },
]

type Status = { kind: 'idle' | 'sending' | 'sent' } | { kind: 'error'; message: string; notConfigured: boolean }

function Field({ label, error, children, id, optional }: { label: string; error?: string; children: ReactNode; id: string; optional?: boolean }) {
  return (
    <div className="relative">
      <label htmlFor={id} className="eyebrow text-[0.62rem] text-violet/65">
        {label} {optional && <span className="normal-case tracking-normal text-violet/45">(optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-xs font-medium text-[#b3261e]">
          {error}
        </p>
      )}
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
    <section id="enquire" className="relative bg-royal py-16 text-ivory md:py-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_15%_20%,rgba(201,164,92,.18),transparent_60%)]" />
      <div className="relative mx-auto grid max-w-7xl items-start gap-10 px-5 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div>
          <Eyebrow>School partnerships</Eyebrow>
          <MaskWords text="Let’s bring Skilltopia to your school." className="display mt-5 text-[clamp(2.4rem,4.8vw,4.4rem)] font-light" />
          <p className="mt-5 max-w-md text-base leading-relaxed text-lavender/85 md:text-lg">
            Tell us a little about your school. Our team will get in touch to understand your goals and plan a competition that fits your calendar.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3.5 rounded-2xl border border-ivory/10 bg-ink/25 p-4 backdrop-blur-sm">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold">
                  <Icon size={17} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ivory">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-lavender/75">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative rounded-[1.75rem] bg-ivory p-5 text-violet shadow-[0_40px_80px_-40px_rgba(0,0,0,.5)] md:p-7">
          {status.kind === 'sent' ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center text-center" role="status">
              <svg viewBox="0 0 56 56" className="h-14 w-14 text-gold" aria-hidden>
                <circle cx="28" cy="28" r="24" fill="none" stroke="currentColor" strokeWidth="2.5" />
                <path d="M18 29 L25 36 L39 21" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <h3 className="display mt-5 text-3xl">Enquiry received.</h3>
              <p className="mt-2 max-w-sm text-sm text-violet/70">Thank you, {d.name.split(' ')[0]}. Our team will contact you at {d.email}.</p>
              <button onClick={() => (setD(EMPTY_ENQUIRY), setTouched({}), setErrors({}), setStatus({ kind: 'idle' }))} className="mt-6 text-sm font-semibold text-royal underline underline-offset-4">
                Send another enquiry
              </button>
            </div>
          ) : (
            <form ref={formRef} onSubmit={submit} noValidate className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="School name" id={`${uid}-school`} error={err('school')}>
                  <input {...a11y('school')} className="field !py-2 text-sm" autoComplete="organization" value={d.school} onChange={(e) => set('school', e.target.value)} onBlur={() => blur('school')} />
                </Field>
              </div>
              <Field label="Your name" id={`${uid}-name`} error={err('name')}>
                <input {...a11y('name')} className="field !py-2 text-sm" autoComplete="name" value={d.name} onChange={(e) => set('name', e.target.value)} onBlur={() => blur('name')} />
              </Field>
              <Field label="Your role" id={`${uid}-role`} error={err('role')}>
                <select {...a11y('role')} className="field cursor-pointer !py-2 text-sm" value={d.role} onChange={(e) => set('role', e.target.value)} onBlur={() => blur('role')}>
                  <option value="">Select…</option>
                  {ROLES.map((r) => <option key={r}>{r}</option>)}
                </select>
              </Field>
              <Field label="Email" id={`${uid}-email`} error={err('email')}>
                <input {...a11y('email')} type="email" className="field !py-2 text-sm" autoComplete="email" inputMode="email" value={d.email} onChange={(e) => set('email', e.target.value)} onBlur={() => blur('email')} />
              </Field>
              <Field label="Phone" id={`${uid}-phone`} error={err('phone')}>
                <input {...a11y('phone')} type="tel" className="field !py-2 text-sm" autoComplete="tel" inputMode="tel" value={d.phone} onChange={(e) => set('phone', e.target.value)} onBlur={() => blur('phone')} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="City" id={`${uid}-city`} error={err('city')}>
                  <input {...a11y('city')} className="field !py-2 text-sm" autoComplete="address-level2" value={d.city} onChange={(e) => set('city', e.target.value)} onBlur={() => blur('city')} />
                </Field>
              </div>

              <fieldset className="sm:col-span-2" data-invalid={!!err('grades')} aria-describedby={err('grades') ? `${uid}-grades-err` : undefined}>
                <legend className="eyebrow text-[0.62rem] text-violet/65">Grade bands interested</legend>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {GRADES.map((g) => {
                    const on = d.grades.includes(g)
                    return (
                      <button
                        type="button"
                        key={g}
                        aria-pressed={on}
                        onClick={() => {
                          setTouched((t) => ({ ...t, grades: true }))
                          set('grades', on ? d.grades.filter((x) => x !== g) : [...d.grades, g])
                        }}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors duration-200 ${on ? 'border-royal bg-royal text-ivory' : 'border-violet/20 hover:border-royal/50'}`}
                      >
                        {g}
                      </button>
                    )
                  })}
                </div>
                {err('grades') && <p id={`${uid}-grades-err`} className="mt-1.5 text-xs font-medium text-[#b3261e]">{err('grades')}</p>}
              </fieldset>

              <div className="sm:col-span-2">
                <Field label="Message" id={`${uid}-message`} error={err('message')} optional>
                  <textarea {...a11y('message')} rows={2} className="field resize-none !py-2 text-sm" value={d.message} onChange={(e) => set('message', e.target.value)} onBlur={() => blur('message')} />
                </Field>
              </div>

              {status.kind === 'error' && (
                <div className="sm:col-span-2" role="alert">
                  <div className="flex gap-3 rounded-2xl bg-[#b3261e]/8 p-3.5 text-sm text-[#8c1d17] ring-1 ring-[#b3261e]/20">
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold">{status.message}</p>
                      {mailto ? (
                        <a href={mailto} className="mt-1.5 inline-flex items-center gap-1.5 font-semibold text-royal underline underline-offset-4">
                          <Mail size={14} /> Email your enquiry to {CONTACT_EMAIL} instead
                        </a>
                      ) : status.notConfigured ? (
                        <p className="mt-1 text-[#8c1d17]/80">Please try again later.</p>
                      ) : null}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 sm:col-span-2">
                <p className="max-w-xs text-xs leading-relaxed text-violet/55">We’ll only use these details to respond to your enquiry.</p>
                <Button type="submit" variant="dark" disabled={status.kind === 'sending'} icon={status.kind === 'sending' ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}>
                  {status.kind === 'sending' ? 'Sending…' : 'Send enquiry'}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
