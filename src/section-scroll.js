// Use browser-native scrolling instead of full-page view-transition snapshots.
export function scrollToSection(section, onFinish) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) {
    section.scrollIntoView({ block: 'start', behavior: 'instant' })
    onFinish()
    return
  }

  const events = new AbortController()
  const { signal } = events
  let idleTimer
  const finish = () => {
    if (signal.aborted) return
    events.abort()
    clearTimeout(idleTimer)
    onFinish()
  }
  const settle = () => {
    clearTimeout(idleTimer)
    idleTimer = setTimeout(finish, 200)
  }
  const cancel = () => {
    if (signal.aborted) return
    window.scrollTo({ top: window.scrollY, behavior: 'instant' })
    finish()
  }
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    window.addEventListener(type, cancel, { passive: true, signal })
  }
  window.addEventListener('scroll', settle, { passive: true, signal })
  window.addEventListener('scrollend', finish, { passive: true, signal })
  section.scrollIntoView({ block: 'start', behavior: 'smooth' })
  settle()
  return cancel
}
