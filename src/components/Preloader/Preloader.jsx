import { useEffect, useRef, useState } from 'react'

// When the CSS drawing in index.html finishes (draw 2.4s, fill ends 2.75s).
const DRAWN_AT_S = 2.75

/**
 * Intro loader controller.
 *
 * The loader itself is static markup in index.html (#boot) so it paints and
 * starts drawing the logo before any JavaScript loads. This component never
 * renders its own copy: it drives that same element, so the drawing runs
 * once, uninterrupted, with no handover.
 *
 *  1. shows the name and feeds the progress bar
 *  2. once the page is ready AND the drawing is done, flies the logo into
 *     the navbar's logo spot while the overlay fades
 *  3. removes the loader; the navbar logo takes over
 * `onDrawn` fires when the drawing ends (App loads the motion runtime then,
 * so GSAP's start-up can't stall the drawing); `onReveal` fires when the
 * overlay starts fading (page entrance begins). GSAP is imported lazily
 * here too, for the same reason.
 */
function Preloader({ progress, ready, onDrawn, onReveal }) {
  const [drawn, setDrawn] = useState(false)
  const rootRef = useRef(null)

  // adopt the loader from index.html
  useEffect(() => {
    const root = document.getElementById('boot')
    rootRef.current = root
    if (!root) {
      setDrawn(true)
      return
    }
    root.classList.add('is-live') // shows the name (the real font is loaded now)
    document.documentElement.classList.add('logo-intro') // navbar logo waits for ours

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const elapsed = window.__bootT == null ? DRAWN_AT_S : (performance.now() - window.__bootT) / 1000
    const left = reduce ? 0 : Math.max(0, DRAWN_AT_S - elapsed)
    const id = setTimeout(() => setDrawn(true), left * 1000)
    return () => clearTimeout(id)
  }, [])

  useEffect(() => {
    if (drawn) onDrawn?.()
  }, [drawn, onDrawn])

  // progress bar
  useEffect(() => {
    const bar = rootRef.current?.querySelector('.preloader__bar span')
    if (bar) bar.style.transform = `scaleX(${Math.max(0.04, progress)})`
  }, [progress])

  // fly to the navbar + fade the overlay
  useEffect(() => {
    if (!ready || !drawn) return
    const root = rootRef.current
    onReveal?.()
    if (!root || !root.isConnected) return

    let cancelled = false
    let anim = null
    let frame = 0
    // onReveal makes App build the whole motion system (measuring every
    // section, splitting headings): a heavy moment. Let it run while the
    // logo is still at rest, and only start the flight two frames later,
    // so the flight itself never stutters.
    // (gsap was already downloaded with the motion runtime: resolves at once)
    import('gsap').then(({ gsap }) => {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (!cancelled) anim = fly(gsap, root)
        })
      })
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      anim?.kill()
    }
  }, [ready, drawn, onReveal])

  return null
}

/** Logo flight to the navbar + overlay fade. Returns the running animation. */
function fly(gsap, root) {
  const finish = () => {
    document.documentElement.classList.remove('logo-intro')
    root.remove()
  }

  const target = document.querySelector('.nav__logo')
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!target || reduce) {
    return gsap.to(root, { opacity: 0, duration: 0.6, onComplete: finish })
  }

  // Fly the real geometry (not a CSS scale) so the SVG is redrawn crisp at
  // every size and ends pixel-identical to the 40px navbar logo. The target
  // is re-measured every frame, so a layout shift mid-flight can't make it
  // land off.
  const mark = root.querySelector('.preloader__mark')
  const svg = mark.querySelector('svg')
  const from = svg.getBoundingClientRect()
  gsap.set(mark, { width: from.width, height: from.height }) // hold the space
  Object.assign(svg.style, {
    position: 'fixed',
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    margin: 0,
  })

  const lerp = (a, b, p) => a + (b - a) * p
  const flight = { p: 0 }
  const place = () => {
    const to = target.getBoundingClientRect()
    const p = flight.p
    svg.style.left = `${lerp(from.left, to.left, p)}px`
    svg.style.top = `${lerp(from.top, to.top, p)}px`
    svg.style.width = `${lerp(from.width, to.width, p)}px`
    // glow grows into the navbar logo's own (8px, 0.4)
    svg.style.filter = `drop-shadow(0 0 ${lerp(0, 8, p)}px rgb(207 180 151 / ${lerp(0, 0.4, p)}))`
  }

  const land = () => {
    // swap in the same frame: show the navbar logo, hide ours
    svg.style.visibility = 'hidden'
    finish()
  }

  const tl = gsap.timeline({ onComplete: land })
  tl.to(root.querySelectorAll('.preloader__meta, .preloader__glow'), {
    opacity: 0,
    duration: 0.4,
    ease: 'power1.out',
  })
    .to(flight, { p: 1, duration: 1.15, ease: 'power3.inOut', onUpdate: place }, 0.15)
    .to(root, { '--veil': 0, duration: 1, ease: 'power2.inOut' }, 0.3)
  return tl
}

export default Preloader
