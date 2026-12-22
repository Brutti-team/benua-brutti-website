import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, ChevronDown, MapPin, Menu, X } from 'lucide-react'
import Counter from './components/Counter.jsx'
import Reveal from './components/Reveal.jsx'
import CatalogueComingSoon from './components/CatalogueComingSoon.jsx'
import Collaborators from './components/Collaborators.jsx'
import WhatWeBuild from './components/WhatWeBuild.jsx'
import { scrollToSection } from './section-scroll.js'
import './contact-map.css'

const asset = (file) => `${import.meta.env.BASE_URL}assets/${file}`

const whatsappUrl = 'https://wa.me/601136043432?text=' +
  encodeURIComponent('Hi! I’m interested in your products and would like to know more.')

function getLandingSection(id) {
  if (id === 'catalogue') {
    return document.getElementById('catalogue-coming-soon') || document.getElementById('catalogue')
  }

  return document.getElementById(id)
}

const navItems = [
  { id: 'home', label: 'home', href: '/' },
  { id: 'about', label: 'about', href: '/about/' },
  { id: 'our-journey', label: 'our journey', href: '/journey/' },
  { id: 'catalogue', label: 'catalogue', href: '/catalogue/' },
  { id: 'impact-report', label: 'impact report', href: '/impact/' },
  { id: 'career', label: 'career', href: '/career/' },
  { id: 'contact', label: 'contact', href: '/contact/' },
]

function Navigation({ navigate, section = 'home' }) {
  const reduceMotion = useReducedMotion()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState(section)

  useEffect(() => {
    const sections = navItems.map(({ id }) => ({ id, element: getLandingSection(id) }))
    const standalone = section !== 'home' ? document.querySelector('main.standalone-section') : null
    const navbar = standalone?.querySelector(':scope > .nav')
    let positions = []
    let marker = 0
    let bottom = 0
    let frame = 0
    let scrollFrame = 0
    let lastScrolled = false
    let lastSection = section
    setActiveSection(section)
    let navigating = false
    let cancelScroll

    // Scroll events only compare numbers. Opening the values panel, loading
    // a product or rotating the phone invalidates the cached layout.
    const update = () => {
      const y = window.scrollY
      const nextScrolled = y > 20
      if (nextScrolled !== lastScrolled) {
        lastScrolled = nextScrolled
        setScrolled(nextScrolled)
      }
      if (navigating || section !== 'home') return
      let current = 'home'
      for (const { id, top } of positions) {
        if (top <= y + marker) current = id
      }
      const nextSection = y >= bottom ? 'contact' : current
      if (nextSection !== lastSection) {
        lastSection = nextSection
        setActiveSection(nextSection)
      }
    }

    navigate.current = (id) => {
      const section = getLandingSection(id)
      if (!section) return false
      cancelScroll?.()
      navigating = true
      lastSection = id === 'impact' ? 'home' : id
      setActiveSection(lastSection)
      cancelScroll = scrollToSection(section, () => {
        navigating = false
        update()
      })
      return true
    }

    const requestUpdate = () => {
      if (!scrollFrame) scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0
        update()
      })
    }

    const measure = () => {
      frame = 0
      if (navbar) {
        const height = Math.ceil(navbar.getBoundingClientRect().height) + 'px'
        if (standalone.style.getPropertyValue('--standalone-nav-height') !== height) standalone.style.setProperty('--standalone-nav-height', height)
      }
      const y = window.scrollY
      marker = Math.max(150, Math.min(window.innerHeight * 0.38, 320))
      bottom = document.documentElement.scrollHeight - window.innerHeight - 8
      positions = sections
        .filter(({ element }) => element?.getClientRects().length)
        .map(({ id, element }) => ({ id, top: element.getBoundingClientRect().top + y }))
        .sort((a, b) => a.top - b.top)
      update()
    }

    const requestMeasure = () => {
      if (!frame) frame = window.requestAnimationFrame(measure)
    }
    const observer = new ResizeObserver(requestMeasure)
    document.querySelectorAll('main > *, #catalogue-coming-soon > section').forEach(element => observer.observe(element))
    requestMeasure()
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestMeasure)

    return () => {
      navigate.current = null
      cancelScroll?.()
      observer.disconnect()
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestMeasure)
      window.cancelAnimationFrame(frame)
      window.cancelAnimationFrame(scrollFrame)
    }
  }, [navigate, section])

  const openNavItem = (event, item) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (navigate.current?.(item.id)) event.preventDefault()
  }

  return (
    <>
      <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
        <button className="brand" onClick={() => { if (!navigate.current?.('home')) window.location.href = '/' }} aria-label="Brutti™ Sdn Bhd home">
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
              aria-current={activeSection === item.id ? (section !== 'home' || item.id === 'home' ? 'page' : 'location') : undefined}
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
          initial={reduceMotion ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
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
    </>
  )
}

function App({ section = 'home' }) {
  const isHome = section === 'home'
  const navigate = useRef(null)
  const [valuesOpen, setValuesOpen] = useState(false)

  useEffect(() => {
    // Pause decorative loops off screen without affecting entry animations.
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        target.classList.toggle('is-offscreen', !isIntersecting)
      }
    }, { rootMargin: '100px 0px' })
    document.querySelectorAll('.hero, .impact, .catalogue-coming').forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [section])

  return (
    <main className={isHome ? undefined : 'standalone-section'}>
      <Navigation navigate={navigate} section={section} />
      {isHome && <>
      <section id="home" className="hero">
        <div className="hero__image-wrap">
          <img
            sizes="100vw"
            srcSet={import.meta.env.PROD ? [480, 640, 768, 1024, 1280, 1536, 1920].map(width => asset('brutti-hero-' + width + '.webp') + ' ' + width + 'w').join(', ') : undefined}
            src={import.meta.env.PROD ? asset('brutti-hero-1280.webp') : asset('brutti team.webp')}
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
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05, duration: 0.4 }}
            className="eyebrow eyebrow--light"
          >
            Upcycled furniture · Sabah
          </motion.p>
          <motion.h1
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            Brutti<sup style={{ fontSize: '0.28em', lineHeight: 0, verticalAlign: 'super', marginLeft: '0.12em' }}>™</sup><br />Sdn Bhd
          </motion.h1>
          <motion.p
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.4 }}
            className="hero__intro"
          >
            We rescue pallet wood and turn it into functional, beautiful pieces. Built in Sabah and made to live longer.
          </motion.p>
          <motion.button
            initial={false}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.16, duration: 0.35 }}
            className="hero__explore"
            onClick={() => navigate.current?.('impact')}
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
            <img
              className="impact-stat__visual impact-stat__visual--pallet"
              src={asset('pallet.webp')}
              alt=""
              aria-hidden="true"
              loading="eager"
              decoding="async"
              fetchPriority="low"
            />
            <strong><Counter end={57} /></strong>
            <span>Tonnes of pallet wood</span>
            <b>RESCUED</b>
          </Reveal>
          <div className="impact__line" />
          <Reveal delay={0.1} className="impact-stat">
            <img
              className="impact-stat__visual impact-stat__visual--tree"
              src={asset('tree.webp')}
              alt=""
              aria-hidden="true"
              loading="eager"
              decoding="async"
              fetchPriority="low"
            />
            <strong><Counter end={600} /></strong>
            <span>Trees being</span>
            <b>SAVED</b>
          </Reveal>
        </div>
      </section>

      </>}

      {(isHome || section === 'what-we-build') && <div id="what-we-build">
        <WhatWeBuild />
      </div>}

      {(isHome || section === 'about') && <section id="about" className="vision-mission section-pad">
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
      </section>}

      {isHome && <section id="our-journey" className="story section-pad">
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
                loading="eager"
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
      </section>}

      {(isHome || section === 'catalogue') && <>
      <section id="catalogue" className="catalogue catalogue--anchor-only" aria-hidden="true" />

      <div id="catalogue-coming-soon">
        <CatalogueComingSoon includeTeasers={isHome} />
      </div>

      </>}

      {isHome && <div id="strategic-collaborators">
        <Collaborators />
      </div>}

      {(isHome || section === 'contact') && <section id="contact" className="contact section-pad">
        <div className="page-shell contact__head">
          <Reveal>
            <p className="eyebrow eyebrow--light">Come visit us</p>
            <h2>Let’s make something<br /><em>worth keeping.</em></h2>
          </Reveal>
          <Reveal delay={0.12}>
            <a className="contact__phone" href={whatsappUrl} target="_blank" rel="noreferrer"
              aria-label="Chat with Brutti™ Sdn Bhd on WhatsApp" title="Chat on WhatsApp">
              <svg aria-hidden="true" viewBox="0 0 32 32" width="19" height="19" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fill="currentColor" fillRule="evenodd" d="M16 3.2c-7.06 0-12.8 5.58-12.8 12.45 0 2.19.59 4.33 1.71 6.2L3.2 28.8l7.16-1.82A13.1 13.1 0 0 0 16 28.1c7.06 0 12.8-5.58 12.8-12.45S23.06 3.2 16 3.2Zm0 22.8c-1.9 0-3.76-.5-5.37-1.45l-.39-.23-4.25 1.08 1.13-4.04-.26-.4a10.14 10.14 0 0 1-1.56-5.31C5.3 9.94 10.1 5.3 16 5.3s10.7 4.64 10.7 10.35S21.9 26 16 26Zm5.87-7.72c-.32-.16-1.9-.91-2.2-1.01-.29-.1-.5-.16-.71.16-.21.31-.82 1.01-1 1.22-.18.21-.37.24-.69.08-.32-.16-1.35-.48-2.57-1.54-.95-.82-1.59-1.84-1.78-2.15-.18-.31-.02-.48.14-.63.14-.14.32-.36.48-.54.16-.18.21-.31.32-.52.11-.21.05-.39-.03-.55-.08-.16-.71-1.67-.98-2.29-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.55.08-.84.39-.29.31-1.11 1.06-1.11 2.58s1.14 2.99 1.3 3.2c.16.21 2.24 3.33 5.43 4.67.76.32 1.35.51 1.81.65.76.23 1.45.2 2 .12.61-.09 1.9-.75 2.17-1.48.27-.73.27-1.35.19-1.48-.08-.13-.29-.21-.61-.37Z" clipRule="evenodd"/>
              </svg>
              <span>+60 11-3604 3432</span>
            </a>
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
            loading="eager"
            decoding="async"
            fetchPriority="low"
            initial={{ scale: 1.07, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 1.1 }}
          />
          <div className="showroom__label"><MapPin size={18} /> OUR SHARED SHOWROOM</div>
        </div>
      </section>}

      <footer className="footer">
        <div className="page-shell footer__grid">
          <div className="footer__brand">
            <img
              className="brutti-logo-img"
              src={asset('logo-brutti-white.png')}
              alt="Brutti™ Sdn Bhd"
              loading="eager" fetchPriority="low"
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
                  <img src={asset('gmail.png')} alt="" loading="eager" fetchPriority="low" decoding="async" />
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
                  <img src={asset('gmail.png')} alt="" loading="eager" fetchPriority="low" decoding="async" />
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
                    <img className="footer__social-logo" src={asset('tiktok.jpg')} alt="TikTok logo" loading="eager" fetchPriority="low" decoding="async" />
                  </a>
                  <a data-logo-applied="true" href="https://www.instagram.com/brutti.my?igsi=ZnU3dHVqOXRnZTJk" target="_blank" rel="noreferrer" aria-label="Brutti™ Sdn Bhd on Instagram" title="Instagram">
                    <img className="footer__social-logo" src={asset('ig.jpg')} alt="Instagram logo" loading="eager" fetchPriority="low" decoding="async" />
                  </a>
                  <a data-logo-applied="true" href="https://www.facebook.com/share/1EfVN5HMJm/?mibextid=wwXIfr" target="_blank" rel="noreferrer" aria-label="Brutti™ Sdn Bhd on Facebook" title="Facebook">
                    <img className="footer__social-logo" src={asset('fb.png')} alt="Facebook logo" loading="eager" fetchPriority="low" decoding="async" />
                  </a>
                  <a data-logo-applied="true" href="https://www.threads.com/@brutti.my?igshid=NTc4MTIwNjQ2YQ==" target="_blank" rel="noreferrer" aria-label="Brutti™ Sdn Bhd on Threads" title="Threads">
                    <img className="footer__social-logo" src={asset('threads.png')} alt="Threads logo" loading="eager" fetchPriority="low" decoding="async" />
                  </a>
                  <a className="footer__social-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer"
                    aria-label="Brutti™ Sdn Bhd on WhatsApp" title="WhatsApp" />
                </div>
              </div>

              <div className="footer__utility">
                <a className="footer__faq" href="/faq/">FAQ</a>
                <button type="button" className="footer__backtop" onClick={() => {
                  if (!navigate.current?.('home')) window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
                }}>
                  Back to top <span aria-hidden="true">↑</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="page-shell footer__bottom">© {new Date().getFullYear()} Brutti™ Sdn Bhd. Crafted in Sabah.</div>
      </footer>
    </main>
  )
}

export default App
