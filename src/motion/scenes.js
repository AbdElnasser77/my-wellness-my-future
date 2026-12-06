import { MQ, ScrollTrigger, blurWords, gsap } from './core.js'

/*
 * Scroll scenes for the light chapters (after the hero shrinks):
 *   - every [data-blur-words] heading: word-by-word blur reveal
 *   - every [data-rise] block: soft fade + rise once
 *   - every [data-rise-stagger] group: its children rise one by one
 *   - "How we care": photo cards rise in, opening from a clipped edge
 *   - Promise (desktop): the section pins; the panels (promise, mission +
 *     vision) clear and the photo opens to full screen with the closing
 *     line over it; it never rests half-open (settles on either end)
 * Phones get the reveals but no pinning (the chapters stack); reduced
 * motion gets none of it (everything is simply visible).
 */

export function sceneMotion() {
  const mm = gsap.matchMedia()

  mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, ({ conditions }) => {
    const d = conditions.desktop
    const cleanups = []
    const promise = document.querySelector('.promise')

    /* ---------- blur reveals + rises ---------- */
    gsap.utils.toArray('[data-blur-words]').forEach((el) => {
      // the Promise cards pin with their section: their lines sharpen as
      // the section arrives, so they're all clear by the time it pins
      const inPin = d && promise?.contains(el)
      const r = blurWords(el, inPin ? { trigger: promise, start: 'top 75%', end: 'top 5%' } : undefined)
      if (r) cleanups.push(() => r.split.revert())
    })

    gsap.utils.toArray('[data-rise]').forEach((el) => {
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 1.1,
        ease: 'cinema',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    })

    // groups whose children rise one after another
    gsap.utils.toArray('[data-rise-stagger]').forEach((el) => {
      gsap.from(el.children, {
        y: 30,
        opacity: 0,
        duration: 1.1,
        ease: 'cinema',
        stagger: 0.12,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    })

    /* ---------- Intro: headline lines + the photo fading in ---------- */
    const introLines = gsap.utils.toArray('.intro__line')
    if (introLines.length) {
      // the lines rise out of their masks as the title comes into view
      gsap.from(introLines, {
        yPercent: 105,
        duration: 1.3,
        ease: 'cinema',
        stagger: 0.1,
        clearProps: 'transform',
        scrollTrigger: { trigger: '.intro__title', start: 'top 80%', once: true },
      })
      // the photo fades in over the page as the section scrolls in
      gsap.fromTo(
        '.intro__bg',
        { opacity: 0 },
        { opacity: 1, ease: 'none', scrollTrigger: { trigger: '.intro', start: 'top 80%', end: 'top 15%', scrub: true } },
      )
    }

    /* ---------- How we care: photo cards rise in ---------- */
    gsap.utils.toArray('.services__card').forEach((card, i) => {
      const photo = card.querySelector('.services__photo')
      gsap
        .timeline({ scrollTrigger: { trigger: card, start: 'top 90%', once: true }, delay: d ? (i % 2) * 0.12 : 0 })
        .fromTo(
          card,
          { y: d ? 70 : 40, opacity: 0, clipPath: 'inset(14% 0% 0% 0% round 24px)' },
          { y: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.3, ease: 'cinema', clearProps: 'transform,opacity,clipPath' },
        )
        .from(photo, { scale: 1.3, duration: 1.8, ease: 'cinema', clearProps: 'transform' }, 0)
    })

    /* ---------- Promise: pins, then the photo opens up (desktop) ---------- */
    if (promise && d) {
      const tl = gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: promise,
            start: 'top top',
            end: '+=180%',
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        })
        // resting points (the section settles on these, see below)
        .addLabel('card')
        // hold on the card + panels for a beat
        .to({}, { duration: 0.35 })
        // the photo opens to full screen and the cards clear as it grows,
        // then the line appears
        .to('.promise__panel', { opacity: 0, y: -24, duration: 0.4, stagger: 0.05 })
        .fromTo(
          '.promise__photo',
          // the woman stands right of centre in the photo: while it's a
          // card the photo is slid left 19% so she sits inside it, and the
          // cut-out is shifted right by the same amount so the card itself
          // stays centred (36% from each edge). Both ease back together.
          { clipPath: 'inset(9% 17% 9% 55% round 22px)', xPercent: -19 },
          { clipPath: 'inset(0% 0% 0% 0% round 0px)', xPercent: 0, duration: 0.7, ease: 'power2.inOut' },
          '<', // starts with the cards (labels are resting points, so no label)
        )
        .to('.promise__closing', { opacity: 1, duration: 0.25 })
        .fromTo('.promise__closing em', { opacity: 0.2, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0px)', duration: 0.2 })
        // hold the full-screen photo before the page moves on
        .to({}, { duration: 0.4 })
        .addLabel('open')

      /*
       * Never rest half-open: when scrolling pauses inside the pin, glide
       * on to the end you were heading for (or the nearest). Done through
       * Lenis — GSAP's own snap fights the smooth scroll.
       */
      const lenis = window.__lenis
      if (lenis) {
        const st = tl.scrollTrigger
        const stops = Object.values(tl.labels)
          .map((t) => t / tl.duration())
          .sort((a, b) => a - b)
        let dir = 1
        let timer = 0
        const settle = () => {
          if (!st.isActive) return
          const p = st.progress
          if (stops.some((s) => Math.abs(s - p) < 0.004)) return // already resting
          const ahead = dir > 0 ? stops.find((s) => s > p) : [...stops].reverse().find((s) => s < p)
          const nearest = stops.reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a))
          const stop = ahead ?? nearest
          lenis.scrollTo(st.start + stop * (st.end - st.start), {
            duration: 0.9,
            easing: (t) => 1 - Math.pow(1 - t, 3),
          })
        }
        const onScroll = (e) => {
          if (e.direction) dir = e.direction
          clearTimeout(timer)
          timer = setTimeout(settle, 160)
        }
        lenis.on('scroll', onScroll)
        cleanups.push(() => {
          clearTimeout(timer)
          lenis.off('scroll', onScroll)
        })
      }

      cleanups.push(() => {
        gsap.set(['.promise__panel', '.promise__photo', '.promise__closing'], { clearProps: 'all' })
      })
    }

    return () => cleanups.forEach((fn) => fn())
  })

  return mm
}

export { ScrollTrigger }
