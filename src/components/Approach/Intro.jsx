import { ArrowRight } from 'lucide-react'
import { INTRO, withItalics } from './approachContent.jsx'
import './Approach.css'

/*
 * Intro ("Our philosophy") — the photo fills the section on the right and
 * melts into the warm cream page on the left (same colour as its sky and
 * as the paper the hero shrinks onto), so the section reads as part of the
 * page. Copy on the left: eyebrow, headline, text, a pill, and our goals as
 * an icon row. The photo fades in as you scroll in (motion/scenes.js).
 */
function Intro() {
  return (
    <section className="intro" id="about" aria-labelledby="intro-title">
      <div className="intro__bg" aria-hidden="true">
        <img className="intro__photo" src={INTRO.image} alt="" loading="lazy" decoding="async" />
      </div>

      <div className="intro__copy">
        <p className="eyebrow intro__eyebrow" data-rise>
          {INTRO.eyebrow}
        </p>

        <h2 className="intro__title" id="intro-title">
          {INTRO.title.map((line, i) => (
            <span key={i} className="intro__mask">
              <span className="intro__line">{withItalics(line)}</span>
            </span>
          ))}
        </h2>

        <p className="intro__text" data-rise>
          {INTRO.text}
        </p>

        <a href="#goals" className="intro__cta" data-rise>
          {INTRO.goalsTitle}
          <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
        </a>

        <ul className="intro__goal-list" id="goals" aria-label={INTRO.goalsTitle} data-rise-stagger>
          {INTRO.goals.map(({ text, icon: Icon }) => (
            <li key={text} className="intro__goal">
              <Icon className="intro__goal-icon" size={30} strokeWidth={1.3} aria-hidden="true" />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default Intro
