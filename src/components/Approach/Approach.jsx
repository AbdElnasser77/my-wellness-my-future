import { ArrowRight } from 'lucide-react'
import { MISSION, PROMISE, VISION, withItalics } from './approachContent.jsx'
import './Approach.css'

/*
 * "Our promise" after "How we care": a tall photo with three floating
 * frosted cards around it — the promise on the left, our mission and our
 * vision on the right. On desktop the section pins (vertically) and, as you scroll, the
 * panels fade and the photo opens up to fill the screen with the closing
 * line over it (motion/scenes.js). Phones / reduced motion: they stack.
 */

function Consult() {
  return (
    <a href="#contact" className="consult">
      Book a consultation
      <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
    </a>
  )
}

/* one frosted card: label + serif line (+ an optional action) — used for
   the promise, the mission and the vision alike */
function PromiseCard({ variant, eyebrow, title, id, children }) {
  return (
    <div className={`promise__panel promise__panel--${variant}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="promise__title" id={id} data-blur-words>
        {title}
      </h2>
      {children}
    </div>
  )
}

function Approach() {
  return (
    <section className="promise" id="promise" aria-labelledby="promise-title">
      <div className="promise__stage">
        <img className="promise__photo" src={PROMISE.image} alt="" loading="lazy" decoding="async" />

        <PromiseCard variant="lead" id="promise-title" {...PROMISE}>
          <Consult />
        </PromiseCard>
        <PromiseCard variant="mission" {...MISSION} />
        <PromiseCard variant="vision" {...VISION} />

        <p className="promise__closing" aria-hidden="true">
          <span>{withItalics(PROMISE.closing)}</span>
        </p>
      </div>
    </section>
  )
}

export default Approach
