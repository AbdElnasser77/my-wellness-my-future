import { ArrowRight } from 'lucide-react'
import { MISSION, PROMISE, VISION, withItalics } from './approachContent.jsx'
import './Approach.css'

/*
 * Three chapters after "How we care", side by side on one horizontal
 * strip (animations in motion/scenes.js). On desktop the strip pins and
 * scrolling down slides it to the right, one full screen at a time:
 *   Mission — centred heading, text and a pill; cut-out wildflowers along
 *             the bottom edge
 *   Vision  — text on the left; the photo on the right
 *   Promise — tall photo with two frosted panels overlapping it; then the
 *             panels fade and the photo opens up to fill the screen
 * Phones / reduced motion: the three simply stack.
 */

function Consult() {
  return (
    <a href="#contact" className="consult">
      Book a consultation
      <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
    </a>
  )
}

function Approach() {
  return (
    <div className="chapters">
      <div className="chapters__track">
        {/* ---------- Mission ---------- */}
        <section className="mission" id="mission" aria-labelledby="mission-title">
          <div className="mission__inner">
            <p className="eyebrow">{MISSION.eyebrow}</p>
            <h2 className="mission__title" id="mission-title" data-blur-words>
              {withItalics(MISSION.title)}
            </h2>
            <p className="mission__text" data-rise>
              {MISSION.text}
            </p>
            <p className="mission__strong" data-rise>
              {MISSION.strong}
            </p>
            <div data-rise>
              <Consult />
            </div>
          </div>
          <img
            className="mission__flowers"
            src={MISSION.image}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
          />
        </section>

        {/* ---------- Vision ---------- */}
        <section className="vision" id="vision" aria-labelledby="vision-title">
          <div className="vision__text">
            <p className="eyebrow">{VISION.eyebrow}</p>
            <h2 className="vision__title" id="vision-title" data-blur-words>
              {VISION.title}
            </h2>
            <p className="vision__body" data-rise>
              {VISION.text}
            </p>
            <p className="vision__strong" data-rise>
              {VISION.strong}
            </p>
            <div data-rise>
              <Consult />
            </div>
          </div>
          <div className="vision__media">
            <img className="vision__photo" src={VISION.image} alt="" loading="lazy" decoding="async" />
          </div>
        </section>

        {/* ---------- Promise ---------- */}
        <section className="promise" id="promise" aria-labelledby="promise-title">
          <div className="promise__stage">
            <img className="promise__photo" src={PROMISE.image} alt="" loading="lazy" decoding="async" />

            <div className="promise__panel promise__panel--lead">
              <p className="eyebrow">{PROMISE.eyebrow}</p>
              <h2 className="promise__title" id="promise-title" data-blur-words>
                {PROMISE.title}
              </h2>
            </div>

            <div className="promise__panel promise__panel--list">
              <ul className="promise__points">
                {PROMISE.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <Consult />
            </div>

            <p className="promise__closing" aria-hidden="true">
              <span>{withItalics(PROMISE.closing)}</span>
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Approach
