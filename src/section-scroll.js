// Native scrolling avoids full-viewport screenshots and large compositor
// layers. For a long trip, go directly to the destination and use a short
// compositor-friendly reveal; never render every intermediate section.
export function scrollToSection(section, onFinish) {
  const delta = section.getBoundingClientRect().top
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const jump = () => section.scrollIntoView({ block: 'start', behavior: 'instant' })

  if (reduced || Math.abs(delta) > window.innerHeight * 1.35) {
    jump()
    if (!reduced && section.animate) {
      // Opacity only: no layout, screenshot, blur or change to scroll margins.
      section.animate([{ opacity: 0.86 }, { opacity: 1 }], {
        duration: 180, easing: 'ease-out',
      })
    }
    onFinish()
    return
  }

  const events = new AbortController()
  const { signal } = events
  let idleTimer
  let maxTimer

  const finish = () => {
    if (signal.aborted) return
    events.abort()
    clearTimeout(idleTimer)
    clearTimeout(maxTimer)
    onFinish()
  }
  const cancel = () => {
    if (signal.aborted) return
    window.scrollTo({ top: window.scrollY, behavior: 'instant' })
    finish()
  }
  const settle = () => {
    clearTimeout(idleTimer)
    idleTimer = setTimeout(finish, 160)
  }

  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    window.addEventListener(type, cancel, { passive: true, signal })
  }
  window.addEventListener('scroll', settle, { passive: true, signal })
  window.addEventListener('scrollend', finish, { signal })
  section.scrollIntoView({ block: 'start', behavior: 'smooth' })
  idleTimer = setTimeout(finish, 240)
  maxTimer = setTimeout(finish, 1400)
  return cancel
}
