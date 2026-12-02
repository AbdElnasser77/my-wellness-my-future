import { DUR, ScrollTrigger, gsap } from './core.js'
import { setPageTheme } from './background.js'

/*
 * Hero motion.
 *  Entrance (as the preloader lifts): the scene settles in from a slight
 *  zoom, the eyebrow rule draws, the title lines rise out of their masks,
 *  then the subtitle and the scroll cue.
 *  Scroll (desktop): the hero pins while the video shrinks into a rounded
 *  card on cream paper; the text fades and a "Discover" pill appears in the
 *  card. Halfway through, the page (and the menu) switch to the light theme.
 *  Phones / reduced motion: no pin — the page just turns light below it.
 *  (Idle loops — sun glow, scroll cue — are CSS in Hero.css.)
 */
export function heroMotion() {
  const hero = document.querySelector('#home')
  if (!hero) return null

  const mm = gsap.matchMedia()

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap
      .timeline({ defaults: { ease: 'cinema' } })
      // the brand logo is flown in by the preloader, so the brand itself stays put
      .from('.nav > *:not(.nav__brand)', { y: -24, opacity: 0, duration: DUR.m, stagger: 0.08, ease: 'power2.out', clearProps: 'transform,opacity' }, 0)
      .from('.nav__name', { x: -12, opacity: 0, duration: DUR.m, ease: 'power2.out', clearProps: 'transform,opacity' }, 0.7)
      .from('.hero__layer--image', { scale: 1.14, duration: 2.6, clearProps: 'transform' }, 0)
      .from('.hero__eyebrow span', { y: 14, opacity: 0, duration: DUR.m, clearProps: 'transform,opacity' }, 0.35)
      .from('.hero__rule', { scaleX: 0, duration: 1.6, ease: 'chapter' }, 0.45)
      .from('.hero__line', { yPercent: 112, duration: DUR.l, stagger: 0.14, clearProps: 'transform' }, 0.5)
      .from('.hero__subtitle', { y: 18, opacity: 0, duration: DUR.m, clearProps: 'transform,opacity' }, 1.05)
      .from('.hero__scroll, .hero__trail', { opacity: 0, y: 10, duration: DUR.m, stagger: 0.1, clearProps: 'transform,opacity' }, 1.3)
  })

  // ---- shrink into a card (desktop-sized screens) ----
  mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
    const cta = hero.querySelector('.hero__card-cta')
    // Note: the entrance animates .hero__layer--image, the cue's children and
    // the content's children; this scrubbed timeline only touches other
    // elements (.hero__image, .hero__cue, .hero__content...), so scrolling
    // during the entrance can't leave anything stuck.
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: '+=120%',
        pin: true,
        scrub: 0.6,
        onUpdate: (self) => setPageTheme(self.progress > 0.45 ? 'light' : 'dark'),
        onLeaveBack: () => setPageTheme('dark'),
      },
    })

    tl.to('.hero__content', { y: -90, opacity: 0, duration: 0.35 }, 0)
      .to('.hero__cue', { opacity: 0, duration: 0.15 }, 0)
      .to('.hero__shade, .hero__sun', { opacity: 0, duration: 0.5 }, 0.1)
      .fromTo(
        '.hero__scene',
        { clipPath: 'inset(0% 0% 0% 0% round 0px)' },
        { clipPath: 'inset(24% 23% 24% 23% round 26px)', duration: 0.8, ease: 'power2.inOut' },
        0.05,
      )
      .to('.hero__image', { scale: 1.12, duration: 0.8, ease: 'power2.inOut' }, 0.05)
      // the cream arrives first, so the shrink happens on paper (no grey phase)
      .to('.hero__paper', { opacity: 1, duration: 0.2 }, 0.02)
      .fromTo(cta, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.15 }, 0.82)
      .set(cta, { tabIndex: 0 }, 0.9)

    return () => {
      cta?.setAttribute('tabindex', '-1')
      setPageTheme('dark')
    }
  })

  // ---- no pin (phones, reduced motion): light once the hero is behind ----
  mm.add('(max-width: 899px), (prefers-reduced-motion: reduce)', () => {
    const st = ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: 'bottom 12%',
      // progress-based (not enter/leave) so a jump straight past the hero
      // — e.g. from the very top — still switches the theme
      onUpdate: (self) => setPageTheme(self.progress >= 1 ? 'light' : 'dark'),
    })
    setPageTheme(st.progress >= 1 ? 'light' : 'dark')
    return () => st.kill()
  })

  return mm
}
