import { MQ, ScrollTrigger, SplitText, blurWords, gsap } from './core.js'

/*
 * Scroll scenes for the light chapters (after the hero shrinks):
 *   - every [data-blur-words] heading: word-by-word blur reveal
 *   - every [data-rise] block: soft fade + rise once
 *   - every [data-rise-stagger] group: its children rise one by one
 *   - "How we care": photo cards rise in, opening from a clipped edge
 *   - Mission → Vision → Promise (desktop): one horizontal strip that pins;
 *     scrolling down slides it right one full screen at a time, then the
 *     Promise photo opens to full screen with the closing line over it;
 *     it never rests mid-slide (settles on the next section)
 * Phones get the reveals but no pinning (the chapters stack); reduced
 * motion gets none of it (everything is simply visible).
 */

// words start faint and out of focus, then sharpen in turn
const BLUR_FROM = { opacity: 0.06, filter: 'blur(10px)', yPercent: 14 }
const BLUR_TO = { opacity: 1, filter: 'blur(0px)', yPercent: 0 }

export function sceneMotion() {
  const mm = gsap.matchMedia()

  mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, ({ conditions }) => {
    const d = conditions.desktop
    const cleanups = []
    const chapters = document.querySelector('.chapters')
    // on desktop, Vision + Promise are revealed by the strip's own timeline
    const inStrip = (el) => d && !!el.closest('.vision, .promise')

    /* ---------- blur reveals + rises ---------- */
    gsap.utils.toArray('[data-blur-words]').forEach((el) => {
      if (inStrip(el)) return
      const r = blurWords(el)
      if (r) cleanups.push(() => r.split.revert())
    })

    gsap.utils.toArray('[data-rise]').forEach((el) => {
      if (inStrip(el)) return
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

    /* ---------- Intro: stacked capitals ---------- */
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
      // then, scrolling on, each line greys out as it climbs the screen
      introLines.forEach((line) => {
        gsap.fromTo(
          line,
          { color: '#1f2c40' },
          {
            color: 'rgba(31, 44, 64, 0.2)',
            ease: 'none',
            immediateRender: false,
            scrollTrigger: { trigger: line, start: 'top 40%', end: 'top 2%', scrub: true },
          },
        )
      })
      // the stems draw downward
      gsap.utils.toArray('.intro__stem-line').forEach((stem) => {
        gsap.fromTo(
          stem,
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: stem, start: 'top 85%', end: 'top 50%', scrub: 0.4 } },
        )
      })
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

    /* ---------- Mission: flowers grow up from the bottom edge ---------- */
    if (document.querySelector('.mission__flowers')) {
      gsap.fromTo(
        '.mission__flowers',
        { yPercent: 30, opacity: 0.3 },
        {
          yPercent: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.mission', start: 'top 85%', end: 'top top', scrub: true },
        },
      )
    }

    /* ---------- Mission → Vision → Promise: horizontal strip (desktop) ---------- */
    if (chapters && d) {
      chapters.classList.add('chapters--h')
      const track = chapters.querySelector('.chapters__track')
      const vTitle = SplitText.create('.vision__title', { type: 'words', wordsClass: 'blur-word' })
      const pTitle = SplitText.create('.promise__title', { type: 'words', wordsClass: 'blur-word' })
      const slide = (n) => () => -n * window.innerWidth

      const tl = gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: chapters,
            start: 'top top',
            end: '+=460%',
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        })
        // resting points (the strip settles on these, see below)
        .addLabel('mission')
        // hold on Mission for a beat
        .to({}, { duration: 0.25 })
        // → Vision: the photo arrives a little behind its panel
        .to(track, { x: slide(1), duration: 1, ease: 'power1.inOut' })
        .fromTo('.vision__media', { xPercent: 35 }, { xPercent: 0, duration: 1, ease: 'power2.out' }, '<')
        .fromTo('.vision__photo', { scale: 1.18 }, { scale: 1, duration: 1.4 }, '<')
        .fromTo(vTitle.words, BLUR_FROM, { ...BLUR_TO, stagger: 0.04, duration: 0.35 }, '<0.55')
        .fromTo('.vision__text [data-rise]', { y: 20, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.3 }, '<0.3')
        .addLabel('vision')
        .to({}, { duration: 0.4 })
        // → Promise
        .to(track, { x: slide(2), duration: 1, ease: 'power1.inOut' })
        .fromTo(pTitle.words, BLUR_FROM, { ...BLUR_TO, stagger: 0.04, duration: 0.35 }, '<0.6')
        .fromTo('.promise__panel--list', { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4 }, '<0.1')
        .addLabel('promise')
        .to({}, { duration: 0.4 })
        // panels clear, the photo opens to full screen, the line appears
        .to('.promise__panel', { opacity: 0, y: -24, duration: 0.3, stagger: 0.05 })
        .fromTo(
          '.promise__photo',
          { clipPath: 'inset(9% 36% 9% 36% round 22px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 0.7, ease: 'power2.inOut' },
          '-=0.15',
        )
        .to('.promise__closing', { opacity: 1, duration: 0.25 })
        .fromTo('.promise__closing em', { opacity: 0.2, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0px)', duration: 0.2 })
        // hold the full-screen photo before the page moves on
        .to({}, { duration: 0.4 })
        .addLabel('open')

      // expose the strip to motion/background.js, which tints the page per
      // panel (the panels sit side by side, so their own triggers can't)
      chapters.strip = {
        trigger: tl.scrollTrigger,
        stops: Object.fromEntries(Object.entries(tl.labels).map(([k, t]) => [k, t / tl.duration()])),
      }

      /*
       * Never rest mid-slide: when scrolling pauses inside the strip, glide
       * on to the next resting point in the direction you were going (or
       * the nearest one). Done through Lenis — GSAP's own snap fights the
       * smooth scroll.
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
        delete chapters.strip
        vTitle.revert()
        pTitle.revert()
        chapters.classList.remove('chapters--h')
        gsap.set([track, '.vision__media', '.vision__photo', '.promise__panel', '.promise__photo', '.promise__closing'], {
          clearProps: 'all',
        })
      })
    }

    /* ---------- Vision on phones: the photo rises into place ---------- */
    if (!d && document.querySelector('.vision__media')) {
      gsap.fromTo(
        '.vision__media',
        { yPercent: 12, opacity: 0 },
        { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.vision__media', start: 'top 95%', end: 'top 55%', scrub: 0.6 } },
      )
    }

    return () => cleanups.forEach((fn) => fn())
  })

  return mm
}

export { ScrollTrigger }
