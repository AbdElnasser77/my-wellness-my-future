import Lenis from 'lenis'
import { ScrollTrigger, gsap } from './core.js'
import { heroMotion } from './hero.js'
import { sceneMotion } from './scenes.js'
import { sectionMotion } from './sections.js'
import { microMotion } from './micro.js'
import { backgroundMotion } from './background.js'

/*
 * Motion runtime: GSAP, Lenis and every scroll animation.
 *
 * Loaded as its own chunk (import('./motion/runtime.js') in App.jsx) only
 * once the intro logo has finished drawing, so starting up GSAP can never
 * stall the drawing. Its CSS (motion.css, lenis.css) stays in the main
 * stylesheet so the page looks right before this arrives.
 */

/**
 * Starts smooth scrolling and builds the whole motion system. Call once the
 * page is revealed (fonts and the hero image are in, so measurements are
 * right). Returns a cleanup function that reverts everything.
 *
 * Order matters for ScrollTrigger: pins first (top → bottom), then the
 * reveals, then a sort + refresh so every trigger knows its real position.
 * Each module uses gsap.matchMedia(), so animations rebuild themselves at
 * breakpoint changes and vanish for prefers-reduced-motion.
 */
export function startMotion() {
  // Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays
  // in sync with the smoothed scroll (skipped for reduced motion)
  let lenis = null
  let tick = null
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    lenis = new Lenis({
      lerp: 0.09, // lower = smoother / floatier
      anchors: true, // smooth-scroll for in-page links like #about
    })
    window.__lenis = lenis // the chapter strip settles through it (scenes.js)
    lenis.on('scroll', ScrollTrigger.update)
    tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
  }

  // pins first, top to bottom: hero, then the scenes (promise)
  const modules = [heroMotion(), sceneMotion(), sectionMotion(), microMotion(), backgroundMotion()]

  ScrollTrigger.sort()
  ScrollTrigger.refresh()

  // late layout shifts (images decoding, fonts) → re-measure once
  const onLoad = () => ScrollTrigger.refresh()
  window.addEventListener('load', onLoad)

  return () => {
    window.removeEventListener('load', onLoad)
    modules.forEach((m) => m?.revert())
    gsap.set('.nav > *', { clearProps: 'all' })
    if (tick) gsap.ticker.remove(tick)
    lenis?.destroy()
    delete window.__lenis
  }
}

export { gsap }
