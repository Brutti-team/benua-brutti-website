import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Eye, Package, Pause, Play } from 'lucide-react'
import ImpactReportTeaser from './ImpactReportTeaser.jsx'
import CareerTeaser from './CareerTeaser.jsx'
import '../catalogue-coming-clean.css'
import '../catalogue-coming-g-fix.css'

const catalogUrl = 'https://catalog.brutti.my'
const apiUrl = 'https://lgdjoxafleqnbomtfzqt.supabase.co'
const publicKey = "sb_publishable_E5-tPfhYUXJ4pLVIv-oKQQ_T4T2J-VR"
const availabilityLabels = { available: 'Ready stock', 'made-to-order': 'Pre-order', unavailable: 'Unavailable' }
const money = new Intl.NumberFormat('en-MY', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
const onSale = p => p.price != null && p.original_price != null && Number(p.original_price) > Number(p.price)
const priority = p => onSale(p) ? 0 : p.availability === 'available' ? 1 : 2
const priceLabel = p => p.price == null ? 'On enquiry' : 'RM ' + money.format(Number(p.price))

function coverPhoto(product) {
  const photo = Array.isArray(product.images) ? product.images.find(image => {
    try { return new URL(image.url).protocol === 'https:' } catch { return false }
  }) : null
  return photo || null
}

function ProductPhoto({ product }) {
  const photo = coverPhoto(product)
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [photo?.url])
  return <div className="brutti-preview-photo">
    {photo && !failed
      ? <img src={photo.url} alt={product.name} loading="lazy" decoding="async" onError={() => setFailed(true)} />
      : <span className="brutti-preview-placeholder"><Package size={28} strokeWidth={1.2} /><span>Image unavailable</span></span>}
    {onSale(product) && <span className="brutti-preview-sale">Sale</span>}
    <span className="brutti-preview-eye" aria-hidden="true"><Eye size={17} strokeWidth={1.7} /></span>
  </div>
}

function ProductCarousel({ products, categoryNames }) {
  const trackRef = useRef(null)
  const carouselRef = useRef(null)
  const [visibleCount, setVisibleCount] = useState(4)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [touching, setTouching] = useState(false)
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [tabVisible, setTabVisible] = useState(() => !document.hidden)
  const maxIndex = Math.max(0, products.length - visibleCount)

  const stepWidth = () => {
    const track = trackRef.current
    const first = track?.children[0]
    const second = track?.children[1]
    return first && second ? second.offsetLeft - first.offsetLeft : 0
  }

  const updateIndex = () => {
    const track = trackRef.current
    const step = stepWidth()
    if (track && step > 0) setActiveIndex(Math.min(maxIndex, Math.max(0, Math.round(track.scrollLeft / step))))
  }

  const goTo = (index, wrap = false) => {
    const track = trackRef.current
    if (!track || maxIndex === 0) return
    const target = index < 0 ? maxIndex : index > maxIndex ? 0 : index
    const step = stepWidth()
    if (!step) return
    track.scrollTo({ left: target * step, behavior: reducedMotion || (wrap && (index < 0 || index > maxIndex)) ? 'instant' : 'smooth' })
  }

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const syncSize = () => {
      const count = window.matchMedia('(max-width:740px)').matches ? 2 : 4
      const last = Math.max(0, products.length - count)
      setVisibleCount(count)
      const step = stepWidth()
      setActiveIndex(step ? Math.min(last, Math.max(0, Math.round(track.scrollLeft / step))) : 0)
    }
    syncSize()
    const observer = new ResizeObserver(syncSize)
    observer.observe(track)
    window.addEventListener('resize', syncSize)
    return () => { observer.disconnect(); window.removeEventListener('resize', syncSize) }
  }, [products.length])

  useEffect(() => {
    const carousel = carouselRef.current
    if (!carousel) return
    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), { threshold: 0.2 })
    observer.observe(carousel)
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotion = () => setReducedMotion(media.matches)
    const syncTab = () => setTabVisible(!document.hidden)
    syncMotion()
    media.addEventListener('change', syncMotion)
    document.addEventListener('visibilitychange', syncTab)
    return () => {
      observer.disconnect()
      media.removeEventListener('change', syncMotion)
      document.removeEventListener('visibilitychange', syncTab)
    }
  }, [])

  useEffect(() => {
    if (!maxIndex || !isVisible || !tabVisible || hovered || focused || touching || paused || reducedMotion) return
    const timer = window.setTimeout(() => goTo(activeIndex + 1, true), 2300)
    return () => window.clearTimeout(timer)
  }, [activeIndex, maxIndex, isVisible, tabVisible, hovered, focused, touching, paused, reducedMotion])

  return (
    <div
      ref={carouselRef}
      className="brutti-preview-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Furniture collection"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}
      onTouchStart={() => setTouching(true)}
      onTouchEnd={() => setTouching(false)}
      onTouchCancel={() => setTouching(false)}
    >
      <div className="brutti-preview-carousel-stage">
        <div className="brutti-preview-track" ref={trackRef} onScroll={updateIndex}>
          {products.map(product => <a className="brutti-preview-card" key={product.id} href={catalogUrl + '/product/' + encodeURIComponent(product.id)}>
            <ProductPhoto product={product} />
            <div className="brutti-preview-info">
              <div className="brutti-preview-meta">
                <span className="brutti-preview-category">{categoryNames[product.category_id] || 'Collection'}</span>
                <span className="brutti-preview-availability" data-availability={product.availability}>{availabilityLabels[product.availability] || ''}</span>
              </div>
              <div className="brutti-preview-product-heading">
                <h4>{product.name}</h4>
                <div className="brutti-preview-price">
                  {product.price != null && product.price_basis === 'starting-from' && <span className="brutti-preview-price-label">Starting from</span>}
                  {onSale(product) && <del className="brutti-preview-original-price">RM {money.format(Number(product.original_price))}</del>}
                  <strong>{priceLabel(product)}</strong>
                </div>
              </div>
            </div>
          </a>)}
        </div>
        {maxIndex > 0 && <>
          <button type="button" className="brutti-preview-arrow brutti-preview-arrow--prev" aria-label="Previous products" onClick={() => goTo(activeIndex - 1, true)}><ChevronLeft size={19} /></button>
          <button type="button" className="brutti-preview-arrow brutti-preview-arrow--next" aria-label="Next products" onClick={() => goTo(activeIndex + 1, true)}><ChevronRight size={19} /></button>
        </>}
      </div>
      {maxIndex > 0 && <div className="brutti-preview-pagination" role="group" aria-label="Collection slides">
        {Array.from({ length: maxIndex + 1 }, (_, index) => <button
          type="button"
          key={index}
          className="brutti-preview-dot"
          aria-label={'Show products starting at ' + (index + 1)}
          aria-current={activeIndex === index ? 'true' : undefined}
          onClick={() => goTo(index)}
        ><span /></button>)}
        {!reducedMotion && <button type="button" className="brutti-preview-pause" aria-label={paused ? 'Resume auto-slide' : 'Pause auto-slide'} onClick={() => setPaused(value => !value)}>{paused ? <Play size={13} /> : <Pause size={13} />}</button>}
      </div>}
    </div>
  )
}

export default function CatalogueComingSoon() {
  const [products, setProducts] = useState([])
  const [categoryNames, setCategoryNames] = useState({})
  const [state, setState] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const timer = window.setTimeout(() => controller.abort(), 12000)
    setState('loading')
    const url = new URL(apiUrl + '/rest/v1/products')
    url.search = new URLSearchParams({
      select: 'id,name,category_id,status,price,price_basis,original_price,availability,images,created_at',
      status: 'eq.published',
      order: 'created_at.desc'
    }).toString()
    fetch(url, { headers: { apikey: publicKey }, credentials: 'omit', cache: 'no-store', signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Catalog request failed: HTTP ' + response.status)
        return response.json()
      })
      .then(rows => {
        if (!Array.isArray(rows)) throw new Error('Unexpected catalog response')
        if (!active) return
        setProducts(rows.filter(p => p.status === 'published').sort((a,b) => priority(a)-priority(b)).slice(0,12))
        setState('ready')
        // Category labels are optional metadata; never block the product cards.
        const categoryUrl = new URL(apiUrl + '/rest/v1/categories')
        categoryUrl.search = new URLSearchParams({ select: 'id,name' }).toString()
        return fetch(categoryUrl, { headers: { apikey: publicKey }, credentials: 'omit', signal: controller.signal })
          .then(response => response.ok ? response.json() : [])
          .then(categories => {
            if (active && Array.isArray(categories)) {
              setCategoryNames(Object.fromEntries(categories.map(category => [category.id, category.name])))
            }
          })
          .catch(error => {
            if (active && error.name !== 'AbortError') console.warn('Brutti preview categories:', error.message)
          })
      })
      .catch(error => {
        if (!active) return
        console.warn('Brutti public catalog preview:', error.message)
        setProducts([])
        setState('error')
      })
      .finally(() => window.clearTimeout(timer))
    return () => { active = false; controller.abort(); window.clearTimeout(timer) }
  }, [attempt])

  return (
    <>
      <section className="catalogue-coming section-pad brutti-live-catalog" aria-labelledby="catalogue-coming-title">
        <div className="catalogue-coming__ambient catalogue-coming__ambient--one" aria-hidden="true" />
        <div className="catalogue-coming__ambient catalogue-coming__ambient--two" aria-hidden="true" />
        <div className="page-shell catalogue-coming__shell">
          <div className="catalogue-coming__intro">
            <p className="eyebrow catalogue-coming__eyebrow">Brutti Catalog</p>
            <h2 id="catalogue-coming-title">Explore our <em>collection.</em></h2>
            <p className="catalogue-coming__lead">Discover thoughtfully crafted furniture from Benua Brutti, designed for everyday living.</p>
          </div>
          <div className="brutti-preview-wrap">
            <div className="brutti-preview-heading">
              <h3>Discover our furniture</h3>
              <a className="brutti-preview-link" href={catalogUrl}>View full catalog <ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
            {state === 'loading' && <div className="brutti-preview-grid" role="status" aria-label="Loading furniture collection">
              {[0,1,2,3].map(i => <div key={i} className="brutti-preview-card brutti-preview-skeleton"><div className="brutti-preview-photo" /><div className="brutti-preview-info"><span>Loading…</span></div></div>)}
            </div>}
            {state === 'ready' && products.length > 0 && <ProductCarousel products={products} categoryNames={categoryNames} />}
            {state === 'ready' && products.length === 0 && <p className="brutti-preview-message">Explore our catalog for the latest collection.</p>}
            {state === 'error' && <div className="brutti-preview-message" role="status">The collection could not be loaded right now. <button type="button" onClick={() => setAttempt(n => n + 1)}>Try again</button> or visit the full catalog.</div>}
          </div>
        </div>
        <style>{`
          .brutti-live-catalog .catalogue-coming__intro { width:min(100%, 960px); margin-bottom:12px; }
          @media(min-width:741px) { .brutti-live-catalog .catalogue-coming__intro .catalogue-coming__lead { max-width:100%; } }
          .brutti-live-catalog .catalogue-coming__intro h2 em { animation:none !important; background:none !important; color:#a8613c !important; }
          .brutti-live-catalog .catalogue-coming__intro h2 em::after { display:none; }
          .brutti-preview-wrap { width:min(100%,960px); margin:0 auto; }
          .brutti-preview-heading { display:flex; align-items:center; justify-content:space-between; gap:16px; margin:0 0 22px; }
          .brutti-preview-heading h3 { margin:0; font-size:clamp(17px,2vw,23px); color:#183d2d; font-weight:600; letter-spacing:-.025em; }
          .brutti-preview-link { display:inline-flex; align-items:center; justify-content:center; gap:6px; border:1px solid rgba(23,87,71,.7); border-radius:999px; padding:10px 15px; font-size:12px; font-weight:600; color:#fff !important; background:linear-gradient(145deg,#32745c 0%,#175747 52%,#123e30 100%); box-shadow:inset 0 1px 0 rgba(255,255,255,.26),0 5px 14px rgba(24,61,45,.20); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); text-decoration:none; white-space:nowrap; transition:background .22s ease,border-color .22s ease,box-shadow .22s ease,transform .22s ease; }
          .brutti-preview-link:hover { background:linear-gradient(145deg,#43876c 0%,#22644e 52%,#175747 100%); border-color:rgba(23,87,71,.85); box-shadow:inset 0 1px 0 rgba(255,255,255,.32),0 8px 20px rgba(24,61,45,.24); transform:translateY(-1px); }
          .brutti-preview-link svg { transition:transform .22s ease; }
          .brutti-preview-link:hover svg { transform:translate(2px,-2px); }
          @media(prefers-reduced-motion:reduce) { .brutti-preview-link,.brutti-preview-link svg { transition:none; } .brutti-preview-link:hover,.brutti-preview-link:hover svg { transform:none; } }
          .brutti-preview-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:14px; }
          .brutti-preview-carousel { position:relative; container-type:inline-size; }
          .brutti-preview-carousel-stage { position:relative; }
          .brutti-preview-track { position:relative; display:flex; gap:14px; overflow-x:auto; overflow-y:hidden; scroll-snap-type:x mandatory; scrollbar-width:none; overscroll-behavior-x:contain; padding:3px 0 14px; margin-top:-3px; }
          .brutti-preview-track::-webkit-scrollbar { display:none; }
          .brutti-preview-track > .brutti-preview-card { flex:0 0 calc((100% - 42px) / 4); scroll-snap-align:start; }
          .brutti-preview-arrow { position:absolute; z-index:3; top:calc((100cqw - 42px) * .09375 + 3px); transform:translateY(-50%); width:38px; height:38px; display:grid; place-items:center; border:1px solid rgba(255,255,255,.9); border-radius:50%; background:rgba(251,252,248,.93); color:#175747; box-shadow:0 4px 14px rgba(24,61,45,.17); cursor:pointer; padding:0; transition:background .2s,color .2s; }
          .brutti-preview-arrow--prev { left:10px; }
          .brutti-preview-arrow--next { right:10px; }
          .brutti-preview-arrow:hover { background:#175747; color:#fff; }
          .brutti-preview-pagination { display:flex; align-items:center; justify-content:center; gap:1px; margin-top:1px; }
          .brutti-preview-dot,.brutti-preview-pause { display:grid; place-items:center; padding:0; height:26px; min-width:19px; border:0; background:transparent; color:#476357; cursor:pointer; }
          .brutti-preview-dot span { display:block; width:6px; height:6px; border-radius:999px; background:#b7c3b8; transition:width .2s,background .2s; }
          .brutti-preview-dot[aria-current="true"] span { width:17px; background:#175747; }
          .brutti-preview-dot[aria-current="true"] { min-width:25px; }
          .brutti-preview-pause { margin-left:5px; width:26px; border-radius:50%; }
          .brutti-preview-arrow:focus-visible,.brutti-preview-dot:focus-visible,.brutti-preview-pause:focus-visible { outline:2px solid #175747; outline-offset:2px; }
          @media(max-width:740px) { .brutti-preview-track { gap:10px; } .brutti-preview-track > .brutti-preview-card { flex-basis:calc((100% - 10px) / 2); } .brutti-preview-arrow { top:calc((100cqw - 10px) * .1875 + 3px); width:31px; height:31px; } .brutti-preview-arrow--prev { left:6px; } .brutti-preview-arrow--next { right:6px; } .brutti-preview-dot { min-width:16px; } }
          .brutti-preview-card { min-width:0; display:flex; flex-direction:column; overflow:hidden; border-radius:20px; text-decoration:none; color:#183d2d !important; border:1px solid rgba(255,255,255,.88); background:linear-gradient(145deg,rgba(255,255,255,.94),rgba(239,244,235,.88)); box-shadow:0 10px 26px rgba(24,61,45,.065); transition:transform .22s ease,box-shadow .22s ease; }
          a.brutti-preview-card:hover { transform:translateY(-3px); box-shadow:0 12px 30px rgba(24,61,45,.12); }
          .brutti-preview-card:focus-visible,.brutti-preview-link:focus-visible { outline:2px solid #183d2d; outline-offset:3px; }
          .brutti-preview-photo { aspect-ratio:4/3; position:relative; overflow:hidden; background:#eae7df; }
          .brutti-preview-photo img { width:100%; height:100%; display:block; object-fit:cover; transition:transform .35s ease; }
          .brutti-preview-eye { position:absolute; right:9px; bottom:9px; width:33px; height:33px; display:grid; place-items:center; border-radius:11px; border:1px solid rgba(255,255,255,.85); background:rgba(250,251,247,.88); color:#315846; box-shadow:0 3px 12px rgba(24,61,45,.09); transition:background .22s,color .22s; }
          @media (hover:hover) { a.brutti-preview-card:hover .brutti-preview-photo img { transform:scale(1.035); } a.brutti-preview-card:hover .brutti-preview-eye { color:white; background:#183d2d; } }
          .brutti-preview-placeholder { display:flex; width:100%; height:100%; align-items:center; justify-content:center; flex-direction:column; gap:8px; color:#686e65; font-size:11px; }
          .brutti-preview-sale { position:absolute; top:9px; left:9px; color:#fff; background:#a44d3c; padding:5px 9px; border-radius:999px; font-size:10px; font-weight:650; }
          .brutti-preview-info { padding:16px 14px 17px; flex:1; display:flex; flex-direction:column; gap:16px; }
          .brutti-preview-meta { display:flex; align-items:center; justify-content:space-between; gap:7px; min-width:0; }
          .brutti-preview-category { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:#8a7765; font-size:10px; font-weight:600; }
          .brutti-preview-availability { flex:0 0 auto; display:inline-flex; align-items:center; gap:5px; color:#68746d; font-size:10px; font-weight:650; white-space:nowrap; }
          .brutti-preview-availability::before { content:''; width:7px; height:7px; border-radius:50%; background:currentColor; }
          .brutti-preview-availability:empty { display:none; }
          .brutti-preview-availability[data-availability="made-to-order"] { color:#3974a1; }
          .brutti-preview-availability[data-availability="available"] { color:#28764f; }
          .brutti-preview-availability[data-availability="unavailable"] { color:#996158; }
          .brutti-preview-product-heading { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:start; gap:10px; }
          .brutti-preview-product-heading h4 { margin:0; font-family:inherit; color:#244638; font-weight:700; font-size:14px; line-height:1.38; overflow-wrap:anywhere; }
          .brutti-preview-price { max-width:110px; border-top:1px solid rgba(36,70,56,.14); padding-top:8px; color:#244638; text-align:right; display:flex; flex-direction:column; gap:3px; line-height:1.3; }
          .brutti-preview-price-label { color:#728078; font-size:10px; font-weight:550; white-space:nowrap; }
          .brutti-preview-price strong { color:#244638; font-size:14px; font-weight:750; overflow-wrap:anywhere; }
          .brutti-preview-original-price { color:#8a7765; font-size:10px; }
          .brutti-preview-message { padding:24px; border:1px solid rgba(24,61,45,.12); border-radius:14px; color:#4b514c; font-size:14px; background:rgba(255,255,255,.6); }
          .brutti-preview-message button { background:none; color:#183d2d; border:0; padding:0; text-decoration:underline; font:inherit; cursor:pointer; }
          .brutti-preview-skeleton { color:#676e64 !important; font-size:12px; }
          @media(max-width:740px) { .brutti-preview-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; } .brutti-preview-card { border-radius:15px; } .brutti-preview-info { padding:11px 10px 13px; gap:11px; } .brutti-preview-product-heading { gap:6px; } .brutti-preview-product-heading h4 { font-size:12px; } .brutti-preview-price { padding-top:6px; } .brutti-preview-price strong { font-size:12px; } .brutti-preview-category,.brutti-preview-availability,.brutti-preview-price-label { font-size:9px; } .brutti-preview-eye { width:29px; height:29px; } .brutti-preview-link { padding:9px 11px; font-size:11px; } .brutti-preview-heading { gap:8px; margin-bottom:18px; } }
          @media(max-width:380px) { .brutti-preview-product-heading { grid-template-columns:1fr; } .brutti-preview-price { max-width:none; text-align:right; } }
          @media(prefers-reduced-motion:reduce) { .brutti-preview-card,.brutti-preview-photo img,.brutti-preview-eye { transition:none; } a.brutti-preview-card:hover,a.brutti-preview-card:hover .brutti-preview-photo img { transform:none; } }
        `}</style>
      </section>
      <ImpactReportTeaser />
      <CareerTeaser />
    </>
  )
}
