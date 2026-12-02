import { INTRO, withItalics } from './approachContent.jsx'
import './Approach.css'

/*
 * Intro — the name as a large serif statement, revealed word by word as
 * you scroll (motion/scenes.js), with the intro text and our goals under it.
 * Sits right under the hero, which has just shrunk into a card above it.
 */
function Intro() {
  return (
    <section className="intro" id="about" aria-labelledby="intro-title">
      <div className="intro__inner">
        <h2 className="intro__statement" id="intro-title" data-blur-words>
          {withItalics(INTRO.statement)}
        </h2>
        <p className="intro__text" data-rise>
          {INTRO.text}
        </p>

        <div className="intro__goals">
          <p className="eyebrow" data-rise>
            {INTRO.goalsTitle}
          </p>
          <ol className="intro__goal-list" data-rise-stagger>
            {INTRO.goals.map((goal, i) => (
              <li key={goal} className="intro__goal">
                <span className="intro__goal-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="intro__goal-text">{goal}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

export default Intro
