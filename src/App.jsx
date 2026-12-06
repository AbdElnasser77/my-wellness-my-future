import { useCallback, useEffect, useState } from 'react'
import Preloader from './components/Preloader/Preloader.jsx'
import Navbar from './components/Navbar/Navbar.jsx'
import Hero from './components/Hero/Hero.jsx'
import useHeroAssets from './hooks/useHeroAssets.js'

// All stylesheets stay in the main bundle, in cascade order. The sections
// are loaded lazily below, but their CSS must still come before the theme
// layers (light / fit-screen / glass).
import './components/Navbar/Navbar.css'
import './components/Hero/Hero.css'
import './components/Approach/Approach.css'
import './components/Services/Services.css'
import './components/Testimonials/Testimonials.css'
import './components/Membership/Membership.css'
import './components/Faq/Faq.css'
import './components/Footer/Footer.css'
import './light.css' // cream pages: testimonials, membership, FAQ
import './fit-screen.css' // one screen per section
import './glass.css' // glass on the dark footer
import 'lenis/dist/lenis.css'
import './motion/motion.css'

/*
 * Everything below the hero, in page order. Each is its own small chunk:
 * they all start downloading at once, then mount one per frame while the
 * intro logo draws, so no single main-thread task is long enough to make
 * the drawing stutter.
 */
const SECTIONS = [
  () => import('./components/Approach/Intro.jsx'), // statement + drifting photos
  () => import('./components/Services/Services.jsx'), // "How we care" row
  () => import('./components/Approach/Approach.jsx'), // promise (with mission + vision)
  () => import('./components/Testimonials/Testimonials.jsx'),
  () => import('./components/Membership/Membership.jsx'),
  () => import('./components/Faq/Faq.jsx'),
  () => import('./components/Footer/Footer.jsx'),
]
const FOOTER = SECTIONS.length - 1

const nextFrame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)))

function useProgressiveSections() {
  const [sections, setSections] = useState([])

  useEffect(() => {
    let cancelled = false
    const pending = SECTIONS.map((load) => load()) // download in parallel
    ;(async () => {
      for (const p of pending) {
        const mod = await p
        await nextFrame() // one section per task
        if (cancelled) return
        setSections((prev) => [...prev, mod.default])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return { sections, allMounted: sections.length === SECTIONS.length }
}

function App() {
  const { progress, ready: loaded, markVideoReady } = useHeroAssets()
  const { sections, allMounted } = useProgressiveSections()

  // GSAP + Lenis + scroll animations: fetched once the logo has drawn
  const [motion, setMotion] = useState(null)
  const onDrawn = useCallback(() => {
    import('./motion/runtime.js').then((m) => setMotion(m))
  }, [])

  // the page "starts" when the overlay lifts
  const [ready, setReady] = useState(false)
  const onReveal = useCallback(() => setReady(true), [])

  useEffect(() => {
    if (!ready || !motion) return
    return motion.startMotion()
  }, [ready, motion])

  // no scrolling while the loader is up
  useEffect(() => {
    document.body.style.overflow = ready ? '' : 'hidden'
  }, [ready])

  const mainSections = sections.slice(0, FOOTER)
  const Footer = sections[FOOTER]

  return (
    <>
      <Preloader
        progress={progress}
        ready={loaded && allMounted && !!motion}
        onDrawn={onDrawn}
        onReveal={onReveal}
      />

      {/* The page renders (and loads) behind the loader; its entrance
          animations are held until data-ready flips to true. */}
      <div className="app" data-ready={ready}>
        <Navbar sectionsReady={allMounted} />
        <main>
          <Hero onReady={markVideoReady} />
          {mainSections.map((Section, i) => (
            <Section key={i} />
          ))}
        </main>
        {Footer && <Footer />}
      </div>
    </>
  )
}

export default App
