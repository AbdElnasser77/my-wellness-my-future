import { ScrollTrigger, gsap } from './core.js'

/*
 * Page colour + theme.
 *
 * The hero is dark (it paints its own navy), everything after it sits on
 * cream paper, and the footer is dark again. The page colour is one CSS
 * variable (--night, an "R G B" triplet) used by every light section's
 * background, shifting gently between creams as you scroll.
 *
 * `html[data-page]` says which theme is under the menu ("dark" | "light"),
 * so the navbar can switch its colours. The hero sets it while it shrinks
 * into a card (motion/hero.js); the sections below set it here.
 */
// each light section's own tone — soft enough for navy text, different
// enough that the page visibly changes as you move between sections
const PALETTE = {
  '#about': '243 233 220', // warm cream — the sky in the intro photo
  '#services': '239 230 216', // warm sand
  '#mission': '231 236 224', // soft sage
  '#vision': '228 233 238', // mist blue
  '#promise': '242 235 224', // light sand
  '#testimonials': '247 243 236', // cream
  '#membership': '233 238 228', // pale sage
  '#faq': '241 234 223', // sand
}
const STRIP = ['#mission', '#vision', '#promise']

export function setPageTheme(theme) {
  const root = document.documentElement
  if (root.dataset.page !== theme) root.dataset.page = theme
}

export function backgroundMotion() {
  const root = document.documentElement
  const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const triggers = []

  let current = null
  const fadeTo = (rgb) => {
    if (rgb === current) return
    current = rgb
    gsap.to(root, { '--night': rgb, duration: instant ? 0 : 1, ease: 'power2.inOut', overwrite: 'auto' })
  }

  // desktop: Mission → Vision → Promise slide sideways inside one pinned
  // strip, so the tone follows the slide (switching halfway between panels)
  const strip = document.querySelector('.chapters')?.strip
  if (strip) {
    const { trigger: st, stops } = strip
    const cuts = [(stops.mission + stops.vision) / 2, (stops.vision + stops.promise) / 2]
    triggers.push(
      ScrollTrigger.create({
        trigger: '.chapters',
        // starts as Mission comes up the screen, like the other sections
        start: () => st.start - window.innerHeight * 0.45,
        end: () => st.end,
        onUpdate: (self) => {
          const p = (self.scroll() - st.start) / (st.end - st.start)
          const i = p < cuts[0] ? 0 : p < cuts[1] ? 1 : 2
          fadeTo(PALETTE[STRIP[i]])
        },
      }),
    )
  }

  Object.entries(PALETTE).forEach(([sel, rgb]) => {
    if (strip && STRIP.includes(sel)) return
    const el = document.querySelector(sel)
    if (!el) return
    triggers.push(
      ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => self.isActive && fadeTo(rgb),
      }),
    )
  })

  // the dark footer: switch the menu once the footer reaches it
  const footer = document.querySelector('#contact')
  if (footer) {
    triggers.push(
      ScrollTrigger.create({
        trigger: footer,
        start: 'top 60px',
        onToggle: (self) => setPageTheme(self.isActive ? 'dark' : 'light'),
      }),
    )
  }

  return {
    revert() {
      triggers.forEach((t) => t.kill())
      gsap.killTweensOf(root)
      root.style.removeProperty('--night')
      current = null
    },
  }
}
