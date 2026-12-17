import React, { lazy, Suspense, useEffect, useState } from 'react'
import ReactDOM from 'react-dom/client'
import './career.css'
import './contact-map.css'
import './impact-report-nav-home.css'
import './impact-report-tweaks.css'
import './selesaai-viewer-fix.css'
import './impact-report-teaser.css'
import './catalogue-coming-clean.css'
import './catalogue-coming-g-fix.css'
import './styles.css'
import './overrides.css'
import './hero-fix.css'
import './collaborators.css'
import './polish.css'
import './final-tune.css'
import './modern-2026.css'
import './footer-tune.css'
import './hero-landscape.css'
import './hero-ui-refresh.css'
import './impact-saas.css'
import './impact-visual-cards.css'
import './impact-bright.css'
import './impact-luxury.css'
import './hero-luxury.css'
import './logo-premium.css'
import './scroll-replay.css'
import './gallery-premium.css'
import './story-premium.css'
import './story-crop-fix.css'
import './vision-mission.css'
import './about-intro-refine.css'
import './what-we-build.css'
import './what-we-build-two.css'
import './what-we-build-refine.css'
import './what-we-build-heading.css'
import './what-we-build-lightbox.css'
import './what-we-build-spacing.css'
import './impact-report.css'
import './human-touch.css'
import './footer-social-fix.css'
import './catalogue-coming-soon.css'
import './impact-report-reader-premium.css'
import './collaborators-logo-balance.css'
import './contact-phone-size.css'
import './mobile-nav-saas.css'
import './mobile-wwb-image-fit.css'
import './nav-active-indicator.css'
import './section-scroll.css'

const App = lazy(() => import('./App.jsx'))
const JourneyPage = lazy(() => import('./components/JourneyPage.jsx'))
const CareerPage = lazy(() => import('./components/CareerPage.jsx'))
const ImpactReportPage = lazy(() => import('./components/ImpactReportPage.jsx'))

function SiteLoading({ failed = false }) {
  return <main role="status" aria-busy={!failed} style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', background: '#f3f0e9', color: '#123c31', fontFamily: 'system-ui, sans-serif' }}>
    <div style={{ textAlign: 'center', padding: 24 }}>
      <strong style={{ fontSize: 26 }}>Brutti™</strong>
      <p style={{ margin: '10px 0' }}>{failed ? 'This page could not load.' : 'Loading…'}</p>
      {failed && <button type="button" onClick={() => window.location.reload()} style={{ padding: '10px 18px', border: 0, borderRadius: 20, background: '#175747', color: '#fff', cursor: 'pointer' }}>Reload page</button>}
    </div>
  </main>
}

class SiteLoadBoundary extends React.Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <SiteLoading failed /> : this.props.children }
}

function getViewFromLocation() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  if (path === '/journey') return 'journey'
  if (path === '/impact') return 'impact-report'
  if (path === '/career') return 'career'
  if (window.location.hash === '#journey') return 'journey'
  return 'home'
}

function BruttiSite() {
  const [view, setView] = useState(getViewFromLocation)

  useEffect(() => {
    if (window.location.hash === '#journey') {
      window.history.replaceState({}, '', '/journey/')
      setView('journey')
    }

    const onLocationChange = () => {
      const nextView = getViewFromLocation()
      setView(nextView)
      // Preserve same-page anchor navigation instead of jumping to the top.
      if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'auto' })
    }

    window.addEventListener('popstate', onLocationChange)
    window.addEventListener('hashchange', onLocationChange)
    return () => {
      window.removeEventListener('popstate', onLocationChange)
      window.removeEventListener('hashchange', onLocationChange)
    }
  }, [])

  useEffect(() => {
    const handleGmailCompose = (event) => {
      const link = event.target.closest('.footer__email-link')
      if (!link) return

      if (window.innerWidth < 760) return

      event.preventDefault()

      const width = Math.min(720, Math.max(560, window.screen.availWidth - 80))
      const height = Math.min(660, Math.max(520, window.screen.availHeight - 120))
      const left = Math.max(0, Math.round((window.screen.availWidth - width) / 2))
      const top = Math.max(0, Math.round((window.screen.availHeight - height) / 2))
      const popupName = (link.href.includes('hr@brutti.my') || link.href.includes('hr%40brutti.my')) ? 'brutti-hr-gmail' : 'brutti-general-gmail'

      const popup = window.open(
        link.href,
        popupName,
        `popup=yes,width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`,
      )

      if (popup) popup.focus()
    }

    document.addEventListener('click', handleGmailCompose)
    return () => document.removeEventListener('click', handleGmailCompose)
  }, [])

  useEffect(() => {
    if (view !== 'home') return
    const selectors = [
      '.hero__content > .eyebrow',
      '.hero__content > h1',
      '.hero__intro',
      '.hero__explore',
      '.story__photo-wrap',
      '.showroom',
      '.footer__grid > *',
      '.footer__bottom',
      '#strategic-collaborators [class*="card"]',
    ].join(', ')

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-scroll-visible')
            intersectionObserver.unobserve(entry.target)
          }
        })
      },
      {
        threshold: 0.16,
        rootMargin: '0px 0px -7% 0px',
      },
    )

    // Home sections mount together. Observe each reveal once, independent of
    // text updates in the counters and slide changes in the galleries.
    document.querySelectorAll(selectors).forEach((element, index) => {
      element.classList.add('scroll-replay')
      element.style.setProperty('--scroll-delay', `${(index % 4) * 55}ms`)
      intersectionObserver.observe(element)
    })

    return () => intersectionObserver.disconnect()
  }, [view])

  if (view === 'journey') {
    return <JourneyPage />
  }

  if (view === 'impact-report') {
    return <Suspense fallback={<main aria-busy="true" role="status" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>Loading impact report…</main>}><ImpactReportPage /></Suspense>
  }

  if (view === 'career') {
    return <CareerPage />
  }

  return <App />
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SiteLoadBoundary>
      <Suspense fallback={<SiteLoading />}>
        <BruttiSite />
      </Suspense>
    </SiteLoadBoundary>
  </React.StrictMode>,
)
