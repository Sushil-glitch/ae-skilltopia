import { useRef, useState, type ReactNode, type MouseEvent } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, type Variants } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { useSmooth } from '../lib/smooth'

/* ---------- Magnetic wrapper ---------- */
export function Magnetic({ children, strength = 0.35, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.4 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.4 })
  const move = (e: MouseEvent) => {
    if (reduce || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * strength)
    y.set((e.clientY - r.top - r.height / 2) * strength)
  }
  const leave = () => {
    x.set(0)
    y.set(0)
  }
  return (
    <motion.div ref={ref} onMouseMove={move} onMouseLeave={leave} style={{ x, y }} className={`inline-block ${className}`}>
      {children}
    </motion.div>
  )
}

/* ---------- 3D hover tilt ---------- */
export function Tilt({ children, className = '', max = 10 }: { children: ReactNode; className?: string; max?: number }) {
  const reduce = useReducedMotion()
  const rx = useSpring(0, { stiffness: 180, damping: 18 })
  const ry = useSpring(0, { stiffness: 180, damping: 18 })
  const move = (e: MouseEvent<HTMLDivElement>) => {
    if (reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * max * 2)
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * max * 2)
  }
  const leave = () => (rx.set(0), ry.set(0))
  return (
    <motion.div onMouseMove={move} onMouseLeave={leave} style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }} className={`[transform-style:preserve-3d] ${className}`}>
      {children}
    </motion.div>
  )
}

/* ---------- Primary CTA button (magnetic + fill sweep) ---------- */
type BtnProps = {
  children: ReactNode
  href?: string
  onClick?: () => void
  variant?: 'gold' | 'ghost' | 'dark'
  type?: 'button' | 'submit'
  disabled?: boolean
  icon?: ReactNode
  className?: string
}
export function Button({ children, href, onClick, variant = 'gold', type = 'button', disabled, icon, className = '' }: BtnProps) {
  const { scrollTo } = useSmooth()
  const styles = {
    gold: 'bg-gold text-ivory [--fill:var(--color-ivory)] hover:text-ink',
    ghost: 'border border-ivory/25 text-ivory [--fill:var(--color-ivory)] hover:text-ink',
    dark: 'bg-violet text-ivory [--fill:var(--color-royal)]',
  }[variant]
  const inner = (
    <>
      <span className="absolute inset-0 origin-bottom scale-y-0 rounded-full bg-[var(--fill)] transition-transform duration-500 ease-[var(--ease-expo)] group-hover:scale-y-100" />
      <span className="relative z-10 flex items-center gap-2.5">
        {children}
        <span className="relative grid h-6 w-6 place-items-center overflow-hidden rounded-full bg-current/10">
          <span className="transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-6 group-hover:-translate-y-6">
            {icon ?? <ArrowUpRight size={14} strokeWidth={2.4} />}
          </span>
          <span className="absolute -translate-x-6 translate-y-6 transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-0 group-hover:translate-y-0">
            {icon ?? <ArrowUpRight size={14} strokeWidth={2.4} />}
          </span>
        </span>
      </span>
    </>
  )
  const cls = `group relative inline-flex items-center overflow-hidden rounded-full px-6 py-3.5 text-[0.95rem] font-semibold tracking-tight transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-60 ${styles} ${className}`
  return (
    <Magnetic strength={0.25}>
      {href ? (
        <a
          href={href}
          className={cls}
          onClick={(e) => {
            if (href.startsWith('#')) {
              e.preventDefault()
              scrollTo(href)
            }
          }}
        >
          {inner}
        </a>
      ) : (
        <button type={type} onClick={onClick} disabled={disabled} className={cls}>
          {inner}
        </button>
      )}
    </Magnetic>
  )
}

/* ---------- Masked line/word reveal ---------- */
const lineV: Variants = {
  hidden: { y: '110%', rotate: 4 },
  show: (i: number) => ({ y: '0%', rotate: 0, transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: i * 0.06 } }),
}
export function MaskWords({ text, className = '', delay = 0, as: Tag = 'h2' }: { text: string; className?: string; delay?: number; as?: 'h2' | 'h3' | 'p' }) {
  const words = text.split(' ')
  const M = motion[Tag]
  return (
    <M className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: '0px 0px -12% 0px' }} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom -mb-[0.12em]">
          <motion.span className="inline-block origin-bottom-left" variants={lineV} custom={i + delay * 10}>
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </M>
  )
}

/* ---------- Mascot (user-supplied asset; hides gracefully if absent) ---------- */
export function Mascot({ className = '', alt = 'Skilltopia student mascot' }: { className?: string; alt?: string }) {
  const [ok, setOk] = useState(true)
  if (!ok) return null
  return (
    <img
      src={`${import.meta.env.BASE_URL}mascot.png`}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setOk(false)}
      className={`pointer-events-none select-none ${className}`}
    />
  )
}

/* ---------- Logo mark ---------- */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id="sk-logo-s" x1="14" y1="10" x2="50" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F26854" />
          <stop offset="0.55" stopColor="#E02E2B" />
          <stop offset="1" stopColor="#B8211F" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="#14234F" />
      <path
        d="M40 21C40 16.6 35.8 14 31.2 14C25.6 14 21.5 17.4 21.5 22.2C21.5 27.6 26.8 29.8 32.4 31.8C38.4 33.9 43 36.2 43 42.2C43 47.4 38.2 51 32 51C26.4 51 22 48 21.5 43"
        fill="none"
        stroke="url(#sk-logo-s)"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <circle cx="43.5" cy="18.5" r="3" fill="#F26854" />
    </svg>
  )
}

export function Eyebrow({ children, tone = 'gold' }: { children: ReactNode; tone?: 'gold' | 'royal' }) {
  return (
    <div className={`eyebrow flex items-center ${tone === 'gold' ? 'text-gold' : 'text-royal'}`}>
      {children}
    </div>
  )
}
