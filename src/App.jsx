import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowUpRight, ChevronDown, MapPin, Menu, Phone, X } from 'lucide-react'
import Counter from './components/Counter.jsx'
import Reveal from './components/Reveal.jsx'
import CareerTeaser from './components/CareerTeaser.jsx'
import './contact-map.css'

const asset = (file) => `${import.meta.env.BASE_URL}assets/${file}`

function getLandingSection(id) {
  if (id === 'catalogue') {
    return document.getElementById('catalogue-coming-soon') || document.getElementById('catalogue')
  }

  return document.getElementById(id)
}

function scrollToId(id) {
  const section = getLandingSection(id)
  if (!section) return false

  section.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return true
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [valuesOpen, setValuesOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '16%'])
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.08])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.35])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const trackedIds = ['home', 'about', 'our-journey', 'catalogue', 'impact-report', 'career', 'contact']
    let frame = null

    const updateActiveSection = () => {
      frame = null
      const marker = Math.min(window.innerHeight * 0.38, 320)
      let current = 'home'
      let closestTop = -Infinity

      trackedIds.forEach((id) => {
        const section = getLandingSection(id)
        if (!section || section.getClientRects().length === 0) return
        const rect = section.getBoundingClientRect()
        if (rect.top <= marker && rect.top >= closestTop) {
          closestTop = rect.top
          current = id
        }
      })

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) {
        current = 'contact'
      }

      setActiveSection((previous) => (previous === current ? previous : current))
    }

    const requestUpdate = () => {
      if (frame !== null) return
      frame = window.requestAnimationFrame(updateActiveSection)
    }

    requestUpdate()
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate)

    const observer = new MutationObserver(requestUpdate)
    observer.observe(document.body, { childList: true, subtree: true })

    return () => {
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
      observer.disconnect()
      if (frame !== null) window.cancelAnimationFrame(frame)
    }
  }, [])

  const navItems = [
    { id: 'home', label: 'home', href: '/' },
    { id: 'about', label: 'about', href: '/about/' },
    { id: 'our-journey', label: 'our journey', href: '/journey/' },
    { id: 'catalogue', label: 'catalogue', href: '/catalogue/' },
    { id: 'impact-report', label: 'impact report', href: '/impact/' },
    { id: 'career', label: 'career', href: '/career/' },
    { id: 'contact', label: 'contact', href: '/contact/' },
  ]

  const openNavItem = (event, item) => {
    event.preventDefault()
    setActiveSection(item.id)

    if (scrollToId(item.id)) return

    window.requestAnimationFrame(() => {
      if (scrollToId(item.id)) return
      window.location.href = item.href
    })
  }

  return (
    <main>
      <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
        <button className="brand" onClick={() => scrollToId('home')} aria-label="Brutti™ Sdn Bhd home">
          <img
            className="brutti-logo-img"
            src={asset('logo-brutti-white.png')}
            alt="Brutti™ Sdn Bhd"
            decoding="async"
            style={{ width: 92, height: 'auto', display: 'block', borderRadius: 4 }}
          />
        </button>

        <nav className="nav__links" aria-label="Primary navigation">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={activeSection === item.id ? 'is-current' : undefined}
              aria-current={activeSection === item.id ? (item.id === 'home' ? 'page' : 'location') : undefined}
              onClick={(event) => openNavItem(event, item)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <button className="nav__menu" onClick={() => setMenuOpen(true)} aria-label="Open menu">
          <Menu size={22} />
        </button>
      </header>

      {menuOpen && (
        <motion.div
          className="mobile-menu"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <button className="mobile-menu__close" onClick={() => setMenuOpen(false)}><X /></button>
          {navItems.map((item, index) => {
            const isCurrent = activeSection === item.id
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(event) => { openNavItem(event, item); setMenuOpen(false) }}
                className={`mobile-menu__link ${isCurrent ? 'is-current' : ''}`}
                aria-current={isCurrent ? 'page' : undefined}
              >
                <span>0{index + 1}</span>{item.label}
              </a>
            )
          })}
        </motion.div>
      )}

      <section id="home" className="hero" ref={heroRef}>
        <div className="hero__image-wrap">
          <motion.img
            style={{ y: heroY, scale: heroScale, opacity: heroOpacity }}
            src={import.meta.env.PROD ? asset('brutti-hero-1280.webp') : asset('brutti team.webp')}
            srcSet={import.meta.env.PROD ? [768, 1280, 1920].map(width => asset('brutti-hero-' + width + '.webp') + ' ' + width + 'w').join(', ') : undefined}
            sizes="100vw"
            alt="Brutti™ Sdn Bhd team"
            className="hero__image"
            loading="eager"
            decoding="async"
            fetchPriority="high"
          />
          <div className="hero__shade" />
        </div>

        <div className="hero__content page-shell">
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05, duration: 0.4 }}
            className="eyebrow eyebrow--light"
          >
            Upcycled furniture · Sabah
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            Brutti<sup style={{ fontSize: '0.28em', lineHeight: 0, verticalAlign: 'super', marginLeft: '0.12em' }}>™</sup><br />Sdn Bhd
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.4 }}
            className="hero__intro"
          >
            We rescue pallet wood and turn it into functional, beautiful pieces. Built in Sabah and made to live longer.
          </motion.p>
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.16, duration: 0.35 }}
            className="hero__explore"
            onClick={() => scrollToId('impact')}
          >
            Explore our story <ArrowDown size={18} />
          </motion.button>
        </div>
      </section>

      <section id="impact" className="impact section-pad">
        <div className="page-shell impact__grid">
          <Reveal>
            <p className="eyebrow">Our impact</p>
            <h2>Waste becomes<br /><em>worth.</em></h2>
          </Reveal>
          <Reveal delay={0.15} className="impact__copy">
            <p>
              By upcycling pallet wood, Brutti™ Sdn Bhd creates useful furniture while extending the life of materials that might otherwise go to waste.
            </p>
          </Reveal>
        </div>

        <div className="page-shell impact__numbers">
          <Reveal className="impact-stat">
            <strong><Counter end={57} /></strong>
            <span>Tonnes of pallet wood</span>
            <b>RESCUED</b>
          </Reveal>
          <div className="impact__line" />
          <Reveal delay={0.1} className="impact-stat">
            <strong><Counter end={600} /></strong>
            <span>Trees being</span>
            <b>SAVED</b>
          </Reveal>
        </div>
      </section>

      <section id="about" className="vision-mission section-pad">
        <div className="page-shell vm-shell">
          <Reveal className="vm-intro">
            <p className="eyebrow">About Brutti</p>
            <h2>Karya <em>anak bangsa.</em></h2>
            <p className="vm-lead">
              Karya anak bangsa.
            </p>
          </Reveal>

          <div className="vm-pillars">
            <Reveal className="vm-card vm-card--vision">
              <span className="vm-card__index">01</span>
              <p className="vm-card__label">Visi</p>
              <h3>Angkat Reka Bangsa,<br />Tawan Dunia.</h3>
            </Reveal>

            <Reveal delay={0.1} className="vm-card vm-card--mission">
              <span className="vm-card__index">02</span>
              <p className="vm-card__label">Misi</p>
              <h3>Cipta yang cantik,<br />Buat yang berguna,<br />Bawa nama Malaysia.</h3>
            </Reveal>
          </div>

          <Reveal className="vm-values" delay={0.08}>
            <div className="vm-values__head" data-expanded={valuesOpen}>
              <div>
                <span>03</span>
                <p>Nilai</p>
              </div>
              <h3>Prinsip yang kami bawa dalam setiap karya.</h3>
              <button
                type="button"
                className="vm-values__toggle"
                aria-expanded={valuesOpen}
                aria-controls="brutti-values-panel"
                aria-label={valuesOpen ? 'Tutup nilai Brutti' : 'Buka nilai Brutti'}
                onClick={() => setValuesOpen(open => !open)}
              >
                <ChevronDown size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="vm-values__grid" id="brutti-values-panel" data-expanded={valuesOpen}>
              <article className="vm-value">
                <span>01</span>
                <h4>Reka dengan Jiwa Raga</h4>
                <p>Setiap ciptaan lahir dari hati yang berapi dan tangan yang tidak kenal penat.</p>
              </article>
              <article className="vm-value">
                <span>02</span>
                <h4>Bangga dengan Asal Usul</h4>
                <p>Kami bawa identiti Sabah dan Malaysia dalam setiap inci rekaan. Asal usul adalah kekuatan.</p>
              </article>
              <article className="vm-value">
                <span>03</span>
                <h4>Jiwa Belajar, Jiwa Merdeka</h4>
                <p>Kami terus mencari, mencuba, dan berkembang. Bebas untuk jadi lebih baik, setiap hari.</p>
              </article>
              <article className="vm-value">
                <span>04</span>
                <h4>Buat untuk Dunia</h4>
                <p>Kualiti global, rasa tempatan. Apa yang lahir di sini, layak dikagumi di mana-mana.</p>
              </article>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="our-journey" className="story section-pad">
        <div className="page-shell story__grid">
          <div className="story__visual">
            <motion.div
              className="story__photo-wrap"
              initial={{ clipPath: 'inset(100% 0 0 0)' }}
              whileInView={{ clipPath: 'inset(0% 0 0 0)' }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <img
                src={asset('founders.jpg')}
                alt="Brutti™ Sdn Bhd founder and co-founder"
                loading="lazy"
                decoding="async"
                fetchPriority="low"
              />
            </motion.div>
            <span className="story__vertical">OUR STORY</span>
          </div>

          <div className="story__content">
            <Reveal>
              <p className="eyebrow eyebrow--light">From a backyard idea</p>
              <h2>Built through<br /><em>resilience.</em></h2>
            </Reveal>
            <Reveal delay={0.08}>
              <p>
                Lukman and Faznur were already living their DIY dreams when the 2020 pandemic disrupted businesses and livelihoods.
              </p>
            </Reveal>
            <Reveal delay={0.14}>
              <p>
                Instead of stopping, they combined woodworking and metalworking skills to create a new revenue path for their crew, turning a hobby into a growing furniture business.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <blockquote>
                “The first piece was a humble bedside table, crafted in the backyard. It was a gift that became the beginning of something bigger.”
              </blockquote>
            </Reveal>
            <Reveal delay={0.26}>
              <button
                className="story__journey-button"
                onClick={() => {
                  window.location.href = '/journey/'
                }}
              >
                Explore our journey <ArrowUpRight size={17} />
              </button>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="catalogue" className="catalogue catalogue--anchor-only" aria-hidden="true" />

      <CareerTeaser />

      <section id="contact" className="contact section-pad">
        <div className="page-shell contact__head">
          <Reveal>
            <p className="eyebrow eyebrow--light">Come visit us</p>
            <h2>Let’s make something<br /><em>worth keeping.</em></h2>
          </Reveal>
          <Reveal delay={0.12}>
            <a className="contact__phone" href="tel:+601136043432"><Phone size={19} /> +60 11-3604 3432</a>
          </Reveal>
        </div>

        <div className="page-shell contact__grid">
          <Reveal className="location-card">
            <div className="location-card__content">
              <span>01 · Workshop</span>
              <h3>Brutti™ Sdn Bhd</h3>
              <p>Kilang 5,<br />Taman Industri Perabot<br />Kota Kinabalu Industrial Park (KKIP),<br />88450 Kota Kinabalu, Sabah.</p>
            </div>
            <div className="location-card__map">
              <iframe
                title="Map location of Brutti™ Sdn Bhd workshop"
                src="https://www.google.com/maps?q=Brutti%E2%84%A2+(Benua+Brutti+Sdn+Bhd)+Kilang+5+Taman+Industri+Perabot+KKIP+Kota+Kinabalu+Sabah&z=16&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a
                className="location-card__map-link"
                href="https://www.google.com/maps/dir/?api=1&destination=Brutti%E2%84%A2%20(Benua%20Brutti%20Sdn%20Bhd)%2C%20Kilang%205%2C%20Taman%20Industri%20Perabot%2C%20KKIP%2C%2088450%20Kota%20Kinabalu%2C%20Sabah"
                target="_blank"
                rel="noreferrer"
              >
                Get directions <ArrowUpRight size={14} />
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="location-card">
            <div className="location-card__content">
              <span>02 · Shared showroom</span>
              <h3>The Art Attic</h3>
              <p>7, Lorong Dewan,<br />Pusat Bandar Kota Kinabalu,<br />88000 Kota Kinabalu, Sabah.</p>
            </div>
            <div className="location-card__map">
              <iframe
                title="Map location of The Art Attic showroom"
                src="https://www.google.com/maps?q=The+Art+Attic+7+Lorong+Dewan+Kota+Kinabalu+Sabah&z=16&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a
                className="location-card__map-link"
                href="https://www.google.com/maps/dir/?api=1&destination=The+Art+Attic%2C%207%20Lorong%20Dewan%2C%20Pusat%20Bandar%20Kota%20Kinabalu%2C%2088000%20Kota%20Kinabalu%2C%20Sabah"
                target="_blank"
                rel="noreferrer"
              >
                Get directions <ArrowUpRight size={14} />
              </a>
            </div>
          </Reveal>
        </div>

        <div className="page-shell showroom">
          <motion.img
            src={asset('showroom-web.jpg')}
            alt="Brutti™ Sdn Bhd shared showroom"
            loading="lazy"
            decoding="async"
            fetchPriority="low"
            initial={{ scale: 1.07, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 1.1 }}
          />
          <div className="showroom__label"><MapPin size={18} /> OUR SHARED SHOWROOM</div>
        </div>
      </section>

      <footer className="footer">
        <div className="page-shell footer__grid">
          <div className="footer__brand">
            <img
              className="brutti-logo-img"
              src={asset('logo-brutti-white.png')}
              alt="Brutti™ Sdn Bhd"
              loading="lazy"
              decoding="async"
              style={{ width: 110, height: 'auto', marginBottom: 12, borderRadius: 4 }}
            />
            <p>Furniture with a second life.</p>
          </div>

          <div className="footer__connect">
            <div className="footer__connect-head">
              <span className="footer__connect-label">Get in touch</span>
              <p>For enquiries, collaborations and careers.</p>
            </div>

            <div className="footer__email-list">
              <a
                className="footer__email-link"
                href="https://mail.google.com/mail/?view=cm&fs=1&to=hi@brutti.my"
                target="_blank"
                rel="noreferrer"
                aria-label="Compose an email to Brutti™ Sdn Bhd in Gmail"
              >
                <span className="footer__email-icon" aria-hidden="true">
                  <img src={asset('gmail.png')} alt="" loading="lazy" decoding="async" />
                </span>
                <span className="footer__email-copy">
                  <small>General enquiries</small>
                  <strong>hi@brutti.my</strong>
                </span>
                <span className="footer__email-open" aria-hidden="true"><ArrowUpRight size={14} /></span>
              </a>

              <a
                className="footer__email-link"
                href="https://mail.google.com/mail/?view=cm&fs=1&to=hr@brutti.my"
                target="_blank"
                rel="noreferrer"
                aria-label="Compose an email to Brutti™ Sdn Bhd HR in Gmail"
              >
                <span className="footer__email-icon" aria-hidden="true">
                  <img src={asset('gmail.png')} alt="" loading="lazy" decoding="async" />
                </span>
                <span className="footer__email-copy">
                  <small>Careers & HR</small>
                  <strong>hr@brutti.my</strong>
                </span>
                <span className="footer__email-open" aria-hidden="true"><ArrowUpRight size={14} /></span>
              </a>
            </div>

            <div className="footer__connect-bottom">
              <div className="footer__social" aria-label="Brutti™ Sdn Bhd social media">
                <span className="footer__social-label">Follow Brutti</span>
                <div className="footer__social-links">
                  <a data-logo-applied="true" href="https://www.tiktok.com/@brutti.my?_r=1&_t=ZS-99FmWlcm2fQ" target="_blank" rel="noreferrer" aria-label="Brutti™ Sdn Bhd on TikTok" title="TikTok">
                    <img className="footer__social-logo" src={asset('tiktok.jpg')} alt="TikTok logo" loading="lazy" decoding="async" />
                  </a>
                  <a data-logo-applied="true" href="https://www.instagram.com/brutti.my?igsi=ZnU3dHVqOXRnZTJk" target="_blank" rel="noreferrer" aria-label="Brutti™ Sdn Bhd on Instagram" title="Instagram">
                    <img className="footer__social-logo" src={asset('ig.jpg')} alt="Instagram logo" loading="lazy" decoding="async" />
                  </a>
                  <a data-logo-applied="true" href="https://www.facebook.com/share/1EfVN5HMJm/?mibextid=wwXIfr" target="_blank" rel="noreferrer" aria-label="Brutti™ Sdn Bhd on Facebook" title="Facebook">
                    <img className="footer__social-logo" src={asset('fb.png')} alt="Facebook logo" loading="lazy" decoding="async" />
                  </a>
                  <a data-logo-applied="true" href="https://www.threads.com/@brutti.my?igshid=NTc4MTIwNjQ2YQ==" target="_blank" rel="noreferrer" aria-label="Brutti™ Sdn Bhd on Threads" title="Threads">
                    <img className="footer__social-logo" src={asset('threads.png')} alt="Threads logo" loading="lazy" decoding="async" />
                  </a>
                </div>
              </div>

              <button className="footer__backtop" onClick={() => scrollToId('home')}>
                Back to top <span>↑</span>
              </button>
            </div>
          </div>
        </div>
        <div className="page-shell footer__bottom">© {new Date().getFullYear()} Brutti™ Sdn Bhd. Crafted in Sabah.</div>
      </footer>
    </main>
  )
}

export default App