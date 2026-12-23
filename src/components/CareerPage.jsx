import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { Pause, Play, ArrowLeft, ArrowUpRight, BriefcaseBusiness, Cog, GraduationCap, Hammer, Mail, Wrench, Users, Sparkles, MapPin, X } from 'lucide-react'
import '../career.css'

const asset = (file) => `${import.meta.env.BASE_URL}assets/${file}`
const MOBILE_CAREER_QUERY = '(max-width: 767px)'
const CAREER_CARD_ORDER = ['Artisan', 'Machinist', 'Operator', 'Internship Programme']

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
    description: 'Support artisan production through technical design, precision machining and component preparation',
  },
  {
    title: 'Operator',
    tag: 'Production',
    icon: Cog,
    description: 'Operate woodworking machinery and support daily production while ensuring safe, efficient and consistent operations.',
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

const roleDetails = {
  Artisan: {
    type: 'Full-time',
    focus: ['Woodworking, assembly and finishing, materials and hand tools', 'Turning practical designs into finished products', 'Maintaining high standards of craftsmanship and quality'],
    skills: 'Tell us about your woodworking experience, practical skills or examples of things you have made.',
  },
  Machinist: {
    type: 'Full-time',
    focus: ['Machine setup and precision machining', 'Preparing technical drawings for machining and production', 'Cutting, shaping and machining timber with precision', 'Collaborating with the artisan team'],
    skills: 'Share any relevant machining, designing.',
  },
  Operator: {
    type: 'Full-time',
    focus: ['Machine operation', 'Supporting day-to-day production', 'Safety, consistency and quality'],
    skills: 'Share your experience with machinery, production tasks or workshop safety.',
  },
  'Internship Programme': {
    type: 'Internship',
    focus: ['Hands-on learning through real projects', 'Exposure to workshop and business operations', 'Creative work and digital initiatives, depending on project availability'],
    skills: 'Include your course, institution, preferred placement dates and areas of interest.',
  },
}

function careerEmailHref(subject) {
  const recipient = 'hr@brutti.my'
  const params = new URLSearchParams({ view: 'cm', fs: '1', to: recipient, su: subject })
  return 'https://mail.google.com/mail/?' + params.toString()
}

function roleEmailHref(title) {
  const subject = 'Career Application - ' + title
  return careerEmailHref(subject)
}


function openCareerEmail(event) {
  // Preserve normal link actions and let mobile browsers handle Gmail normally.
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (window.matchMedia('(max-width: 767px), (pointer: coarse)').matches) return

  const width = Math.min(780, window.screen.availWidth - 40)
  const height = Math.min(660, window.screen.availHeight - 60)
  const left = Math.round(window.screenX + (window.outerWidth - width) / 2)
  const top = Math.round(window.screenY + (window.outerHeight - height) / 2)
  const href = event.currentTarget.href

  // Open a compact compose window above Brutti rather than a full browser tab.
  // If a popup is blocked, the original link remains a working fallback.
  let popup
  try {
    popup = window.open('about:blank', '_blank', `popup=yes,width=${width},height=${height},left=${left},top=${top}`)
    if (!popup) return
    popup.opener = null
    popup.location.replace(href)
  } catch {
    popup?.close()
    return
  }
  event.preventDefault()
  popup.focus()
}

function backHome() {
  window.location.href = '/'
}

// Load posters immediately, prebuffer nearby video, and keep a single playback
// controller so autoplay is not interrupted repeatedly by scroll observers.
function CareerFilm({ kind }) {
  const hero = kind === 'hero'
  const figureRef = useRef(null)
  const videoRef = useRef(null)
  const nearViewport = useInView(figureRef, { once: true, margin: '120px 0px' })
  // Keep playing through partial visibility; pause only when well out of view.
  const inPlaybackArea = useInView(figureRef, { margin: '0px 0px', amount: 'some' })
  const reducedMotion = useReducedMotion()
  const [pageVisible, setPageVisible] = useState(() => typeof document === 'undefined' || !document.hidden)
  const [failed, setFailed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [userPlayback, setUserPlayback] = useState(null)
  const wantsPlay = userPlayback ?? !reducedMotion
  const readyToLoad = typeof window !== 'undefined' && (hero || nearViewport || inPlaybackArea)
  const shouldPlay = readyToLoad && inPlaybackArea && pageVisible && wantsPlay

  useEffect(() => {
    const updateVisibility = () => setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange', updateVisibility)
    return () => document.removeEventListener('visibilitychange', updateVisibility)
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !readyToLoad || failed) return
    if (shouldPlay) {
      video.muted = true
      if (video.paused) video.play().catch(() => {})
    } else if (!video.paused) {
      video.pause()
    }
  }, [readyToLoad, shouldPlay, failed])

  function togglePlayback() {
    const video = videoRef.current
    if (!video) return
    const next = video.paused || video.ended
    setUserPlayback(next)
    if (next) {
      video.muted = true
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  }

  const mediaName = hero ? 'career-impact' : 'career-welding'
  const poster = asset(hero ? 'career-impact-poster-clean.webp' : mediaName + '-poster.webp')
  const videoLabel = hero ? 'Brutti artisans and recovered pallet wood' : 'Brutti artisan working in the workshop'
  const controlLabel = hero ? 'careers video' : 'workshop video'

  return (
    <figure className={hero ? 'career-hero__visual' : 'recruitment__team'} ref={figureRef}>
      {typeof window === 'undefined' ? (
        <img
          src={poster}
          alt={videoLabel}
          loading="eager"
          fetchPriority={hero ? 'high' : 'low'}
          decoding="async"
          style={{ position: 'absolute', inset: 0, display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', background: '#153f32' }}
        />
      ) : (
        <video
        ref={videoRef}
        src={readyToLoad && !failed ? asset(hero ? 'career-impact-clean.mp4' : 'career-welding-smooth.mp4') : undefined}
        poster={poster}
        muted
        loop
        playsInline
        autoPlay={shouldPlay}
        preload={!readyToLoad ? 'none' : (hero && wantsPlay || shouldPlay) ? 'auto' : 'metadata'}
        aria-label={videoLabel}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => { setFailed(true); setPlaying(false) }}
        style={{ position: 'absolute', inset: 0, display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', background: '#153f32' }}
      />
      )}
      {readyToLoad && !failed && (
        <button
          type="button"
          aria-label={(playing ? 'Pause ' : 'Play ') + controlLabel}
          onClick={togglePlayback}
          style={{ position: 'absolute', top: 12, right: 12, zIndex: 2, display: 'grid', placeItems: 'center', width: 38, height: 38, borderRadius: '50%', border: '1px solid rgba(255,255,255,.4)', background: 'rgba(8,35,26,.75)', color: '#fff', cursor: 'pointer' }}
        >
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        </button>
      )}
      {failed && (
        <div role="status" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', padding: 24, color: '#fff', textAlign: 'center' }}>Video temporarily unavailable.</div>
      )}
      {hero ? (
        <figcaption><span>Made with purpose</span><strong>Real work. Real impact.</strong></figcaption>
      ) : (
        <figcaption><Users size={17} aria-hidden="true" /> One team. Many talents.</figcaption>
      )}
    </figure>
  )
}

function CareerHeroFilm() {
  return <CareerFilm kind="hero" />
}

function CareerHeroActions({ applyHref, placement }) {
  return (
    <div className={`career-hero__actions career-hero__actions--${placement}`}>
      <a className="career-primary-button" href="#openings">
        <span>Explore Opportunities</span>
        <ArrowUpRight size={17} aria-hidden="true" />
      </a>
      <a className="career-hero__secondary" href={applyHref} onClick={openCareerEmail} target="_blank" rel="noopener noreferrer">
        <Mail size={16} aria-hidden="true" />
        <span>Send Your Application</span>
        <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    </div>
  )
}

function CareerWeldingFilm() {
  return <CareerFilm kind="workshop" />
}

export default function CareerPage() {
  const [selectedRole, setSelectedRole] = useState(null)
  const [mobileStack, setMobileStack] = useState(() => typeof window !== 'undefined' && window.matchMedia(MOBILE_CAREER_QUERY).matches)
  const [activeCard, setActiveCard] = useState(0)
  const dragRef = useRef(null)
  const settleTimer = useRef(null)
  const hintPlayed = useRef(false)
  const [hintVisit, setHintVisit] = useState(0)
  const suppressClick = useRef(false)
  const [gestureActive, setGestureActive] = useState(false)
  // This is a stack, not a two-way pager: swiping either way removes
  // the top card and advances to the next role in the fixed cycle.
  const moveCard = () => setActiveCard(current => (current + 1) % CAREER_CARD_ORDER.length)
  const roleDialogRef = useRef(null)
  const roleTriggerRef = useRef(null)
  const rolePointerActivation = useRef(false)
  useEffect(() => {
    const dialog = roleDialogRef.current
    if (selectedRole && dialog && !dialog.open) dialog.showModal()
  }, [selectedRole])
  const closeRoleDetails = () => roleDialogRef.current?.close()
  const onRoleDialogClose = () => {
    setSelectedRole(null)
    const trigger = roleTriggerRef.current
    if (rolePointerActivation.current) {
      // Safari can restore keyboard-style focus after dismissing a dialog.
      // Clear pointer focus, while retaining normal keyboard focus restoration.
      trigger?.blur()
      setStackPaused(false)
    } else {
      trigger?.focus({ preventScroll: true })
    }
    trigger?.removeAttribute('data-pointer-activation')
    rolePointerActivation.current = false
  }
  const reduceHeadlineMotion = useReducedMotion()
  const stackRef = useRef(null)
  const [stackVisible, setStackVisible] = useState(false)
  const [stackPaused, setStackPaused] = useState(false)
  const [stackHovered, setStackHovered] = useState(false)

  // Keep the original desktop grid and enable stack gestures only on phones.
  useEffect(() => {
    const query = window.matchMedia(MOBILE_CAREER_QUERY)
    const update = () => {
      if (!query.matches) {
        window.clearTimeout(settleTimer.current)
        settleTimer.current = null
        if (stackRef.current) clearCardDrag(stackRef.current)
        dragRef.current = null
        suppressClick.current = false
        hintPlayed.current = false
        setStackVisible(false)
        setStackPaused(false)
        setStackHovered(false)
        setGestureActive(false)
        setActiveCard(0)
      }
      setMobileStack(query.matches)
    }
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  // Observe the carousel in the reading area of the viewport, not just
  // whether any edge is visible. Re-arm on exit in either scroll direction.
  useEffect(() => {
    const stack = stackRef.current
    if (!mobileStack || !stack) return
    let observer
    let inside = false
    const observe = () => {
      observer?.disconnect()
      const inset = Math.round(Math.min(110, window.innerHeight * .13))
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const availableHeight = Math.min(entry.boundingClientRect.height, entry.rootBounds?.height || window.innerHeight)
          const coverage = entry.isIntersecting ? entry.intersectionRect.height / Math.max(1, availableHeight) : 0
          if (!inside && coverage >= .55) {
            inside = true
            hintPlayed.current = false
            setStackVisible(true)
            setHintVisit(visit => visit + 1)
          } else if (inside && coverage <= .20) {
            inside = false
            hintPlayed.current = false
            setStackVisible(false)
          }
        }
      }, {
        rootMargin: `-${inset}px 0px -${inset}px 0px`,
        threshold: [0, .1, .2, .3, .4, .5, .55, .6, .7, .8, .9, 1],
      })
      observer.observe(stack)
    }
    observe()
    window.addEventListener('resize', observe)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', observe)
    }
  }, [mobileStack])
  useEffect(() => {
    if (!mobileStack) return
    const restoreVisit = event => {
      if (!event.persisted) return
      hintPlayed.current = false
      setHintVisit(visit => visit + 1)
    }
    window.addEventListener('pageshow', restoreVisit)
    return () => window.removeEventListener('pageshow', restoreVisit)
  }, [mobileStack])

  useEffect(() => {
    if (!mobileStack || !stackVisible || stackPaused || gestureActive || selectedRole || reduceHeadlineMotion || (stackHovered && hintPlayed.current)) return
    let timer
    const schedule = () => {
      window.clearTimeout(timer)
      if (document.hidden) return
      timer = window.setTimeout(() => {
        if (document.hidden || dragRef.current || settleTimer.current !== null) return
        if (!hintPlayed.current) startSwipeHint()
        else startNextSlide()
      }, hintPlayed.current ? 4000 : 550)
    }
    schedule()
    document.addEventListener('visibilitychange', schedule)
    return () => { window.clearTimeout(timer); document.removeEventListener('visibilitychange', schedule) }
  }, [mobileStack, activeCard, stackVisible, stackPaused, stackHovered, gestureActive, selectedRole, reduceHeadlineMotion, hintVisit])
  useEffect(() => () => window.clearTimeout(settleTimer.current), [])

  const setCardDrag = (stack, dx) => {
    stack.style.setProperty('--drag-x', dx + 'px')
    stack.style.setProperty('--drag-tilt', Math.max(-6, Math.min(6, dx * .028)) + 'deg')
  }
  const clearCardDrag = stack => {
    delete stack.dataset.dragPhase
    for (const property of ['--drag-x', '--drag-tilt']) stack.style.removeProperty(property)
  }
  // Keep the incoming card fully painted until the outgoing card is offscreen.
  // Commit the new active index and clean up the temporary drag styles in one
  // browser task, so Safari never paints an empty stack between them.
  const settleStack = (stack, shouldAdvance, exitDirection) => {
    stack.dataset.dragPhase = shouldAdvance ? 'exit' : 'snap'
    setCardDrag(stack, shouldAdvance ? exitDirection * (stack.clientWidth + 36) : 0)
    settleTimer.current = window.setTimeout(() => {
      stack.dataset.dragPhase = 'commit'
      flushSync(() => {
        if (shouldAdvance) moveCard()
      })
      clearCardDrag(stack)
      settleTimer.current = null
      setGestureActive(false)
    }, reduceHeadlineMotion ? 0 : 340)
  }
  const startSwipeHint = () => {
    const stack = stackRef.current
    if (!stack || hintPlayed.current || reduceHeadlineMotion || dragRef.current || settleTimer.current !== null) return
    hintPlayed.current = true
    setGestureActive(true)
    stack.dataset.dragPhase = 'hint'
    setCardDrag(stack, 0)
    void stack.offsetWidth
    // A small peek on each visit makes the swipe gesture discoverable.
    setCardDrag(stack, -Math.min(60, stack.clientWidth * .16))
    settleTimer.current = window.setTimeout(() => {
      stack.dataset.dragPhase = 'hint-return'
      setCardDrag(stack, 0)
      settleTimer.current = window.setTimeout(() => {
        clearCardDrag(stack)
        settleTimer.current = null
        setGestureActive(false)
      }, 340)
    }, 440)
  }
  const startNextSlide = () => {
    const stack = stackRef.current
    if (!stack || dragRef.current || settleTimer.current !== null) return
    hintPlayed.current = true
    setGestureActive(true)
    if (reduceHeadlineMotion) {
      settleStack(stack, true, -1)
      return
    }
    // Reproduce a real swipe: first pull the card aside, then release it
    // into the same exit transition used by a manual drag.
    stack.dataset.dragPhase = 'auto-drag'
    setCardDrag(stack, 0)
    void stack.offsetWidth
    setCardDrag(stack, -Math.min(200, stack.clientWidth * .34))
    settleTimer.current = window.setTimeout(() => settleStack(stack, true, -1), 400)
  }
  const onStackPointerDown = event => {
    if (!event.isPrimary || event.button !== 0) return
    const stack = event.currentTarget
    if (settleTimer.current !== null) {
      if (stack.dataset.dragPhase === 'hint' || stack.dataset.dragPhase === 'hint-return') {
        window.clearTimeout(settleTimer.current)
        settleTimer.current = null
        clearCardDrag(stack)
        setGestureActive(false)
      } else {
        suppressClick.current = true
        return
      }
    }
    suppressClick.current = false
    if (!event.target.closest('.recruitment__role[data-active="true"]')) return
    hintPlayed.current = true
    dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dragging: false }
    setGestureActive(true)
  }
  const onStackPointerMove = event => {
    const drag = dragRef.current
    if (!drag || drag.id !== event.pointerId) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    const stack = event.currentTarget
    if (!drag.dragging) {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
        dragRef.current = null
        setGestureActive(false)
        return
      }
      if (Math.abs(dx) < 6 || Math.abs(dx) <= Math.abs(dy)) return
      drag.dragging = true
      suppressClick.current = true
      stack.dataset.dragPhase = 'dragging'
      stack.setPointerCapture(event.pointerId)
    }
    drag.dx = dx
    setCardDrag(stack, dx)
  }
  const finishStackDrag = (event, cancelled = false) => {
    const drag = dragRef.current
    if (!drag || drag.id !== event.pointerId) return
    const stack = event.currentTarget
    dragRef.current = null
    if (!drag.dragging) {
      setGestureActive(false)
      return
    }
    suppressClick.current = true
    if (stack.hasPointerCapture(event.pointerId)) stack.releasePointerCapture(event.pointerId)
    const threshold = Math.min(90, Math.max(45, stack.clientWidth * .18))
    const shouldAdvance = !cancelled && Math.abs(drag.dx) >= threshold
    const exitDirection = drag.dx < 0 ? -1 : 1
    settleStack(stack, shouldAdvance, exitDirection)
  }
  // Keep every card and its content visible even before the viewport observer fires.
  const showcaseEase = [0.22, 1, 0.36, 1]
  const showcaseItem = {
    hidden: { y: reduceHeadlineMotion ? 0 : 7 },
    visible: { y: 0, transition: { duration: reduceHeadlineMotion ? 0 : 0.55, ease: showcaseEase } },
  }
  const showcasePhoto = {
    hidden: { x: reduceHeadlineMotion ? 0 : 8 },
    visible: { x: 0, transition: { duration: reduceHeadlineMotion ? 0 : 0.7, ease: showcaseEase } },
  }
  const showcaseButton = {
    hidden: { x: reduceHeadlineMotion ? 0 : -6 },
    visible: { x: 0, transition: { duration: reduceHeadlineMotion ? 0 : 0.55, ease: showcaseEase } },
  }
  const showcaseTitle = {
    ...showcaseItem,
    hidden: { ...showcaseItem.hidden, '--showcase-line': reduceHeadlineMotion ? 1 : 0.2 },
    visible: { ...showcaseItem.visible, '--showcase-line': 1, transition: { ...showcaseItem.visible.transition, '--showcase-line': { duration: reduceHeadlineMotion ? 0 : 0.75, delay: reduceHeadlineMotion ? 0 : 0.24, ease: showcaseEase } } },
  }
  const showcaseCard = (direction, delay) => ({
    hidden: { x: reduceHeadlineMotion ? 0 : direction === 'left' ? -12 : 12, y: reduceHeadlineMotion ? 0 : 8 },
    visible: { x: 0, y: 0, transition: { duration: reduceHeadlineMotion ? 0 : 0.72, delay: reduceHeadlineMotion ? 0 : delay, delayChildren: reduceHeadlineMotion ? 0 : delay + 0.08, staggerChildren: reduceHeadlineMotion ? 0 : 0.07, ease: showcaseEase } },
  })
  const applyHref = careerEmailHref('Career Application - Brutti™ Sdn Bhd')

  return (
    <main className="career-page">
      <header className="career-page__nav">
        <a className="career-page__brand" href="/" aria-label="Back to Brutti™ Sdn Bhd home">
          <img
            className="career-page__brand-logo brutti-logo-img"
            src={asset('logo-brutti-white.png')}
            alt="Brutti™ Sdn Bhd"
            decoding="async"
          />
        </a>
        <a className="career-page__back" href="/">
          <ArrowLeft size={17} /> Back to home
        </a>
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
                  initial={false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: reduceHeadlineMotion ? 0 : 0.85, delay: reduceHeadlineMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
                >
                  with Brutti.
                </motion.em>
              </h1>
              <p className="career-hero__description">
                Create meaningful work, develop your skills and grow with our team.
                We turn practical ideas into furniture, spaces and solutions right here in Sabah.
              </p>
              <CareerHeroActions applyHref={applyHref} placement="desktop" />
            </div>
            <CareerHeroFilm />
            <CareerHeroActions applyHref={applyHref} placement="mobile" />
          </div>
        </div>
      </section>

      <div className="recruitment">
        <section id="why-us" className="recruitment__why" aria-labelledby="recruitment-why-title">
          <CareerWeldingFilm />
          <div className="recruitment__why-copy">
            <motion.span className="recruitment__eyebrow" initial={reduceHeadlineMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: reduceHeadlineMotion ? 0 : 0.55, delay: reduceHeadlineMotion ? 0 : 0.04, ease: [0.22, 1, 0.36, 1] }}>01 / Why with us</motion.span>
            <motion.h2 id="recruitment-why-title" initial={reduceHeadlineMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: reduceHeadlineMotion ? 0 : 0.55, delay: reduceHeadlineMotion ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }}>Your work has <em>purpose.</em></motion.h2>
            <motion.p initial={reduceHeadlineMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: reduceHeadlineMotion ? 0 : 0.55, delay: reduceHeadlineMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}>Brutti is a hands-on environment where ideas move from conversations into real projects. Bring your curiosity, learn alongside the team and see the results of your work.</motion.p>
            <div className="recruitment__reasons">
              {[
                { icon: Hammer, title: 'Real experience', text: 'Learn through practical projects.' },
                { icon: Users, title: 'Different disciplines', text: 'Work alongside people with different skills.' },
                { icon: Sparkles, title: 'Meaningful work', text: 'Make useful things with visible impact.' },
              ].map(({ icon: Icon, title, text }, index) => (
                <motion.div key={title} initial={reduceHeadlineMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: reduceHeadlineMotion ? 0 : 0.55, delay: reduceHeadlineMotion ? 0 : 0.08 + index * 0.09, ease: [0.22, 1, 0.36, 1] }}><span className="recruitment__icon"><Icon size={19} aria-hidden="true" /></span><div><strong>{title}</strong><small>{text}</small></div></motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="recruitment__path-showcase" aria-labelledby="recruitment-path-title">
          <motion.header className="recruitment__path-heading" initial={reduceHeadlineMotion ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={{ hidden: {}, visible: { transition: { staggerChildren: reduceHeadlineMotion ? 0 : 0.11 } } }}>
            <motion.span className="recruitment__path-kicker" variants={showcaseItem}>Careers at Brutti</motion.span>
            <motion.h2 id="recruitment-path-title" variants={showcaseTitle}>Be Part of <em>Our Team</em></motion.h2>
            <motion.p variants={showcaseItem}>Build, create and grow with a team that turns ideas into real impact.</motion.p>
          </motion.header>
          <div className="recruitment__path-grid">
            <motion.section className="recruitment__career-path" aria-labelledby="recruitment-career-path-title" initial={reduceHeadlineMotion ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={showcaseCard('left', 0.04)}>
              <motion.img className="recruitment__path-photo" variants={showcasePhoto} src={asset('career-roles/career-opportunities-workshop-centered.webp')} alt="Brutti artisan preparing a timber component" loading="eager" decoding="async" fetchPriority="low" />
              <div className="recruitment__path-copy">
                <motion.div className="recruitment__path-title-row" variants={showcaseItem}>
                  <span className="recruitment__eyebrow" aria-hidden="true">01</span>
                  <h2 id="recruitment-career-path-title">Career Opportunities</h2>
                </motion.div>
                <motion.div className="recruitment__path-subtitle" variants={showcaseItem}>Build your career <em>with Brutti.</em></motion.div>
                <motion.p variants={showcaseItem}>
                  <span className="recruitment__path-description-full">Explore hands-on opportunities in craftsmanship, machining and workshop operations. Find a role that matches your skills and interests.</span>
                  <span className="recruitment__path-description-short">Explore hands-on roles in craftsmanship, machining and workshop operations.</span>
                </motion.p>
                <motion.a className="recruitment__button recruitment__button--cream" variants={showcaseButton} href="#openings">Explore opportunities <ArrowUpRight size={16} aria-hidden="true" /></motion.a>
              </div>
            </motion.section>
            <motion.section id="internship" className="recruitment__internship" aria-labelledby="recruitment-intern-title" initial={reduceHeadlineMotion ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={showcaseCard('right', 0.12)}>
              <motion.img className="recruitment__path-photo" variants={showcasePhoto} src={asset('career-roles/internship-card-new.webp')} alt="Intern working on a Brutti workshop project" loading="eager" decoding="async" fetchPriority="low" />
              <div className="recruitment__intern-copy">
                <motion.div className="recruitment__path-title-row" variants={showcaseItem}>
                  <span className="recruitment__eyebrow" aria-hidden="true">02</span>
                  <h2 id="recruitment-intern-title">Internship Programme</h2>
                </motion.div>
                <motion.div className="recruitment__path-subtitle" variants={showcaseItem}>Learn by doing. <em>Grow through experience.</em></motion.div>
                <motion.p variants={showcaseItem}>
                  <span className="recruitment__path-description-full">Put your learning into practice through real projects, workshop operations and cross-team collaboration, depending on project availability.</span>
                  <span className="recruitment__path-description-short">Learn through available workshop projects and team collaboration.</span>
                </motion.p>
                <motion.a className="recruitment__button recruitment__button--cream" variants={showcaseButton} href={careerEmailHref('Career Application - Internship')} onClick={openCareerEmail} target="_blank" rel="noopener noreferrer">Apply for internship <ArrowUpRight size={16} aria-hidden="true" /></motion.a>
              </div>
            </motion.section>
          </div>
        </section>

        <section id="openings" className="recruitment__section" aria-labelledby="recruitment-roles-title">
          <header className="recruitment__heading">
            <div><span className="recruitment__eyebrow">03 / Career opportunities</span><h2 id="recruitment-roles-title">Find your place <em>at Brutti.</em></h2></div>
          </header>
          <style>{`
            #openings .career-stack { position: relative; display: grid; grid-template-columns: minmax(0,1fr); width: min(100%, 660px); margin: 24px auto 0; padding: 12px 38px 28px; isolation: isolate; touch-action: pan-y; }
            #openings .career-stack .recruitment__role { grid-area: 1 / 1; width: 100%; min-width: 0; margin: 0; position: relative; transform: translateX(calc(var(--stack-offset) * 12px)) translateY(calc(var(--stack-offset) * 9px)) scale(calc(1 - var(--stack-offset) * .055)); transform-origin: center bottom; z-index: calc(5 - var(--stack-offset)); transition: none; backface-visibility: hidden; -webkit-backface-visibility: hidden; box-shadow: 0 10px 28px #123c3126; overflow: hidden; background: #f5f2eb; }
            #openings .career-stack .recruitment__role[data-active="false"] { cursor: pointer; }
            #openings .career-stack-controls { display: flex; align-items: center; justify-content: center; gap: 12px; margin: 0 auto 28px; }
            #openings .career-stack-controls button { border: 1px solid #175747; color: #175747; background: transparent; border-radius: 999px; min-width: 38px; min-height: 38px; cursor: pointer; }
            #openings .career-stack-controls button[aria-current="true"] { background: #175747; color: white; }
            @media(max-width: 600px) { #openings .career-stack { padding: 8px 26px 25px 12px; } #openings .career-stack .recruitment__role { transform: translateX(calc(var(--stack-offset) * 8px)) translateY(calc(var(--stack-offset) * 8px)) scale(calc(1 - var(--stack-offset) * .045)); } }
            #openings .career-stack .recruitment__role[data-active="false"] { background: #e4e9e0; box-shadow: 0 2px 6px #123c3110; }
            #openings .career-stack .recruitment__role[data-active="false"] > * { opacity: 0; pointer-events: none; }
            #openings .career-stack .recruitment__role[data-active="true"] { box-shadow: 0 5px 16px #123c3118; }
            @media(max-width: 600px) {
              #openings .career-stack { padding: 0 7px 30px; margin-top: 12px; }
              #openings .career-stack .recruitment__role { transform: translateY(calc(var(--stack-offset) * 12px)) scale(calc(1 - var(--stack-offset) * .045)); border-radius: 16px; }
              #openings .career-stack-controls { gap: 9px; margin: 8px auto 24px; }
              #openings .career-stack-controls button { min-width: 34px; min-height: 34px; width: 34px; height: 34px; padding: 0; font-size: 13px; }
              #openings .career-stack .recruitment__role-copy { padding: 14px 12px; }
              #openings .career-stack .recruitment__role-copy p { line-height: 1.45; }
            }
            #openings .career-stack { padding-inline: 0; }
            #openings .career-stack-controls button { position: absolute; top: calc(50% - 14px); transform: translateY(-50%); z-index: 10; display: grid; place-items: center; padding: 0; width: 36px; height: 36px; min-width: 36px; min-height: 36px; background: #f5f2eb; box-shadow: 0 2px 8px #123c311a; }
            #openings .career-stack-controls button:first-child { left: 0; }
            #openings .career-stack-controls button:last-child { right: 0; }
            #openings .career-stack-controls button:focus-visible { outline: 2px solid #175747; outline-offset: 3px; }
            #openings .career-stack .recruitment__role > img { -webkit-user-drag: none; }
            #openings .career-stack .recruitment__role-detail-button { -webkit-tap-highlight-color: transparent; }
            #openings .career-stack .recruitment__role-detail-button[data-pointer-activation="true"]:focus { outline: none; }
            @media(max-width: 600px) { #openings .career-stack { padding: 0 0 19px; } #openings .career-stack .recruitment__role { transform: translateY(calc(var(--stack-offset) * 7px)) scale(calc(1 - var(--stack-offset) * .035)); } }
            #openings .career-stack .recruitment__role[data-active="true"] { cursor: grab; user-select: none; -webkit-user-select: none; transform: translate3d(0,0,0); opacity: 1; }
            #openings .career-stack[data-drag-phase] .recruitment__role[data-active="true"] { z-index: 7; transform: translate3d(var(--drag-x, 0px), 0, 0) rotate(var(--drag-tilt, 0deg)); transform-origin: center; will-change: transform; cursor: grabbing; box-shadow: 0 14px 32px #123c3130; }
            #openings .career-stack[data-drag-phase="hint"] .recruitment__role[data-active="true"], #openings .career-stack[data-drag-phase="auto-drag"] .recruitment__role[data-active="true"] { transition: transform .38s cubic-bezier(.25,.46,.45,.94); }
            #openings .career-stack[data-drag-phase="hint-return"] .recruitment__role[data-active="true"], #openings .career-stack[data-drag-phase="snap"] .recruitment__role[data-active="true"] { transition: transform .32s cubic-bezier(.22,1,.36,1); }
            #openings .career-stack[data-drag-phase="exit"] .recruitment__role[data-active="true"] { transition: transform .32s cubic-bezier(.22,1,.36,1), opacity .13s ease .19s; }
            #openings .career-stack[data-drag-phase="exit"] .recruitment__role[data-active="true"] { opacity: 0; }
            #openings .career-stack[data-drag-phase] .recruitment__role[data-stack-offset="1"] { z-index: 6; transform: translate3d(0,0,0); background: #f5f2eb; box-shadow: 0 5px 16px #123c3118; }
            #openings .career-stack[data-drag-phase] .recruitment__role[data-stack-offset="1"] > * { opacity: 1; }
            #openings .career-stack[data-drag-phase="commit"] .recruitment__role { transition: none !important; }
            #openings .career-stack[data-drag-phase="commit"] .recruitment__role[data-active="true"] { transform: translate3d(0,0,0); opacity: 1; }
            @media(prefers-reduced-motion: reduce) {
              #openings .career-stack .recruitment__role { transition: none !important; animation: none !important; }
              #openings .career-stack[data-drag-phase] .recruitment__role[data-active="true"] { transform: translate3d(var(--drag-x, 0px), 0, 0); }
            }
          `}</style>
          <div
            ref={mobileStack ? stackRef : undefined}
            className={mobileStack ? 'recruitment__roles career-stack' : 'recruitment__roles'}
            {...(mobileStack ? {
              onPointerEnter: event => { if (event.pointerType === 'mouse') setStackHovered(true) },
              onPointerLeave: event => {
                if (event.pointerType !== 'mouse') return
                setStackHovered(false)
                if (dragRef.current && !dragRef.current.dragging) finishStackDrag(event, true)
              },
              onFocusCapture: () => setStackPaused(true),
              onBlurCapture: event => { if (!event.currentTarget.contains(event.relatedTarget)) setStackPaused(false) },
              role: 'region',
              'aria-label': 'Career opportunities carousel',
              onPointerDown: onStackPointerDown,
              onPointerMove: onStackPointerMove,
              onPointerUp: finishStackDrag,
              onPointerCancel: event => finishStackDrag(event, true),
              onLostPointerCapture: event => { if (event.target === event.currentTarget) finishStackDrag(event, true) },
              onDragStart: event => event.preventDefault(),
              onClickCapture: event => {
                if (suppressClick.current && event.detail !== 0) {
                  event.preventDefault()
                  event.stopPropagation()
                }
              },
            } : {})}
          >
            {CAREER_CARD_ORDER.map((title, index) => {
              const role = roles.find(item => item.title === title)
              const photos = { Artisan: 'artisan-new.webp', Machinist: 'machinist-work.webp', Operator: 'operator-new.webp', 'Internship Programme': 'internship-sanding-closeup.webp' }
              const Icon = role.icon
              return (
                <article className="recruitment__role" key={title} data-active={mobileStack ? index === activeCard : undefined} data-stack-offset={mobileStack ? (index - activeCard + CAREER_CARD_ORDER.length) % CAREER_CARD_ORDER.length : undefined} style={mobileStack ? { "--stack-offset": (index - activeCard + CAREER_CARD_ORDER.length) % CAREER_CARD_ORDER.length } : undefined} onClick={mobileStack ? () => { if (index !== activeCard && settleTimer.current === null) startNextSlide() } : undefined}>
                  <img draggable={false} src={asset('career-roles/' + photos[title])} style={title === 'Artisan' ? { objectPosition: '65% 52%', objectFit: 'cover', objectViewBox: 'inset(19% 7% 19% 22%)' } : undefined} alt="" loading="eager" fetchPriority="low" decoding="async" />
                  <div className="recruitment__role-copy">
                    <span className="recruitment__role-tag"><Icon size={13} aria-hidden="true" />{role.tag}</span>
                    <h3>{title}</h3><p>{role.description}</p>
                    <div className="recruitment__role-meta">
                      <span><BriefcaseBusiness size={13} aria-hidden="true" />{roleDetails[title].type}</span>
                      <span><MapPin size={13} aria-hidden="true" />KKIP, Sabah</span>
                    </div>
                    <button type="button" className="recruitment__role-detail-button" aria-haspopup="dialog" tabIndex={mobileStack && index !== activeCard ? -1 : 0} onClick={event => {
                      if (mobileStack && index !== activeCard) return
                      roleTriggerRef.current = event.currentTarget
                      rolePointerActivation.current = event.detail !== 0
                      if (rolePointerActivation.current) event.currentTarget.setAttribute('data-pointer-activation', 'true')
                      else event.currentTarget.removeAttribute('data-pointer-activation')
                      setSelectedRole({ ...role, ...roleDetails[title] })
                    }} aria-label={`View job details for ${title}`}>View job details <ArrowUpRight size={15} aria-hidden="true" /></button>
                  </div>
                </article>
              )
            })}
          
          </div>
          <div className="recruitment__general">
            <span className="recruitment__icon"><BriefcaseBusiness size={21} aria-hidden="true" /></span>
            <div><h3>Don't see your role?</h3><p>Send a general application for future opportunities.</p></div>
            <a className="recruitment__button" href={careerEmailHref('Career Application - General Application')} onClick={openCareerEmail} target="_blank" rel="noopener noreferrer">General application <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
          <dialog ref={roleDialogRef} className="recruitment__role-dialog" aria-labelledby="recruitment-role-dialog-title" onClose={onRoleDialogClose} onKeyDownCapture={event => {
            if (event.key === 'Tab' || event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
              rolePointerActivation.current = false
              roleTriggerRef.current?.removeAttribute('data-pointer-activation')
            }
          }} onClick={event => {
            if (event.target === event.currentTarget) closeRoleDetails()
          }}>
            {selectedRole && (
              <div className="recruitment__role-dialog-inner">
                <header className="recruitment__role-dialog-header">
                  <div>
                    <span className="recruitment__role-dialog-kicker">{selectedRole.tag}</span>
                    <h2 id="recruitment-role-dialog-title">{selectedRole.title}</h2>
                    <div className="recruitment__role-meta">
                      <span><BriefcaseBusiness size={15} aria-hidden="true" />{selectedRole.type}</span>
                      <span><MapPin size={15} aria-hidden="true" />KKIP, Kota Kinabalu, Sabah</span>
                    </div>
                  </div>
                  <button type="button" className="recruitment__role-dialog-close" aria-label="Close job details" onClick={closeRoleDetails} autoFocus><X size={20} aria-hidden="true" /></button>
                </header>
                <div className="recruitment__role-dialog-content">
                  <section><h3>Role overview</h3><p>{selectedRole.description}</p></section>
                  <section><h3>{selectedRole.type === 'Internship' ? 'Learning opportunities' : 'Areas of work'}</h3><ul>{selectedRole.focus.map(item => <li key={item}>{item}</li>)}</ul></section>
                  <section><h3>What to include in your application</h3><p>{selectedRole.skills} Attach your CV or portfolio if relevant.</p></section>
                  <p className="recruitment__role-dialog-note">Contact HR to confirm current vacancies, requirements and employment or placement details. <a href={'/career/roles/' + (selectedRole.title === 'Internship Programme' ? 'internship' : selectedRole.title.toLowerCase()) + '/'} style={{color:"inherit",textDecoration:"underline"}}>Read full role information.</a></p>
                </div>
                <footer className="recruitment__role-dialog-footer">
                  <a className="recruitment__button" href={roleEmailHref(selectedRole.title)} onClick={openCareerEmail} target="_blank" rel="noopener noreferrer"><Mail size={17} aria-hidden="true" />Apply / enquire by email <ArrowUpRight size={15} aria-hidden="true" /></a>
                  <span>hr@brutti.my</span>
                </footer>
              </div>
            )}
          </dialog>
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
          <a className="recruitment__button recruitment__button--cream" href={applyHref} onClick={openCareerEmail} target="_blank" rel="noopener noreferrer"><Mail size={18} aria-hidden="true" /> hr@brutti.my <ArrowUpRight size={16} aria-hidden="true" /></a>
        </section>
      </div>

      <footer className="career-page__footer">
        <div className="career-page__footer-brand">
          <button onClick={backHome} aria-label="Back to Brutti™ Sdn Bhd home">
            <img
              className="career-page__footer-logo"
              src={asset('logo-brutti-white.png')}
              alt="Brutti™ Sdn Bhd"
              loading="eager" fetchPriority="low"
              decoding="async"
            />
          </button>
          <p>Karya Anak Bangsa · Crafted in Sabah.</p>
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
