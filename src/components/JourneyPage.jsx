import { motion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import '../impact-report-nav-home.css'
import '../journey-origin-refine.css'
import '../journey-purpose-refine.css'
import '../journey-team.css'
import '../journey-team-reference.css'
import '../journey-team-mobile-final.css'
import '../journey-team-laptop-fit.css'
import '../journey-mobile-text-spacing.css'
import '../journey-hero-mobile-zoomout.css'
import '../journey.css'

const asset = (file) => `${import.meta.env.BASE_URL}assets/${file}`

const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: false, amount: 0.18 },
  transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
}

function backHome() {
  window.location.href = '/'
}

export default function JourneyPage() {
  return (
    <main className="journey-page">
      <header className="journey-nav impact-report-nav">
        <button className="journey-nav__brand impact-report-nav__brand" onClick={backHome} aria-label="Back to Brutti™ Sdn Bhd home">
          <img src={asset('logo-brutti-white.png')} alt="Brutti™ Sdn Bhd" />
        </button>
        <button className="journey-nav__back impact-report-nav__back" onClick={backHome}>
          <ArrowLeft size={16} /> Back to home
        </button>
      </header>

      <section className="journey-hero">
        <motion.div
          className="journey-hero__media"
          initial={{ opacity: 0, scale: 1.035 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <img src={asset('our-journey-web.jpg')} alt="Brutti™ Sdn Bhd journey" loading="eager" fetchPriority="high" decoding="async" />
          <div className="journey-hero__shade" />
        </motion.div>

        <div className="journey-shell journey-hero__content">
          <motion.p
            className="journey-kicker journey-kicker--light"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.65 }}
          >
            Our journey · Sabah
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 34 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            Built one chapter<br />at a time.
          </motion.h1>
          <motion.p
            className="journey-hero__intro"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.75 }}
          >
            Brutti™ Sdn Bhd grew from a simple DIY idea into a furniture journey shaped by resilience, hands-on craft and the belief that useful materials deserve a second life.
          </motion.p>
        </div>
      </section>

      <section className="journey-section journey-section--light journey-section--origin">
        <div className="journey-shell journey-origin">
          <motion.div className="journey-origin__copy" {...reveal}>
            <p className="journey-kicker">01 · The beginning</p>
            <h2>From a <span>backyard idea.</span></h2>
            <p>
              During the disruption of 2020, Lukman and Faznur combined their woodworking and metalworking skills to create a new path for their crew. A humble bedside table made in the backyard became the beginning of something bigger.
            </p>
          </motion.div>

          <motion.figure className="journey-origin__image" {...reveal} transition={{ ...reveal.transition, delay: 0.08 }}>
            <img src={asset('belakang rumah.webp')} alt="The early Brutti™ Sdn Bhd journey" loading="lazy" decoding="async" />
            <figcaption>Where the idea began</figcaption>
          </motion.figure>
        </div>
      </section>

      <section className="journey-section journey-section--green">
        <div className="journey-shell">
          <motion.div className="journey-section__head" {...reveal}>
            <p className="journey-kicker journey-kicker--light">02 · Spaces along the way</p>
            <h2>Every workshop tells part of the story.</h2>
            <p>
              As Brutti™ Sdn Bhd evolved, different workshop spaces became part of the journey — places where ideas were tested, pieces were built and the team kept moving forward.
            </p>
          </motion.div>

          <div className="journey-workshops">
            {[
              ['kilang jalan ramayah.webp', 'Jalan Ramayah'],
              ['kilang kinarut.webp', 'Kinarut'],
              ['kilang kkip.webp', 'KKIP'],
            ].map(([image, label], index) => (
              <motion.figure
                className="journey-workshop-card"
                key={label}
                initial={{ opacity: 0, y: 34 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.18 }}
                transition={{ duration: 0.75, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <img src={asset(image)} alt={`Brutti™ Sdn Bhd workshop in ${label}`} loading="lazy" decoding="async" />
                <figcaption><span>0{index + 1}</span>{label}</figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>

      <section className="journey-section journey-section--light journey-section--purpose">
        <div className="journey-shell journey-purpose">
          <motion.figure className="journey-purpose__image" {...reveal}>
            <img src={asset('karya anak bangsa.webp')} alt="Brutti™ Sdn Bhd custom work" loading="lazy" decoding="async" />
          </motion.figure>

          <motion.div className="journey-purpose__copy" {...reveal} transition={{ ...reveal.transition, delay: 0.08 }}>
            <p className="journey-kicker">03 · Made with purpose</p>
            <h2>Craft that gives materials <span>another life.</span></h2>
            <p>
              Pallet wood remains central to the way Brutti™ Sdn Bhd thinks about making — transforming recovered material into functional pieces designed to be used, kept and appreciated.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="journey-section journey-section--team">
        <div className="journey-shell journey-team">
          <motion.div className="journey-team__copy" {...reveal}>
            <p className="journey-kicker journey-kicker--light">04 · Today</p>
            <h2>The People <span>Behind the Journey.</span></h2>
            <p>
              Behind every custom piece is a team that designs, builds, coordinates and keeps improving how things are made. From workshop to operations, Brutti grows through practical skills, collaboration and hands-on craftsmanship.
            </p>

            <div className="journey-team__values" aria-label="Brutti™ Sdn Bhd team values">
              <span>Built together</span>
              <span>Growing together</span>
              <span>Going further</span>
            </div>

            <button className="journey-primary journey-team__cta-desktop" onClick={backHome}>
              Return to Brutti™ Sdn Bhd <ArrowUpRight size={17} />
            </button>
          </motion.div>

          <motion.div
            className="journey-team__stage"
            aria-label="The Brutti™ Sdn Bhd team"
            initial={{ opacity: 0, y: 30, scale: .985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.12 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          >
            <figure className="journey-team__composite">
              <img
                src={`${asset('brutti-hd.webp')}?v=20260908-clean-original-position`}
                alt="The Brutti™ Sdn Bhd team"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </motion.div>

          <button className="journey-primary journey-team__cta-mobile" onClick={backHome}>
            Return to Brutti™ Sdn Bhd <ArrowUpRight size={17} />
          </button>
        </div>
      </section>
    </main>
  )
}
