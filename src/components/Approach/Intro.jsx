import { INTRO } from './approachContent.jsx'
import './Approach.css'

/*
 * Intro — the name set huge in stacked capitals that fill the screen; as you
 * scroll on, each line greys out in turn, a thin stem draws down, and the
 * blocks (the intro, then our goals) rise in underneath.
 * Motion lives in motion/scenes.js.
 */

function Stem() {
  return (
    <div className="intro__stem" aria-hidden="true">
      <span className="intro__stem-line" />
    </div>
  )
}

function Intro() {
  return (
    <section className="intro" id="about" aria-labelledby="intro-title">
      <div className="intro__hold">
        <h2 className="intro__title" id="intro-title" aria-label={INTRO.title.join(' ')}>
          {INTRO.title.map((line, i) => (
            <span key={i} className="intro__mask" aria-hidden="true">
              <span className={`intro__line${i % 2 ? ' intro__line--italic' : ''}`}>{line}</span>
            </span>
          ))}
        </h2>
      </div>

      <Stem />

      <div className="intro__block" data-rise-stagger>
        <h3 className="intro__lead">{INTRO.lead}</h3>
        <p className="intro__text">{INTRO.text}</p>
      </div>

      <Stem />

      <div className="intro__block">
        <h3 className="intro__lead" data-rise>
          {INTRO.goalsTitle}
        </h3>
        <ol className="intro__goal-list" data-rise-stagger>
          {INTRO.goals.map((goal) => (
            <li key={goal} className="intro__goal">
              {goal}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default Intro
