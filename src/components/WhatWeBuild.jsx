import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { ArrowUpRight, ChevronLeft, ChevronRight, Maximize2, Pause, Play, X } from 'lucide-react'
import '../selesaai-viewer-fix.css'

const asset = (file) => `${import.meta.env.BASE_URL}assets/${file}`
const ease = [0.22, 1, 0.36, 1]

const physicalWorks = [
  { title: 'Bed & Bunkbed', image: asset('what-we-build/bed & bunkbed.webp'), tag: 'Furniture' },
  { title: 'Built-in Cabinet', image: asset('what-we-build/built in cabinet.webp'), tag: 'Furniture' },
  { title: 'Camper Builds', image: asset('what-we-build/our camper.webp'), tag: 'Custom Build' },
  { title: 'Kiosk', image: asset('what-we-build/kiosk.webp'), tag: 'Commercial' },
  { title: 'Mementos', image: asset('what-we-build/memento.webp'), tag: 'Custom Pieces' },
  { title: 'Racks & Shelves', image: asset('what-we-build/racks & shelves.webp'), tag: 'Furniture' },
  { title: 'Signages', image: asset('what-we-build/Signages.webp'), tag: 'Brand Display' },
  { title: 'Tables & Counters', image: asset('what-we-build/table & counters.webp'), tag: 'Furniture' },
  { title: 'Other Custom Builds', image: asset('what-we-build/others.webp'), tag: 'Custom Work' },
  { title: 'Designs', image: asset('what-we-build/Designs.webp'), tag: 'Creative Work' },
  { title: 'Builders & Partner Event', image: asset('what-we-build/builders & partner event.webp'), tag: 'Events' },
]

const workThumbnail = (image, width) =>
  image.replace('/what-we-build/', '/what-we-build/thumbs/').replace(/\.webp$/i, '-' + width + '.webp')

const selesaSlides = [
  { image: asset('selesaai home page.jpg'), alt: 'SelesaAI homepage' },
  { image: asset('selesaai 2.jpg'), alt: 'SelesaAI product screen 2' },
  { image: asset('selesaai 3.jpg'), alt: 'SelesaAI product screen 3' },
]

function BuildCard({ className = '', children, delay = 0 }) {
  return (
    <motion.article
      className={`wwb-card ${className}`}
      initial={{ y: 22, scale: 0.992 }}
      whileInView={{ y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.22 }}
      transition={{ duration: 0.7, delay, ease }}
    >
      {children}
    </motion.article>
  )
}

function ServiceCard({ item, index, onOpen, active, loadImages }) {
  return (
    <BuildCard className={`wwb-service-card${active ? " is-active-work" : ""}`} delay={(index % 5) * 0.035}>
      <button
        type="button"
        className="wwb-service-media wwb-service-media--clickable"
        onClick={() => onOpen(index)}
        aria-label={`View ${item.title} image`}
      >
        <img
          sizes="(max-width: 700px) 85vw, (max-width: 1000px) 45vw, 25vw"
          srcSet={!loadImages || import.meta.env.DEV ? undefined : `${workThumbnail(item.image, 480).replace(/ /g, '%20')} 480w, ${workThumbnail(item.image, 800).replace(/ /g, '%20')} 800w`}
          src={loadImages ? (import.meta.env.DEV ? item.image : workThumbnail(item.image, 480)) : undefined}
          width={1414}
          height={2000}
          alt={loadImages ? `Brutti™ Sdn Bhd ${item.title}` : ''}
          loading="lazy"
          decoding="async"
          fetchPriority="auto"
          onError={(event) => {
            const image = event.currentTarget
            if (image.dataset.originalFallback === 'true') return
            image.dataset.originalFallback = 'true'
            image.removeAttribute('srcset')
            image.src = item.image
          }}
        />
        <span className="wwb-service-index">{String(index + 1).padStart(2, '0')}</span>
        <span className="wwb-service-view"><Maximize2 size={14} /> View</span>
      </button>
      <div className="wwb-service-meta">
        <div>
          <small>{item.tag}</small>
          <h3>{item.title}</h3>
        </div>
        <button
          type="button"
          className="wwb-service-arrow"
          onClick={() => onOpen(index)}
          aria-label={`Open ${item.title}`}
        >
          <ArrowUpRight size={15} />
        </button>
      </div>
    </BuildCard>
  )
}

function GalleryLightbox({ index, onClose, onChange }) {
  const item = physicalWorks[index]

  useEffect(() => {
    const neighborIndexes = [
      (index - 1 + physicalWorks.length) % physicalWorks.length,
      index,
      (index + 1) % physicalWorks.length,
    ]

    neighborIndexes.forEach((workIndex) => {
      const image = new Image()
      image.decoding = 'async'
      image.src = physicalWorks[workIndex].image
      image.decode?.().catch(() => {})
    })
  }, [index])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft') onChange((index - 1 + physicalWorks.length) % physicalWorks.length)
      if (event.key === 'ArrowRight') onChange((index + 1) % physicalWorks.length)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [index, onClose, onChange])

  const previous = () => onChange((index - 1 + physicalWorks.length) % physicalWorks.length)
  const next = () => onChange((index + 1) % physicalWorks.length)

  const handleGallerySwipe = (_, info) => {
    const swipe = info.offset.x
    const velocity = info.velocity.x

    if (swipe < -48 || velocity < -480) {
      next()
      return
    }

    if (swipe > 48 || velocity > 480) {
      previous()
    }
  }

  return (
    <motion.div
      className="wwb-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} image viewer`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onMouseDown={onClose}
    >
      <motion.div
        className="wwb-lightbox__panel"
        initial={{ y: 18, scale: 0.985, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 12, scale: 0.99, opacity: 0 }}
        transition={{ duration: 0.34, ease }}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="wwb-lightbox__topbar">
          <div>
            <span>{item.tag}</span>
            <strong>{item.title}</strong>
          </div>
          <div className="wwb-lightbox__count">
            {String(index + 1).padStart(2, '0')} / {String(physicalWorks.length).padStart(2, '0')}
          </div>
          <button type="button" className="wwb-lightbox__close" onClick={onClose} aria-label="Close image viewer">
            <X size={19} />
          </button>
        </div>

        <div className="wwb-lightbox__stage">
          <button type="button" className="wwb-lightbox__nav wwb-lightbox__nav--prev" onClick={previous} aria-label="Previous image">
            <ChevronLeft size={22} />
          </button>

          <AnimatePresence initial={false}>
            <motion.img
              key={item.title}
              src={item.image}
              alt={`Brutti™ Sdn Bhd ${item.title}`}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              draggable={false}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.16}
              dragMomentum={false}
              onDragEnd={handleGallerySwipe}
              style={{
                touchAction: 'pan-y',
                cursor: 'grab',
                userSelect: 'none',
                gridArea: '1 / 1',
                animationDuration: '0.18s',
              }}
              whileTap={{ cursor: 'grabbing' }}
              initial={{ opacity: 0, scale: 0.992 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.996 }}
              transition={{ duration: 0.14, ease }}
            />
          </AnimatePresence>

          <button type="button" className="wwb-lightbox__nav wwb-lightbox__nav--next" onClick={next} aria-label="Next image">
            <ChevronRight size={22} />
          </button>
        </div>

        <div className="wwb-lightbox__footer">
          <span>Swipe or use ← → to browse</span>
          <span>Press Esc to close</span>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function WhatWeBuild() {
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [selesaSlideIndex, setSelesaSlideIndex] = useState(0)
  const [isSelesaPreviewOpen, setIsSelesaPreviewOpen] = useState(false)
  const [isSelesaSliderPaused, setIsSelesaSliderPaused] = useState(false)

  const servicesSliderRef = useRef(null)
  const selesaSliderRef = useRef(null)
  // Preload on the way down, but don't start the entire gallery when
  // navigating straight to About, several rows below it.
  const nearGallery = useInView(servicesSliderRef, { once: true, margin: '260px 0px 850px 0px' })
  const nearSelesa = useInView(selesaSliderRef, { once: true, margin: '850px 0px' })
  const [isSelesaVisible, setIsSelesaVisible] = useState(false)
  const [activeWorkIndex, setActiveWorkIndex] = useState(0)
  const [workAutoplayPaused, setWorkAutoplayPaused] = useState(false)
  const workInteractionUntil = useRef(0)
  const workPointerDown = useRef(false)
  const workLightboxOpen = useRef(false)
  workLightboxOpen.current = lightboxIndex !== null

  const deferWorkAutoplay = () => { workInteractionUntil.current = Date.now() + 5000 }

  const workOffsets = useRef([])
  useEffect(() => {
    const slider = servicesSliderRef.current
    const cards = Array.from(slider.children)
    const measure = () => {
      const origin = cards[0]?.offsetLeft ?? 0
      workOffsets.current = cards.map(card => card.offsetLeft - origin)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(slider)
    cards.forEach(card => observer.observe(card))
    measure()
    return () => observer.disconnect()
  }, [])

  const getNearestWork = (scrollLeft) => {
    const offsets = workOffsets.current
    return offsets.reduce((best, offset, i) =>
      Math.abs(offset - scrollLeft) < Math.abs(offsets[best] - scrollLeft) ? i : best, 0)
  }

  const updateActiveWork = (event) => {
    if (window.matchMedia('(max-width: 700px)').matches) {
      setActiveWorkIndex(getNearestWork(event.currentTarget.scrollLeft))
    }
  }

  const scrollServices = (direction, manual = true) => {
    const slider = servicesSliderRef.current
    if (!slider) return
    const offsets = workOffsets.current
    if (!offsets.length) return
    const index = getNearestWork(slider.scrollLeft)
    if (manual) deferWorkAutoplay()
    const target = (index + direction + offsets.length) % offsets.length
    slider.scrollTo({
      left: offsets[target],
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  useEffect(() => {
    const slider = servicesSliderRef.current
    if (!slider || workAutoplayPaused) return undefined
    const phone = window.matchMedia('(max-width: 700px)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    }, { threshold: 0.25 })
    observer.observe(slider)
    const timer = window.setInterval(() => {
      if (!phone.matches || reducedMotion.matches || !visible || document.hidden ||
          workPointerDown.current || workLightboxOpen.current ||
          Date.now() < workInteractionUntil.current ||
          slider.querySelector(':focus-visible') ||
          slider.parentElement?.querySelector('button:focus-visible')) return
      scrollServices(1, false)
    }, 3500)
    const releasePointer = () => {
      if (workPointerDown.current) {
        workPointerDown.current = false
        deferWorkAutoplay()
      }
    }
    window.addEventListener('pointerup', releasePointer)
    window.addEventListener('pointercancel', releasePointer)
    return () => {
      observer.disconnect()
      window.clearInterval(timer)
      window.removeEventListener('pointerup', releasePointer)
      window.removeEventListener('pointercancel', releasePointer)
      workPointerDown.current = false
    }
  }, [workAutoplayPaused])

  const previousSelesaSlide = () => {
    setSelesaSlideIndex((current) => (current - 1 + selesaSlides.length) % selesaSlides.length)
  }

  const nextSelesaSlide = () => {
    setSelesaSlideIndex((current) => (current + 1) % selesaSlides.length)
  }

  useEffect(() => {
    const slider = selesaSliderRef.current
    if (!slider) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      setIsSelesaVisible(entry.isIntersecting)
    }, { threshold: 0.1 })
    observer.observe(slider)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isSelesaVisible || isSelesaPreviewOpen || isSelesaSliderPaused || selesaSlides.length <= 1) return undefined

    const interval = window.setInterval(() => {
      setSelesaSlideIndex((current) => (current + 1) % selesaSlides.length)
    }, 3800)

    return () => window.clearInterval(interval)
  }, [isSelesaVisible, isSelesaPreviewOpen, isSelesaSliderPaused])

  useEffect(() => {
    if (!isSelesaPreviewOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setIsSelesaPreviewOpen(false)
      if (event.key === 'ArrowLeft') previousSelesaSlide()
      if (event.key === 'ArrowRight') nextSelesaSlide()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isSelesaPreviewOpen])

  return (
    <section className="what-we-build" aria-labelledby="what-we-build-title">
      <div className="page-shell wwb-shell">
        <div className="wwb-heading">
          <div>
            <p className="wwb-eyebrow"><span /> What we build</p>
            <h2 id="what-we-build-title">Built beyond <em>furniture.</em></h2>
          </div>
          <p className="wwb-intro">
            From furniture and signage to commercial builds and digital products, Brutti™ Sdn Bhd turns practical ideas into things people can use.
          </p>
        </div>

        <div className="wwb-section-label">
          <span>01</span>
          <strong>Physical &amp; creative works</strong>
          <i />
        </div>

        <div className="wwb-services-carousel">
          <div
            ref={servicesSliderRef}
            className="wwb-services-grid"
            onScroll={updateActiveWork}
            onPointerDown={() => { workPointerDown.current = true; deferWorkAutoplay() }}
            onPointerUp={() => { workPointerDown.current = false; deferWorkAutoplay() }}
            onPointerCancel={() => { workPointerDown.current = false; deferWorkAutoplay() }}
            onTouchEnd={() => { workPointerDown.current = false; deferWorkAutoplay() }}
          >
            {physicalWorks.map((item, index) => (
              <ServiceCard key={item.title} item={item} index={index} onOpen={setLightboxIndex} active={index === activeWorkIndex} loadImages={nearGallery} />
            ))}
          </div>

          <div className="wwb-services-mobile-footer wwb-editorial-footer" style={{ display: 'none' }}>
            <div className="wwb-editorial-footer__position">
              <div className="wwb-editorial-footer__row">
                <span className="wwb-editorial-footer__count" aria-live="off"><strong>{String(activeWorkIndex + 1).padStart(2, '0')}</strong><span> / {String(physicalWorks.length).padStart(2, '0')}</span></span>
                <span className="wwb-editorial-footer__hint">Swipe to explore</span>
              </div>
              <div className="wwb-editorial-footer__track" role="progressbar" aria-label="Portfolio position" aria-valuemin={1} aria-valuemax={physicalWorks.length} aria-valuenow={activeWorkIndex + 1}>
                <span style={{ width: ((activeWorkIndex + 1) / physicalWorks.length * 100) + '%' }} />
              </div>
            </div>
            <div className="wwb-editorial-footer__controls" role="group" aria-label="Portfolio controls">
              <button type="button" onClick={() => scrollServices(-1)} aria-label="Previous work"><ChevronLeft size={17} aria-hidden="true" /></button>
              <button type="button" onClick={() => scrollServices(1)} aria-label="Next work"><ChevronRight size={17} aria-hidden="true" /></button>
              <button type="button" className="wwb-editorial-footer__playback" onClick={() => { deferWorkAutoplay(); setWorkAutoplayPaused(value => !value) }} aria-label={workAutoplayPaused ? 'Resume automatic slides' : 'Pause automatic slides'}>{workAutoplayPaused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}</button>
            </div>
          </div>
        </div>

        <div className="wwb-section-label wwb-section-label--digital">
          <span>02</span>
          <strong>Digital products</strong>
          <i />
        </div>

        <div className="wwb-digital-grid">
          <BuildCard className="wwb-card--digital wwb-card--selesai wwb-selesa-showcase" delay={0.06}>
            <div className="wwb-selesa-showcase__content">
              <div className="wwb-selesa-showcase__eyebrow">AI home services · Kota Kinabalu</div>
              <img
                className="wwb-selesa-showcase__logo"
                src={asset('logo selesaai.jpg')}
                width={322}
                height={150}
                alt="SelesaAI"
                loading="lazy"
                decoding="async"
              />
              <p className="wwb-selesa-showcase__tagline">Ambil gambar. SelesaAI uruskan.</p>
              <p className="wwb-selesa-showcase__desc">
                AI understands a home issue from a photo, asks follow-up questions, provides a price estimate, then connects the customer with a verified technician.
              </p>

              <div className="wwb-selesa-showcase__features">
                <span>AI triage</span>
                <span>Price estimate</span>
                <span>Verified technicians</span>
              </div>

              <a
                className="wwb-selesa-showcase__cta"
                href="https://selesaai.com"
                target="_blank"
                rel="noreferrer"
              >
                View MVP <ArrowUpRight size={14} />
              </a>
            </div>

            <div className="wwb-selesa-showcase__preview">
              <div
                ref={selesaSliderRef}
                className="wwb-selesa-slider"
                onMouseEnter={() => setIsSelesaSliderPaused(true)}
                onMouseLeave={() => setIsSelesaSliderPaused(false)}
                onFocusCapture={() => setIsSelesaSliderPaused(true)}
                onBlurCapture={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setIsSelesaSliderPaused(false)
                }}
              >
                <div className="wwb-selesa-home-frame">
                  <motion.div
                    className="wwb-selesa-home-frame__image-button"
                    role="button"
                    tabIndex={0}
                    aria-label={`Swipe SelesaAI images or open ${selesaSlides[selesaSlideIndex].alt} full size`}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.2}
                    dragMomentum={false}
                    dragTransition={{ bounceStiffness: 520, bounceDamping: 32 }}
                    onDragStart={() => setIsSelesaSliderPaused(true)}
                    onDragEnd={(_, info) => {
                      const swipe = info.offset.x
                      const velocity = info.velocity.x
                      if (swipe < -42 || velocity < -420) nextSelesaSlide()
                      if (swipe > 42 || velocity > 420) previousSelesaSlide()
                      window.setTimeout(() => setIsSelesaSliderPaused(false), 180)
                    }}
                    onTap={() => setIsSelesaPreviewOpen(true)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setIsSelesaPreviewOpen(true)
                      }
                    }}
                    style={{ touchAction: 'pan-y', cursor: 'grab', userSelect: 'none' }}
                    whileTap={{ cursor: 'grabbing' }}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.img
                        key={selesaSlides[selesaSlideIndex].image}
                        className="wwb-selesa-home-preview"
                        src={nearSelesa ? selesaSlides[selesaSlideIndex].image : undefined}
                        alt={selesaSlides[selesaSlideIndex].alt}
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                        draggable={false}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18, ease }}
                      />
                    </AnimatePresence>
                    <span className="wwb-selesa-home-frame__view"><Maximize2 size={13} /> View</span>
                  </motion.div>
                </div>

                <div className="wwb-selesa-slider__footer">
                  <div className="wwb-selesa-slider__dots" aria-label="SelesaAI image slides">
                    {selesaSlides.map((slide, index) => (
                      <button
                        key={slide.image}
                        type="button"
                        className={index === selesaSlideIndex ? 'is-active' : ''}
                        onClick={() => setSelesaSlideIndex(index)}
                        aria-label={`Show SelesaAI image ${index + 1}`}
                        aria-current={index === selesaSlideIndex ? 'true' : undefined}
                      />
                    ))}
                  </div>
                  <span>Swipe ↔</span>
                  <span>{String(selesaSlideIndex + 1).padStart(2, '0')} / {String(selesaSlides.length).padStart(2, '0')}</span>
                </div>
              </div>
            </div>
          </BuildCard>
        </div>

        <div className="wwb-bottom-note">
          <span>One company, multiple ways of building.</span>
          <p>Physical craft and digital problem-solving, developed from the same practical mindset.</p>
        </div>
      </div>

      <AnimatePresence>
        {lightboxIndex !== null && (
          <GalleryLightbox
            index={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
            onChange={setLightboxIndex}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSelesaPreviewOpen && (
          <motion.div
            className="wwb-selesa-viewer"
            role="dialog"
            aria-modal="true"
            aria-label="SelesaAI image preview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onMouseDown={() => setIsSelesaPreviewOpen(false)}
          >
            <motion.div
              className="wwb-selesa-viewer__dialog"
              initial={{ y: 18, scale: 0.985, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 12, scale: 0.99, opacity: 0 }}
              transition={{ duration: 0.32, ease }}
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="wwb-selesa-viewer__bar">
                <div>
                  <small>Digital product</small>
                  <strong>SelesaAI · {String(selesaSlideIndex + 1).padStart(2, '0')} / {String(selesaSlides.length).padStart(2, '0')}</strong>
                </div>
                <button type="button" onClick={() => setIsSelesaPreviewOpen(false)} aria-label="Close SelesaAI image preview">
                  <X size={18} />
                </button>
              </div>
              <div className="wwb-selesa-viewer__stage">
                <motion.img
                  key={selesaSlides[selesaSlideIndex].image}
                  src={selesaSlides[selesaSlideIndex].image}
                  alt={`${selesaSlides[selesaSlideIndex].alt} full preview`}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.22}
                  dragMomentum={false}
                  onDragEnd={(_, info) => {
                    const swipe = info.offset.x
                    const velocity = info.velocity.x
                    if (swipe < -45 || velocity < -450) nextSelesaSlide()
                    if (swipe > 45 || velocity > 450) previousSelesaSlide()
                  }}
                  style={{ touchAction: 'pan-y', cursor: 'grab', userSelect: 'none' }}
                  whileTap={{ cursor: 'grabbing' }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
