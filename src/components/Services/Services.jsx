import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { SERVICES } from './servicesContent.js'
import './Services.css'

/*
 * "How we care" — 12-column grid with alternating 5/7 and 7/5 card
 * widths. Each card shows its photo with a title pill; on hover/focus a
 * light frosted panel fades up at the bottom with the title, description
 * and a "Learn more" link. On the cream page; the heading sharpens word by word and
 * the cards rise in (motion/scenes.js).
 */
function Services() {
  return (
    <section className="services" id="services" aria-labelledby="services-title">
      <div className="services__inner">
        <header className="services__head">
          <div>
            <p className="eyebrow" data-rise>
              Our services
            </p>
            <h2 className="services__title" id="services-title" data-blur-words>
              How we <em>care.</em>
            </h2>
          </div>
          <a href="#contact" className="services__all" data-rise>
            View all services
            <span className="services__all-icon" aria-hidden="true">
              <ArrowRight size={18} strokeWidth={1.75} />
            </span>
          </a>
        </header>

        <div className="services__grid">
          {SERVICES.map((s) => (
            <a key={s.id} href="#contact" className="services__card">
              <img
                className="services__photo"
                src={s.image}
                style={s.position ? { objectPosition: s.position } : undefined}
                alt=""
                width="1376"
                height="768"
                loading="lazy"
                decoding="async"
              />

              {/* resting state: title pill */}
              <div className="services__bar" aria-hidden="true">
                <span className="services__pill">{s.title}</span>
              </div>

              {/* hover state: slides up from the bottom */}
              <div className="services__panel">
                <h3 className="services__card-title">{s.title}</h3>
                <p className="services__card-text">{s.text}</p>
                <span className="services__more">
                  Learn more
                  <span className="services__more-icon" aria-hidden="true">
                    <ArrowUpRight size={15} strokeWidth={1.75} />
                  </span>
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Services
