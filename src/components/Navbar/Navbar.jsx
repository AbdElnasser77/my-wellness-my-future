import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, Menu, X } from 'lucide-react'
import './Navbar.css'

const LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Stories', href: '#testimonials' },
  { label: 'Membership', href: '#membership' },
  { label: 'FAQs', href: '#faq' },
]

// the footer counts as the last link's neighbour: no link is active there
const TRACKED = [...LINKS.map((l) => l.href), '#mission', '#vision', '#promise', '#contact']
// chapters that belong to a link
const ALIAS = { '#mission': '#about', '#vision': '#about', '#promise': '#about' }

/*
 * Fixed navbar, editorial style.
 *  - Left: logo + the name in serif. Right: plain text links,
 *    a hairline divider and a round arrow button (join).
 *  - Transparent over the hero; once you scroll it gains a glass bar.
 *  - A thin underline slides under the link of the section you're in. The
 *    section that's "current" is the last one crossing the middle of the
 *    screen — with the stacked transitions, that's the one on top.
 * The entrance animation is part of the hero intro (motion/hero.js).
 */
// `sectionsReady`: the sections below the hero mount progressively (App.jsx),
// so the scroll tracker is set up again once they are all in the page.
function Navbar({ sectionsReady = true }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('#home')
  const [scrolled, setScrolled] = useState(false)
  const linksRef = useRef(null)
  const pillRef = useRef(null)

  // glass bar after a little scroll (rAF-throttled)
  useEffect(() => {
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setScrolled(window.scrollY > 40))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  // which section is current
  useEffect(() => {
    const sections = TRACKED.map((id) => document.querySelector(id)).filter(Boolean)
    const inView = new Set()
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)))
        const current = sections.filter((s) => inView.has(s)).pop()
        if (current) setActive(ALIAS[`#${current.id}`] || `#${current.id}`)
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [sectionsReady])

  // slide the underline under the active link
  const activeRef = useRef(active)
  const placePill = () => {
    const pill = pillRef.current
    const link = linksRef.current?.querySelector(`[href="${activeRef.current}"]`)
    if (!pill) return
    if (!link) {
      pill.style.opacity = '0'
      return
    }
    pill.style.opacity = '1'
    pill.style.width = `${link.offsetWidth}px`
    pill.style.transform = `translateX(${link.offsetLeft}px)`
  }

  // first placement + resizes + font swaps: ResizeObserver reports right
  // after the browser's own layout, so measuring there is free (measuring
  // during mount forced a full-page layout in the middle of the intro)
  useEffect(() => {
    const ro = new ResizeObserver(() => placePill())
    linksRef.current && ro.observe(linksRef.current)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // later section changes
  const firstPlace = useRef(true)
  useLayoutEffect(() => {
    activeRef.current = active
    if (firstPlace.current) {
      firstPlace.current = false
      return
    }
    placePill()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  return (
    <header className={`nav${open ? ' nav--open' : ''}${scrolled ? ' nav--scrolled' : ''}`}>
      <a href="#home" className="nav__brand" aria-label="My Wellness My Future, home">
        {/* drawn as a mask so it takes the menu's colour (cream / navy) */}
        <span className="nav__logo" aria-hidden="true" />
        <span className="nav__name">My Wellness My Future</span>
      </a>

      <nav className="nav__links" aria-label="Main" ref={linksRef}>
        <span className="nav__pill" ref={pillRef} aria-hidden="true" />
        {LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="nav__link"
            aria-current={link.href === active ? 'true' : undefined}
            onClick={() => setOpen(false)}
          >
            {link.label}
          </a>
        ))}
      </nav>

      <span className="nav__divider" aria-hidden="true" />

      <a href="#contact" className="nav__cta" aria-label="Join us" title="Join us" data-magnetic>
        <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
      </a>

      <button
        type="button"
        className="nav__toggle"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
      </button>
    </header>
  )
}

export default Navbar
