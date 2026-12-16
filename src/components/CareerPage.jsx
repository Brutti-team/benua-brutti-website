import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { Pause, Play, ArrowLeft, ArrowUpRight, BriefcaseBusiness, Cog, GraduationCap, Hammer, Mail, Wrench, Users, Sparkles } from 'lucide-react'
import '../career.css'
import weldingVideo from '../career-hero.mp4?url'

const asset = (file) => `${import.meta.env.BASE_URL}assets/${file}`

const roles = [
  {
    title: 'Internship Programme',
    tag: 'Students & fresh talent',
    icon: GraduationCap,
    description: 'Learn through real projects across our workshop, operations, creative work and digital initiatives.',
  },
  {
    title: 'Machinist',
    tag: 'Workshop',
    icon: Wrench,
    description: 'Support precise workshop production and machine-based fabrication as part of our hands-on build team.',
  },
  {
    title: 'Operator',
    tag: 'Production',
    icon: Cog,
    description: 'Operate workshop machinery and support day-to-day production with a focus on safety, consistency and quality.',
  },
  {
    title: 'Artisan',
    tag: 'Craft & making',
    icon: Hammer,
    description: 'Work with materials, tools and practical design to turn ideas into useful, well-made pieces.',
  },
  {
    title: 'General Application',
    tag: 'Other opportunities',
    icon: BriefcaseBusiness,
    description: 'Do not see your role listed? Send us your profile for future workshop, production, operations or creative opportunities.',
  },
]

function backHome() {
  window.location.href = '/'
}

function CareerHeroFilm() {
  const videoRef = useRef(null)
  const reducedMotion = useReducedMotion()
  const [failed, setFailed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [userPlayback, setUserPlayback] = useState(null)
  const wantsPlay = userPlayback ?? !reducedMotion

  useEffect(() => {
    const video = videoRef.current
    if (!video || failed) return
    if (wantsPlay) {
      video.muted = true
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  }, [failed, wantsPlay])

  return (
    <figure className="career-hero__visual">
      {!failed && (
        <video
          ref={videoRef}
          src={asset('Brutti_Impact_Website.mp4')}
          autoPlay={wantsPlay}
          muted
          loop
          playsInline
          preload="auto"
          aria-label="Brutti artisans and recovered pallet wood"
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => { setFailed(true); setPlaying(false) }}
          style={{ position: 'absolute', inset: 0, display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', background: '#153f32' }}
        />
      )}
      {!failed && (
        <button
          type="button"
          aria-label={playing ? 'Pause careers video' : 'Play careers video'}
          onClick={() => {
            const video = videoRef.current
            if (!video) return
            const shouldPlay = video.paused
            setUserPlayback(shouldPlay)
            if (shouldPlay) {
              video.muted = true
              video.play().catch(() => {})
            } else {
              video.pause()
            }
          }}
          style={{ position: 'absolute', top: 12, right: 12, zIndex: 2, display: 'grid', placeItems: 'center', width: 38, height: 38, borderRadius: '50%', border: '1px solid rgba(255,255,255,.4)', background: 'rgba(8,35,26,.75)', color: '#fff', cursor: 'pointer' }}
        >
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        </button>
      )}
      {failed && (
        <div role="status" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', padding: 24, color: '#fff', textAlign: 'center' }}>
          Video temporarily unavailable.
        </div>
      )}
      <figcaption><span>Made with purpose</span><strong>Real work. Real impact.</strong></figcaption>
    </figure>
  )
}

function CareerWeldingFilm() {
  const figureRef = useRef(null)
  const videoRef = useRef(null)
  const nearViewport = useInView(figureRef, { once: true, margin: '150px 0px' })
  const reducedMotion = useReducedMotion()
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [userPlayback, setUserPlayback] = useState(null)
  const wantsPlay = userPlayback ?? !reducedMotion

  useEffect(() => {
    const video = videoRef.current
    if (!video || failed) return
    if (wantsPlay) {
      video.muted = true
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  }, [nearViewport, wantsPlay, failed])

  return (
    <motion.figure
      className="recruitment__team"
      ref={figureRef}
      initial={reducedMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{ duration: reducedMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      {nearViewport && !failed && (
        <video
          ref={videoRef}
          src={weldingVideo}
          autoPlay={wantsPlay}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="Brutti artisan working in the workshop"
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => { setFailed(true); setPlaying(false) }}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', objectFit: 'cover', objectPosition: 'center' }}
        />
      )}
      {nearViewport && !failed && (
        <button
          type="button"
          aria-label={playing ? 'Pause workshop video' : 'Play workshop video'}
          onClick={() => {
            const video = videoRef.current
            if (!video) return
            const shouldPlay = video.paused
            setUserPlayback(shouldPlay)
            if (shouldPlay) {
              video.muted = true
              video.play().catch(() => {})
            } else video.pause()
          }}
          style={{ position: 'absolute', top: 12, right: 12, zIndex: 2, display: 'grid', placeItems: 'center', width: 38, height: 38, borderRadius: '50%', border: '1px solid rgba(255,255,255,.4)', background: 'rgba(8,35,26,.75)', color: '#fff', cursor: 'pointer' }}
        >
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        </button>
      )}
      {failed && (
        <div role="status" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', padding: 24, color: '#fff', textAlign: 'center' }}>Video temporarily unavailable.</div>
      )}
      <figcaption><Users size={17} aria-hidden="true" /> One team. Many talents.</figcaption>
    </motion.figure>
  )
}

export default function CareerPage() {
  const reduceHeadlineMotion = useReducedMotion()
  const showcaseEase = [0.22, 1, 0.36, 1]
  const showcaseItem = {
    hidden: { clipPath: reduceHeadlineMotion ? 'inset(-4px)' : 'inset(0% 0% 100% 0%)', y: reduceHeadlineMotion ? 0 : 12 },
    visible: { clipPath: 'inset(-4px -4px -4px -4px)', y: 0, transition: { duration: reduceHeadlineMotion ? 0 : 0.55, ease: showcaseEase } },
  }
  const showcasePhoto = {
    hidden: { x: reduceHeadlineMotion ? 0 : 36 },
    visible: { x: 0, transition: { duration: reduceHeadlineMotion ? 0 : 0.82, ease: showcaseEase } },
  }
  const showcaseButton = {
    hidden: { x: reduceHeadlineMotion ? 0 : -14, clipPath: reduceHeadlineMotion ? 'inset(-12px -12px -12px -12px)' : 'inset(0% 100% 0% 0%)' },
    visible: { x: 0, clipPath: 'inset(-12px -12px -12px -12px)', transition: { duration: reduceHeadlineMotion ? 0 : 0.55, ease: showcaseEase } },
  }
  const showcaseTitle = {
    ...showcaseItem,
    hidden: { ...showcaseItem.hidden, '--showcase-line': reduceHeadlineMotion ? 1 : 0 },
    visible: { ...showcaseItem.visible, '--showcase-line': 1, transition: { ...showcaseItem.visible.transition, '--showcase-line': { duration: reduceHeadlineMotion ? 0 : 0.75, delay: reduceHeadlineMotion ? 0 : 0.24, ease: showcaseEase } } },
  }
  const showcaseCard = (direction, delay) => ({
    hidden: { clipPath: reduceHeadlineMotion ? 'inset(-28px -28px -28px -28px round 24px)' : direction === 'left' ? 'inset(0% 100% 0% 0% round 24px)' : 'inset(0% 0% 0% 100% round 24px)' },
    visible: { clipPath: 'inset(-28px -28px -28px -28px round 24px)', transition: { duration: reduceHeadlineMotion ? 0 : 0.82, delay: reduceHeadlineMotion ? 0 : delay, delayChildren: reduceHeadlineMotion ? 0 : delay + 0.18, staggerChildren: reduceHeadlineMotion ? 0 : 0.07, ease: showcaseEase } },
  })
  const applyHref = 'mailto:hr@brutti.my?subject=Career%20Application%20-%20Brutti%E2%84%A2%20Sdn%20Bhd'

  return (
    <main className="career-page">
      <header className="career-page__nav">
        <button className="career-page__brand" onClick={backHome} aria-label="Back to Brutti™ Sdn Bhd home">
          <img
            className="career-page__brand-logo brutti-logo-img"
            src={asset('logo-brutti-white.png')}
            alt="Brutti™ Sdn Bhd"
            decoding="async"
          />
        </button>
        <button className="career-page__back" onClick={backHome}>
          <ArrowLeft size={17} /> Back to home
        </button>
      </header>

      <nav className="career-page__section-nav" aria-label="Career page sections">
        <a href="#why-us">Why with us</a>
        <a href="#internship">Internship</a>
        <a href="#openings">Open positions</a>
        <a href="#apply">Email</a>
      </nav>

      <section className="career-page__hero" aria-labelledby="career-hero-title">
        <div className="career-page__hero-inner">
          <div className="career-hero__layout">
            <div className="career-hero__copy">
              <p className="career-kicker">Join our team · Sabah</p>
              <h1 id="career-hero-title">
                Build your future
                <motion.em
                  initial={reduceHeadlineMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.4 }}
                  transition={{ duration: reduceHeadlineMotion ? 0 : 0.85, delay: reduceHeadlineMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
                >
                  with Brutti.
                </motion.em>
              </h1>
              <p className="career-hero__description">
                Create meaningful work, develop your skills and grow with our team.
                We turn practical ideas into furniture, spaces and solutions right here in Sabah.
              </p>
              <div className="career-hero__actions">
                <a className="career-primary-button" href="#openings">
                  <span>Explore Opportunities</span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
                <a className="career-hero__secondary" href={applyHref}>
                  <Mail size={16} aria-hidden="true" />
                  <span>Send Your Application</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
            <CareerHeroFilm />
          </div>
        </div>
      </section>

      <div className="recruitment">
        <section id="why-us" className="recruitment__why" aria-labelledby="recruitment-why-title">
          <CareerWeldingFilm />
          <div className="recruitment__why-copy">
            <motion.span className="recruitment__eyebrow" initial={reduceHeadlineMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: reduceHeadlineMotion ? 0 : 0.55, delay: reduceHeadlineMotion ? 0 : 0.04, ease: [0.22, 1, 0.36, 1] }}>01 / Why with us</motion.span>
            <motion.h2 id="recruitment-why-title" initial={reduceHeadlineMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: reduceHeadlineMotion ? 0 : 0.55, delay: reduceHeadlineMotion ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }}>Your work has <em>purpose.</em></motion.h2>
            <motion.p initial={reduceHeadlineMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: reduceHeadlineMotion ? 0 : 0.55, delay: reduceHeadlineMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}>Brutti is a hands-on environment where ideas move from conversations into real projects. Bring your curiosity, learn alongside the team and see the results of your work.</motion.p>
            <div className="recruitment__reasons">
              {[
                { icon: Hammer, title: 'Real experience', text: 'Learn through practical projects.' },
                { icon: Users, title: 'Different disciplines', text: 'Work alongside people with different skills.' },
                { icon: Sparkles, title: 'Meaningful work', text: 'Make useful things with visible impact.' },
              ].map(({ icon: Icon, title, text }, index) => (
                <motion.div key={title} initial={reduceHeadlineMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: reduceHeadlineMotion ? 0 : 0.55, delay: reduceHeadlineMotion ? 0 : 0.08 + index * 0.09, ease: [0.22, 1, 0.36, 1] }}><span className="recruitment__icon"><Icon size={19} aria-hidden="true" /></span><div><strong>{title}</strong><small>{text}</small></div></motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="recruitment__path-showcase" aria-labelledby="recruitment-path-title">
          <motion.header className="recruitment__path-heading" initial={reduceHeadlineMotion ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: false, amount: 0.2 }}
              variants={{ hidden: {}, visible: { transition: { staggerChildren: reduceHeadlineMotion ? 0 : 0.11 } } }}>
            <motion.span className="recruitment__path-kicker" variants={showcaseItem}>Careers at Brutti</motion.span>
            <motion.h2 id="recruitment-path-title" variants={showcaseTitle}>Be Part of <em>Our Team</em></motion.h2>
            <motion.p variants={showcaseItem}>Build, create and grow with a team that turns ideas into real impact.</motion.p>
          </motion.header>
          <div className="recruitment__path-grid">
            <motion.section className="recruitment__career-path" aria-labelledby="recruitment-career-path-title" initial={reduceHeadlineMotion ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: false, amount: 0.2 }}
              variants={showcaseCard('left', 0.04)}>
              <motion.img className="recruitment__path-photo" variants={showcasePhoto} src={asset('career-roles/artisan-work.webp')} alt="Brutti artisan working with timber" loading="lazy" decoding="async" />
              <div className="recruitment__path-copy">
                <motion.div className="recruitment__path-title-row" variants={showcaseItem}>
                  <span className="recruitment__eyebrow" aria-hidden="true">01</span>
                  <h2 id="recruitment-career-path-title">Career Opportunities</h2>
                </motion.div>
                <motion.div className="recruitment__path-subtitle" variants={showcaseItem}>Build your career <em>with Brutti.</em></motion.div>
                <motion.p variants={showcaseItem}>Explore hands-on opportunities in craftsmanship, machining and workshop operations. Find a role that matches your skills and interests.</motion.p>
                <motion.a className="recruitment__button recruitment__button--cream" variants={showcaseButton} href="#openings">Explore opportunities <ArrowUpRight size={16} aria-hidden="true" /></motion.a>
              </div>
            </motion.section>
            <motion.section id="internship" className="recruitment__internship" aria-labelledby="recruitment-intern-title" initial={reduceHeadlineMotion ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: false, amount: 0.2 }}
              variants={showcaseCard('right', 0.12)}>
              <motion.img className="recruitment__path-photo" variants={showcasePhoto} src={asset('career-roles/internship-card-new.webp')} alt="Intern working on a Brutti workshop project" loading="lazy" decoding="async" />
              <div className="recruitment__intern-copy">
                <motion.div className="recruitment__path-title-row" variants={showcaseItem}>
                  <span className="recruitment__eyebrow" aria-hidden="true">02</span>
                  <h2 id="recruitment-intern-title">Internship Programme</h2>
                </motion.div>
                <motion.div className="recruitment__path-subtitle" variants={showcaseItem}>Learn by doing. <em>Grow through experience.</em></motion.div>
                <motion.p variants={showcaseItem}>Put your learning into practice through real projects, workshop operations and cross-team collaboration, depending on project availability.</motion.p>
                <motion.a className="recruitment__button recruitment__button--cream" variants={showcaseButton} href={applyHref + '%20-%20Internship'}>Apply for internship <ArrowUpRight size={16} aria-hidden="true" /></motion.a>
              </div>
            </motion.section>
          </div>
        </section>

        <section id="openings" className="recruitment__section" aria-labelledby="recruitment-roles-title">
          <header className="recruitment__heading">
            <div><span className="recruitment__eyebrow">03 / Career opportunities</span><h2 id="recruitment-roles-title">Find your place <em>at Brutti.</em></h2></div>
            <p>Role availability may change. Contact HR for current openings and details.</p>
          </header>
          <div className="recruitment__roles">
            {['Artisan', 'Machinist', 'Operator', 'Internship Programme'].map(title => {
              const role = roles.find(item => item.title === title)
              const photos = { Artisan: 'artisan-work.webp', Machinist: 'machinist-work.webp', Operator: 'operator-work.webp', 'Internship Programme': 'internship-work.webp' }
              const Icon = role.icon
              return (
                <article className="recruitment__role" key={title}>
                  <img src={asset('career-roles/' + photos[title])} alt="" loading="lazy" decoding="async" />
                  <div className="recruitment__role-copy">
                    <span className="recruitment__role-tag"><Icon size={13} aria-hidden="true" />{role.tag}</span>
                    <h3>{title}</h3><p>{role.description}</p>
                    <a href={applyHref + '%20-%20' + encodeURIComponent(title)}>Apply / enquire <ArrowUpRight size={15} aria-hidden="true" /></a>
                  </div>
                </article>
              )
            })}
          </div>
          <div className="recruitment__general">
            <span className="recruitment__icon"><BriefcaseBusiness size={21} aria-hidden="true" /></span>
            <div><h3>Don't see your role?</h3><p>Send a general application for future opportunities.</p></div>
            <a className="recruitment__button" href={applyHref + '%20-%20General%20Application'}>General application <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
        </section>

        <section className="recruitment__section recruitment__steps-section" aria-labelledby="recruitment-steps-title">
          <header className="recruitment__heading">
            <div><span className="recruitment__eyebrow">04 / How to apply</span><h2 id="recruitment-steps-title">Ready to <em>get started?</em></h2></div>
          </header>
          <ol className="recruitment__steps">
            <li><span>01</span><h3>Prepare your CV</h3><p>Include your experience, skills and portfolio if relevant.</p></li>
            <li><span>02</span><h3>Choose your role</h3><p>Mention the position you are interested in and email HR.</p></li>
            <li><span>03</span><h3>Application review</h3><p>Our team will review your profile and contact you if there is a suitable match.</p></li>
          </ol>
        </section>

        <section id="apply" className="recruitment__apply">
          <div><span className="recruitment__eyebrow">Let's work together</span><h2>Tell us what <em>you can bring.</em></h2><p>Send your CV, portfolio or a short introduction to our HR team.</p></div>
          <a className="recruitment__button recruitment__button--cream" href={applyHref}><Mail size={18} aria-hidden="true" /> hr@brutti.my <ArrowUpRight size={16} aria-hidden="true" /></a>
        </section>
      </div>

      <footer className="career-page__footer">
        <div className="career-page__footer-brand">
          <button onClick={backHome} aria-label="Back to Brutti™ Sdn Bhd home">
            <img
              className="career-page__footer-logo brutti-logo-img"
              src={asset('logo-brutti-white.png')}
              alt="Brutti™ Sdn Bhd"
              loading="lazy"
              decoding="async"
            />
          </button>
          <p>Furniture with a second life. · Crafted in Sabah.</p>
        </div>
        <div className="career-page__footer-meta">
          <span>© {new Date().getFullYear()} Brutti™ Sdn Bhd.</span>
          <button className="career-page__footer-home" onClick={backHome}>
            Back to home <span aria-hidden="true">↑</span>
          </button>
        </div>
      </footer>
    </main>
  )
}
