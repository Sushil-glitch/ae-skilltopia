import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, GraduationCap, Pause, Play, X } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useSmooth } from '../lib/smooth'
import './hero.css'

type CardItem = {
  id: string
  num: string
  tag: string
  name: string
  meta: [string, string]
  blurb: string
  facts: [string, string][]
  image: string
  colors: { c1: string; c2: string; c3: string }
  emblem: ReactNode
}

const CARDS: CardItem[] = [
  {
    id: 'opening',
    num: '01',
    tag: 'Stage 01 · Written',
    name: 'Opening Round',
    meta: ['All grades', 'Reasoning'],
    blurb: 'A campus-wide written round designed to reward curiosity and clear reasoning over rote memorisation.',
    facts: [
      ['Format', 'Written qualifier'],
      ['Eligibility', 'Every registered student'],
      ['Focus', 'Logic & general curiosity'],
    ],
    image: './hero/card-1.png',
    colors: { c1: '#563884', c2: '#29243f', c3: '#17132b' },
    emblem: (
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M26 92 L74 44 L88 58 L40 106 L22 110 Z" />
        <path d="M66 52 L80 66" />
        <circle cx="60" cy="60" r="46" strokeOpacity="0.3" strokeDasharray="4 5" />
      </svg>
    ),
  },
  {
    id: 'science',
    num: '02',
    tag: 'Stage 02 · Themes',
    name: 'Science & Space',
    meta: ['STEM', 'Discovery'],
    blurb: 'Themed category challenges spanning physics, biology, astronomy, and everyday scientific wonders.',
    facts: [
      ['Format', 'Team category round'],
      ['Topics', 'Space, nature & invention'],
      ['Scoring', 'Tiered difficulty points'],
    ],
    image: './hero/card-2.png',
    colors: { c1: '#4a3a7a', c2: '#241c42', c3: '#141026' },
    emblem: (
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="60" cy="60" r="14" />
        <ellipse cx="60" cy="60" rx="44" ry="18" transform="rotate(-24 60 60)" />
        <ellipse cx="60" cy="60" rx="44" ry="18" transform="rotate(24 60 60)" />
        <circle cx="96" cy="44" r="4" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'heritage',
    num: '03',
    tag: 'Stage 02 · Themes',
    name: 'Heritage & World',
    meta: ['Culture', 'History'],
    blurb: 'Stories of civilisations, geography, literature, and the ideas that shaped our world.',
    facts: [
      ['Format', 'Visual & audio clues'],
      ['Topics', 'History, arts & geography'],
      ['Goal', 'Connect ideas across eras'],
    ],
    image: './hero/card-3.png',
    colors: { c1: '#603e8c', c2: '#2d2248', c3: '#17132b' },
    emblem: (
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="60" cy="60" r="38" />
        <path d="M60 14 L67 53 L106 60 L67 67 L60 106 L53 67 L14 60 L53 53 Z" />
      </svg>
    ),
  },
  {
    id: 'rapid',
    num: '04',
    tag: 'Stage 03 · Buzzer',
    name: 'Rapid Fire',
    meta: ['On stage', 'Timed'],
    blurb: 'Quick-thinking buzzer rounds on stage where nerve, timing, and teamwork decide the leaders.',
    facts: [
      ['Format', 'Live buzzer round'],
      ['Pace', '20-second clock'],
      ['Skill', 'Speed & composure'],
    ],
    image: './hero/card-4.png',
    colors: { c1: '#6c4898', c2: '#30244e', c3: '#17132b' },
    emblem: (
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M66 16 L28 66 H58 L50 104 L92 50 H62 Z" />
        <circle cx="60" cy="60" r="48" strokeOpacity="0.25" />
      </svg>
    ),
  },
  {
    id: 'finale',
    num: '05',
    tag: 'Stage 04 · Finals',
    name: 'Grand Finale',
    meta: ['Campus', 'Awards'],
    blurb: 'Finalists compete in front of their school community, celebrating every achiever on stage.',
    facts: [
      ['Format', 'Live school assembly'],
      ['Recognition', 'Certificates & trophies'],
      ['Audience', 'Students, teachers & parents'],
    ],
    image: './hero/card-5.png',
    colors: { c1: '#724e8a', c2: '#2e2244', c3: '#17132b' },
    emblem: (
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M22 86 L30 38 L50 60 L60 28 L70 60 L90 38 L98 86 Z" />
        <path d="M22 96 H98" />
      </svg>
    ),
  },
]

const AUTO_MS = 6000

export function Hero({ ready }: { ready: boolean }) {
  const { scrollTo } = useSmooth()
  const reduce = useReducedMotion() ?? false
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [modal, setModal] = useState<CardItem | null>(null)
  const [intro, setIntro] = useState(true)
  const swipeX = useRef<number | null>(null)

  const n = CARDS.length
  const card = CARDS[active]

  const prev = () => setActive((i) => (i - 1 + n) % n)
  const next = () => setActive((i) => (i + 1) % n)

  useEffect(() => {
    const t = setTimeout(() => setIntro(false), 1500)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!ready || paused || modal || reduce) return
    const id = setInterval(() => setActive((i) => (i + 1) % n), AUTO_MS)
    return () => clearInterval(id)
  }, [ready, paused, modal, reduce, n, active])

  useEffect(() => {
    if (!modal) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModal(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [modal])

  const offsetOf = (i: number) => {
    const half = Math.floor(n / 2)
    return ((i - active + n + half) % n) - half
  }

  return (
    <section id="top" className="sk-hero" aria-label="Skilltopia hero">
      <div className="sk-head">
        <h1 className="sk-title" aria-label="Where curious minds compete.">
          <span>Where</span>
          <span className="sk-title__l2">
            <em>curious</em>
          </span>
          <span>
            minds <b>compete.</b>
          </span>
        </h1>

        <div className="sk-aside">
          <p className="sk-aside__kicker">
            <GraduationCap size={15} /> Quiz competitions for schools
          </p>
          <p className="sk-lede">
            Skilltopia organises and conducts quiz competitions for schools — giving your students a stage for curiosity, confidence and achievement.
          </p>
          <div className="sk-actions">
            <button type="button" className="sk-btn sk-btn--gold" onClick={() => scrollTo('#enquire')}>
              Host a competition
              <span className="sk-btn__ic" aria-hidden>
                <ArrowUpRight size={15} />
              </span>
            </button>
            <button type="button" className="sk-btn sk-btn--line" onClick={() => scrollTo('#quiz')}>
              Try a sample quiz
              <span className="sk-btn__ic" aria-hidden>
                <ArrowUpRight size={15} />
              </span>
            </button>
          </div>
        </div>
      </div>

      <div
        className={`sk-stage ${intro ? 'is-intro' : ''}`}
        onPointerDown={(e) => {
          swipeX.current = e.clientX
        }}
        onPointerUp={(e) => {
          if (swipeX.current === null) return
          const dx = e.clientX - swipeX.current
          swipeX.current = null
          if (Math.abs(dx) > 40) {
            if (dx < 0) next()
            else prev()
          }
        }}
      >
        {CARDS.map((c, i) => {
          const o = offsetOf(i)
          return (
            <button
              key={c.id}
              type="button"
              className="sk-card"
              data-o={o}
              style={
                {
                  '--c1': c.colors.c1,
                  '--c2': c.colors.c2,
                  '--c3': c.colors.c3,
                  '--abs': Math.abs(o),
                } as React.CSSProperties
              }
              aria-label={`${c.name} — ${o === 0 ? 'view details' : 'focus card'}`}
              onClick={() => (o === 0 ? setModal(c) : setActive(i))}
            >
              <div className="sk-card__art">
                <img src={c.image} alt="" className="sk-card__img" loading={i === 0 ? 'eager' : 'lazy'} />
                <span className="sk-card__emblem" aria-hidden>
                  {c.emblem}
                </span>
              </div>
              <span className="sk-card__num" aria-hidden>
                {c.num}
              </span>
              <div className="sk-card__top">
                <span className="sk-card__name">{c.name}</span>
                <span className="sk-card__meta">
                  <span>{c.meta[0]}</span>
                  <span>{c.meta[1]}</span>
                </span>
              </div>
              <span className="sk-card__cta">
                Explore stage <ArrowUpRight size={14} />
              </span>
            </button>
          )
        })}
      </div>

      <div className="sk-bar" style={{ '--ap': `${AUTO_MS}ms` } as React.CSSProperties}>
        <div key={active} className={`sk-bar__progress ${paused || modal || reduce ? 'is-paused' : ''}`} />
        <div key={`t-${active}`} className="sk-bar__title">
          <span className="sk-tag">{card.tag}</span>
          <strong>{card.name}</strong>
        </div>

        <div className="sk-bar__desc">
          <p key={`d-${active}`}>{card.blurb}</p>
          <div className="sk-ctrl">
            <button type="button" onClick={prev} aria-label="Previous stage">
              <ChevronLeft size={16} />
            </button>
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
            <button type="button" onClick={next} aria-label="Next stage">
              <ChevronRight size={16} />
            </button>
            <span className="sk-ctrl__count">
              <b>{card.num}</b> / 0{n}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="sk-tile"
          style={
            {
              '--c1': card.colors.c1,
              '--c2': card.colors.c2,
              '--c3': card.colors.c3,
            } as React.CSSProperties
          }
          onClick={() => setModal(card)}
        >
          <div key={`tile-${active}`} className="sk-tile__art">
            <img src={card.image} alt="" />
          </div>
          <span className="sk-tile__label">
            Stage details
            <span className="sk-btn__ic" aria-hidden>
              <ArrowUpRight size={16} />
            </span>
          </span>
        </button>
      </div>

      {modal && (
        <div className="sk-modal" role="dialog" aria-modal="true" aria-labelledby="sk-modal-title" onClick={() => setModal(null)}>
          <div className="sk-dialog" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="sk-dialog__close" onClick={() => setModal(null)} aria-label="Close dialog">
              <X size={18} />
            </button>
            <div
              className="sk-dialog__art"
              style={
                {
                  '--c1': modal.colors.c1,
                  '--c2': modal.colors.c2,
                  '--c3': modal.colors.c3,
                } as React.CSSProperties
              }
            >
              <img src={modal.image} alt={modal.name} />
              <span className="sk-dialog__num" aria-hidden>
                {modal.num}
              </span>
            </div>
            <div className="sk-dialog__body">
              <p className="sk-dialog__eyebrow">{modal.tag}</p>
              <h2 id="sk-modal-title">{modal.name}</h2>
              <p className="sk-dialog__blurb">{modal.blurb}</p>
              <dl className="sk-facts">
                {modal.facts.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="sk-dialog__actions">
                <button
                  type="button"
                  className="sk-btn sk-btn--gold"
                  onClick={() => {
                    setModal(null)
                    scrollTo('#enquire')
                  }}
                >
                  Host a competition
                  <span className="sk-btn__ic" aria-hidden>
                    <ArrowUpRight size={15} />
                  </span>
                </button>
                <button
                  type="button"
                  className="sk-btn sk-btn--line"
                  onClick={() => {
                    setModal(null)
                    scrollTo('#quiz')
                  }}
                >
                  Try a sample quiz
                  <span className="sk-btn__ic" aria-hidden>
                    <ArrowUpRight size={15} />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
