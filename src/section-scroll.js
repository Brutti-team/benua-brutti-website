// Keep the original CSS scroll margins and native scrolling for short trips.
// For long trips slide the two visible screens, avoiding layout, image decode
// and entry animations in every intervening section.
export function scrollToSection(section, onFinish) {
  const root = document.documentElement
  const delta = section.getBoundingClientRect().top
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const jump = () => section.scrollIntoView({ block: 'start', behavior: 'instant' })

  if (reduced) {
    jump()
    onFinish()
    return
  }

  const events = new AbortController()
  const { signal } = events
  let transition
  let idleTimer

  const finish = () => {
    if (signal.aborted) return
    events.abort()
    clearTimeout(idleTimer)
    if (transition) delete root.dataset.sectionSlide
    onFinish()
  }

  const cancel = () => {
    if (signal.aborted) return
    if (transition) transition.skipTransition()
    else window.scrollTo({ top: window.scrollY, behavior: 'instant' })
    finish()
  }

  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    window.addEventListener(type, cancel, { passive: true, signal })
  }

  if (document.startViewTransition && Math.abs(delta) > window.innerHeight * 1.35) {
    root.dataset.sectionSlide = delta > 0 ? 'down' : 'up'
    transition = document.startViewTransition(() => {
      // A newer tap can arrive before the old snapshot is ready.
      if (!signal.aborted) jump()
    })
    // Skipping before the first frame rejects ready, but still finishes.
    transition.ready.catch(() => {})
    transition.finished.then(finish, finish)
  } else {
    // A short idle window also covers a click on the current section and
    // older browsers that don't fire scrollend.
    const settle = () => {
      clearTimeout(idleTimer)
      idleTimer = setTimeout(finish, 150)
    }
    window.addEventListener('scroll', settle, { passive: true, signal })
    section.scrollIntoView({ block: 'start', behavior: 'smooth' })
    settle()
  }
  return cancel
}
