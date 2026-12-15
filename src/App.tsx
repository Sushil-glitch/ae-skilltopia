import { useCallback, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'motion/react'
import { SmoothScroll } from './lib/smooth'
import { Loader } from './components/Loader'
import { Nav } from './components/Nav'
import { Hero } from './sections/Hero'
import { Intro } from './sections/Intro'
import { Competition } from './sections/Competition'
import { Quiz } from './sections/Quiz'
import { Benefits } from './sections/Benefits'
import { Process } from './sections/Process'
import { Enquiry } from './sections/Enquiry'
import { FinalCTA, Footer } from './sections/Finale'

export default function App() {
  const [loading, setLoading] = useState(true)
  const done = useCallback(() => setLoading(false), [])

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll locked={loading}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-ink">
          Skip to content
        </a>
        <AnimatePresence>{loading && <Loader onDone={done} />}</AnimatePresence>
        <Nav ready={!loading} />
        <main id="main" aria-busy={loading}>
          <Hero ready={!loading} />
          <Intro />
          <Competition />
          <Quiz />
          <Benefits />
          <Process />
          <Enquiry />
          <FinalCTA />
        </main>
        <Footer />
      </SmoothScroll>
    </MotionConfig>
  )
}
