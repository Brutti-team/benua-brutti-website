import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Eye, Package, Pause, Play, X } from 'lucide-react'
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

function ProductPhoto({ product, onQuickView }) {
  const photo = coverPhoto(product)
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [photo?.url])
  return <div className="brutti-preview-photo">
    <a className="brutti-preview-photo-link" href={catalogUrl + '/product/' + encodeURIComponent(product.id)} aria-label={'View ' + product.name}>
      {photo && !failed
        ? <img src={photo.url} alt={product.name} loading="eager" fetchPriority="low" decoding="async" onError={() => setFailed(true)} />
        : <span className="brutti-preview-placeholder"><Package size={28} strokeWidth={1.2} /><span>Image unavailable</span></span>}
    </a>
    {onSale(product) && <span className="brutti-preview-sale">Sale</span>}
    <button type="button" className="brutti-preview-eye" aria-label={'Quick view ' + product.name} aria-haspopup="dialog" onClick={onQuickView}><Eye size={17} strokeWidth={1.7} /></button>
  </div>
}

// Same safe plain-text formatting convention as the public Catalog.
const materialMarkers = ['***', '**', '~~', '++', '==', '*']
function materialInline(text) {
  const nodes = []
  let buffer = ''
  let i = 0
  const flush = () => { if (buffer) { nodes.push(buffer); buffer = '' } }
  while (i < text.length) {
    const mark = materialMarkers.find(mark => {
      if (!text.startsWith(mark, i)) return false
      const from = i + mark.length
      if (from >= text.length || /\s/.test(text[from])) return false
      const end = text.indexOf(mark, from)
      return end > from && !/\s/.test(text[end - 1])
    })
    if (!mark) { buffer += text[i++]; continue }
    const from = i + mark.length
    const end = text.indexOf(mark, from)
    const children = materialInline(text.slice(from, end))
    flush()
    const key = mark + i
    if (mark === '***') nodes.push(<strong key={key}><em>{children}</em></strong>)
    else if (mark === '**') nodes.push(<strong key={key}>{children}</strong>)
    else if (mark === '*') nodes.push(<em key={key}>{children}</em>)
    else if (mark === '~~') nodes.push(<s key={key}>{children}</s>)
    else if (mark === '++') nodes.push(<u key={key}>{children}</u>)
    else nodes.push(...children)
    i = end + mark.length
  }
  flush()
  return nodes
}
function QuickMaterials({ value }) {
  const blocks = []
  for (const raw of value.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    const heading = line.match(/^##\s+(.+)$/)
    const bullet = line.match(/^(?:•|[-*])\s+(.*)$/)
    const number = line.match(/^\d{1,3}[.)]\s+(.*)$/)
    const style = heading ? 'heading' : bullet ? 'bullet' : number ? 'numbered' : 'plain'
    const item = (heading?.[1] ?? bullet?.[1] ?? number?.[1] ?? line).trim()
    if (!item) continue
    if (blocks[blocks.length - 1]?.style === style) blocks[blocks.length - 1].items.push(item)
    else blocks.push({ style, items: [item] })
  }
  const item = text => {
    const label = text.match(/^([^:\n]{2,28}):\s+(.+)$/)
    return label && !label[1].includes('*') ? <><strong>{label[1]}:</strong> {materialInline(label[2])}</> : materialInline(text)
  }
  return <div className="brutti-quick-material-content">{blocks.map((block, index) => {
    if (block.style === 'bullet' || block.style === 'numbered') {
      const List = block.style === 'bullet' ? 'ul' : 'ol'
      return <List key={index}>{block.items.map((line, i) => <li key={i}>{item(line)}</li>)}</List>
    }
    return block.items.map((line, i) => block.style === 'heading' ? <h4 key={index + '-' + i}>{item(line)}</h4> : <p key={index + '-' + i}>{item(line)}</p>)
  })}</div>
}
function quickPhotoStyle(photo) {
  const crop = photo?.crop || (photo?.id === '53a4e2d4-0faa-4964-9529-839c20de1c56' ? { x:50,y:58,zoom:1.15 } : null)
  if (!crop) return undefined
  const clamp = (value, min, max, fallback) => Number.isFinite(value) ? Math.min(max, Math.max(min,value)) : fallback
  const x = clamp(crop.x,0,100,50), y = clamp(crop.y,0,100,50), zoom = clamp(crop.zoom,1,2.5,1)
  return { objectPosition: x + '% ' + y + '%', transformOrigin: x + '% ' + y + '%', transform:'scale(' + zoom + ')' }
}

function QuickView({ product, category, onClose }) {
  const dialogRef = useRef(null)
  const [failed, setFailed] = useState(false)
  const photo = coverPhoto(product)

  // All public preview fields are already loaded with the cards. Open before paint.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    const previous = document.activeElement
    const body = document.body
    const overflow = body.style.overflow
    const paddingRight = body.style.paddingRight
    const scrollbar = Math.max(0, window.innerWidth - document.documentElement.clientWidth)
    if (scrollbar) body.style.paddingRight = (parseFloat(getComputedStyle(body).paddingRight) + scrollbar) + 'px'
    body.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
      body.style.overflow = overflow
      body.style.paddingRight = paddingRight
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true })
    }
  }, [])

  const details = product
  const description = typeof details?.description === 'string' ? details.description.trim() : ''
  const materials = typeof details?.materials === 'string' ? details.materials.trim() : ''
  const primary = []
  for (const row of Array.isArray(details?.specifications) ? details.specifications : []) {
    if (row?.kind === 'section') break
    if (row) primary.push(row)
  }
  const finishing = primary.find(row => !row.kind && typeof row.name === 'string' && row.name.trim().toLowerCase() === 'finishing' && !row.quantity && !row.description?.trim() && typeof row.value === 'string')?.value?.trim()

  return (
    <dialog ref={dialogRef} className="brutti-quick-view" aria-labelledby="brutti-quick-view-title"
      onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}>
      <div className="brutti-quick-panel">
        <div className="brutti-quick-photo">
          {photo && !failed ? <img src={photo.url} alt={photo.alt || product.name} style={quickPhotoStyle(photo)} onError={() => setFailed(true)} /> : <span className="brutti-preview-placeholder"><Package size={32} /><span>Image unavailable</span></span>}
        </div>
        <div className="brutti-quick-info">
          <button type="button" autoFocus className="brutti-quick-close" aria-label="Close quick view" onClick={onClose}><X size={20} /></button>
          <span className="brutti-quick-kicker">Quick view</span>
          <a className="brutti-quick-category" href={catalogUrl + "/category/" + encodeURIComponent(product.category_id)} style={{textDecoration:"inherit"}}>{category}</a>
          <h2 id="brutti-quick-view-title">{product.name}</h2>
          <span className="brutti-preview-availability" data-availability={product.availability}>{availabilityLabels[product.availability] || ''}</span>
          {description && <p className="brutti-quick-description">{description}</p>}
          {materials && <div className="brutti-quick-materials"><strong className="brutti-quick-section-label">Materials</strong><QuickMaterials value={materials} /></div>}
          {finishing && <div className="brutti-quick-materials"><strong className="brutti-quick-section-label">Finishing</strong><QuickMaterials value={finishing} /></div>}
          <div className="brutti-quick-price">
            <div className="brutti-quick-price-line">
              <div className="brutti-quick-current" data-enquiry={product.price == null}>
                {product.price != null && <span>Starting from</span>}
                <strong>{priceLabel(product)}</strong>
              </div>
              {onSale(product) && <><del>RM {money.format(Number(product.original_price))}</del><span className="brutti-quick-discount">{Math.round((1 - Number(product.price) / Number(product.original_price)) * 100)}% off</span></>}
            </div>
          </div>
          <a className="brutti-quick-details" href={catalogUrl + '/product/' + encodeURIComponent(product.id)}>View product details <ArrowRight size={17} /></a>
        </div>
      </div>
    </dialog>
  )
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
  const [quickProduct, setQuickProduct] = useState(null)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [tabVisible, setTabVisible] = useState(() => typeof document === 'undefined' || !document.hidden)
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
    if (!maxIndex || !isVisible || !tabVisible || hovered || focused || touching || paused || reducedMotion || quickProduct) return
    const timer = window.setTimeout(() => goTo(activeIndex + 1, true), 3000)
    return () => window.clearTimeout(timer)
  }, [activeIndex, maxIndex, isVisible, tabVisible, hovered, focused, touching, paused, reducedMotion, quickProduct])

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
          {products.map(product => <article className="brutti-preview-card" key={product.id}>
            <ProductPhoto product={product} onQuickView={() => setQuickProduct(product)} />
            <a className="brutti-preview-info" href={catalogUrl + '/product/' + encodeURIComponent(product.id)}>
              <div className="brutti-preview-meta">
                <span className="brutti-preview-category">{categoryNames[product.category_id] || 'Collection'}</span>
                <span className="brutti-preview-availability" data-availability={product.availability}>{availabilityLabels[product.availability] || ''}</span>
              </div>
              <div className="brutti-preview-product-heading">
                <h4>{product.name}</h4>
                <div className="brutti-preview-price">
                  {product.price != null && <span className="brutti-preview-price-label">Starting from</span>}
                  {onSale(product) && <del className="brutti-preview-original-price">RM {money.format(Number(product.original_price))}</del>}
                  <strong>{priceLabel(product)}</strong>
                </div>
              </div>
            </a>
          </article>)}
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
      {quickProduct && <QuickView key={quickProduct.id} product={quickProduct} category={categoryNames[quickProduct.category_id] || 'Collection'} onClose={() => setQuickProduct(null)} />}
    </div>
  )
}

// Replay on each new viewport entry without remounting the product carousel.
function useCollectionReplay(ref, enterAt = 0.3, exitAt = 0.15) {
  const [cycle, setCycle] = useState(0)
  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    let armed = true
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const ratio = entry.intersectionRatio
        if (!entry.isIntersecting || ratio <= exitAt) armed = true
        if (entry.isIntersecting && ratio >= enterAt && armed) {
          armed = false
          setCycle(value => value + 1)
        }
      }
    }, { threshold: [0, exitAt, enterAt, 1] })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, enterAt, exitAt])
  return cycle === 0 ? '' : cycle % 2 === 1 ? ' collection-replay-a' : ' collection-replay-b'
}

export default function CatalogueComingSoon({ includeTeasers = true }) {
  const titleRef = useRef(null)
  const previewRef = useRef(null)
  const titleReplay = useCollectionReplay(titleRef, 0.3, 0.15)
  const previewReplay = useCollectionReplay(previewRef, 0.25, 0.12)
  const [products, setProducts] = useState([])
  const [categoryNames, setCategoryNames] = useState({})
  const [state, setState] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  const [nearCatalog, setNearCatalog] = useState(false)
  useEffect(() => {
    if (!titleRef.current || !('IntersectionObserver' in window)) {
      setNearCatalog(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearCatalog(true)
        observer.disconnect()
      }
    }, { rootMargin: '900px 0px' })
    observer.observe(titleRef.current)
    // Start the live collection in the background even when the visitor has not scrolled.
    const timer = window.setTimeout(() => setNearCatalog(true), 1200)
    return () => { observer.disconnect(); window.clearTimeout(timer) }
  }, [])
  useEffect(() => {
    if (!nearCatalog) return
    const controller = new AbortController()
    let active = true
    const timer = window.setTimeout(() => controller.abort(), 12000)
    setState('loading')
    const url = new URL(apiUrl + '/rest/v1/products')
    url.search = new URLSearchParams({
      select: 'id,name,category_id,status,price,price_basis,original_price,availability,images,created_at,description,materials,specifications',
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
  }, [attempt, nearCatalog])

  return (
    <>
      <section className="catalogue-coming section-pad brutti-live-catalog" aria-labelledby="catalogue-coming-title">
        <div className="catalogue-coming__ambient catalogue-coming__ambient--one" aria-hidden="true" />
        <div className="catalogue-coming__ambient catalogue-coming__ambient--two" aria-hidden="true" />
        <div className="page-shell catalogue-coming__shell">
          <div ref={titleRef} className="catalogue-coming__intro">
            <p className="eyebrow catalogue-coming__eyebrow">Brutti Catalog</p>
            <h2 id="catalogue-coming-title" className={titleReplay.trim()}>Explore our <em>collection.</em></h2>
            <p className="catalogue-coming__lead">Discover thoughtfully crafted furniture from Brutti, designed for everyday living.</p>
          </div>
          <div ref={previewRef} className={'brutti-preview-wrap' + previewReplay}>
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
          /* Collection underline: a copper accent that draws again on re-entry. */
          .brutti-live-catalog #catalogue-coming-title em::after {
            display:block !important;
            content:'';
            position:absolute;
            left:2%;
            right:2%;
            bottom:-3px;
            height:2px;
            border-radius:999px;
            background:linear-gradient(90deg,#a8613c 0%,#c89470 76%,rgba(168,97,60,.45) 100%);
            transform-origin:left center;
            transform:scaleX(1);
            opacity:.88;
            animation:none !important;
            pointer-events:none;
          }
          @keyframes bruttiCollectionDraw {
            from { transform:scaleX(0); opacity:0; }
            to { transform:scaleX(1); opacity:.88; }
          }
          @keyframes bruttiCollectionReveal {
            from { opacity:0; translate:0 9px; }
            to { opacity:1; translate:0 0; }
          }
          /* Alternating keyframe names explicitly restart even after a rapid scroll. */
          @keyframes bruttiCollectionDrawAgain {
            from { transform:scaleX(0); opacity:0; }
            to { transform:scaleX(1); opacity:.88; }
          }
          @keyframes bruttiCollectionRevealAgain {
            from { opacity:0; translate:0 9px; }
            to { opacity:1; translate:0 0; }
          }
          @media (prefers-reduced-motion:no-preference) {
            .brutti-live-catalog .collection-replay-a { --collection-reveal:bruttiCollectionReveal; --collection-draw:bruttiCollectionDraw; }
            .brutti-live-catalog .collection-replay-b { --collection-reveal:bruttiCollectionRevealAgain; --collection-draw:bruttiCollectionDrawAgain; }
            .brutti-live-catalog #catalogue-coming-title:is(.collection-replay-a,.collection-replay-b) { animation:var(--collection-reveal) .52s cubic-bezier(.22,1,.36,1) both !important; }
            .brutti-live-catalog #catalogue-coming-title:is(.collection-replay-a,.collection-replay-b) em::after { animation:var(--collection-draw) .95s .16s cubic-bezier(.22,1,.36,1) both !important; }
            .brutti-live-catalog .brutti-preview-wrap:is(.collection-replay-a,.collection-replay-b) .brutti-preview-heading { animation:var(--collection-reveal) .4s ease-out both !important; }
            .brutti-live-catalog .brutti-preview-wrap:is(.collection-replay-a,.collection-replay-b) .brutti-preview-track > .brutti-preview-card { animation:var(--collection-reveal) .48s cubic-bezier(.22,1,.36,1) both !important; }
            .brutti-live-catalog .brutti-preview-wrap:is(.collection-replay-a,.collection-replay-b) .brutti-preview-track > .brutti-preview-card:nth-child(4n+2) { animation-delay:.055s !important; }
            .brutti-live-catalog .brutti-preview-wrap:is(.collection-replay-a,.collection-replay-b) .brutti-preview-track > .brutti-preview-card:nth-child(4n+3) { animation-delay:.11s !important; }
            .brutti-live-catalog .brutti-preview-wrap:is(.collection-replay-a,.collection-replay-b) .brutti-preview-track > .brutti-preview-card:nth-child(4n+4) { animation-delay:.165s !important; }
          }
          @media (prefers-reduced-motion:reduce) {
            .brutti-live-catalog #catalogue-coming-title em::after { transform:none !important; opacity:.88; }
          }
          @media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) {
            .brutti-live-catalog .brutti-preview-card .brutti-preview-eye { transition:background .22s,color .22s,translate .25s ease,box-shadow .25s ease; }
            .brutti-live-catalog .brutti-preview-card:hover .brutti-preview-eye { translate:0 -2px; box-shadow:0 5px 15px rgba(24,61,45,.22); }
            .brutti-live-catalog .brutti-preview-card:hover { box-shadow:0 13px 25px rgba(24,61,45,.15); }
          }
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
          .brutti-preview-card:hover { transform:translateY(-3px); box-shadow:0 12px 30px rgba(24,61,45,.12); }
          .brutti-preview-card:focus-visible,.brutti-preview-link:focus-visible { outline:2px solid #183d2d; outline-offset:3px; }
          .brutti-preview-photo { aspect-ratio:4/3; position:relative; overflow:hidden; background:#eae7df; }
          .brutti-preview-photo-link { display:block; width:100%; height:100%; }
          a.brutti-preview-info { text-decoration:none; color:inherit; }
          .brutti-preview-eye { cursor:pointer; padding:0; }
          .brutti-preview-eye:focus-visible,.brutti-preview-photo-link:focus-visible,a.brutti-preview-info:focus-visible { outline:2px solid #175747; outline-offset:-3px; }
          .brutti-preview-photo img { width:100%; height:100%; display:block; object-fit:cover; transition:transform .35s ease; }
          .brutti-preview-eye { position:absolute; right:9px; bottom:9px; width:33px; height:33px; display:grid; place-items:center; border-radius:11px; border:1px solid rgba(255,255,255,.85); background:rgba(250,251,247,.88); color:#315846; box-shadow:0 3px 12px rgba(24,61,45,.09); transition:background .22s,color .22s; }
          @media (hover:hover) { .brutti-preview-card:hover .brutti-preview-photo img { transform:scale(1.035); } .brutti-preview-card:hover .brutti-preview-eye { color:white; background:#183d2d; } }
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
          /* Match public Catalog quick-view final styling, isolated from site typography. */
          html body dialog.brutti-quick-view { box-sizing:border-box; position:fixed; inset:0; margin:auto; padding:0; width:min(920px,calc(100vw - 48px)) !important; max-width:none; max-height:calc(100dvh - 48px) !important; overflow:auto; scrollbar-width:none; border:0 !important; outline:0; border-radius:20px; background:linear-gradient(145deg,#fcfdfb,#eef4ef); color:#244634; box-shadow:0 28px 90px rgba(16,38,25,.24); font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
          .brutti-quick-view::-webkit-scrollbar { display:none; }
          .brutti-quick-view::backdrop { background:rgba(19,36,27,.46); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); }
          html body dialog.brutti-quick-view[open] { animation:none !important; transition:none !important; opacity:1 !important; transform:none !important; }
          html body dialog.brutti-quick-view::backdrop { animation:none !important; transition:none !important; }
          .brutti-quick-panel { position:relative; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); min-height:min(460px,calc(100dvh - 48px)); align-items:stretch; }
          .brutti-quick-photo { position:relative; min-height:0; min-width:0; overflow:hidden; background:#e5ede5; }
          html body .brutti-quick-view .brutti-quick-photo img { position:absolute; inset:0; width:100% !important; height:100% !important; max-width:none !important; max-height:none !important; object-fit:cover !important; display:block; border-radius:0 !important; filter:none; }
          .brutti-quick-info { box-sizing:border-box; position:static; display:flex; flex-direction:column; justify-content:flex-start; align-items:flex-start; gap:0; padding:32px 34px 30px; min-width:0; font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
          .brutti-quick-close { position:absolute; z-index:2; right:16px; top:16px; width:36px; height:36px; border-radius:50%; background:rgba(255,255,255,.76); border:0; display:grid; place-items:center; color:#365541; box-shadow:0 2px 12px rgba(25,48,32,.07); cursor:pointer; padding:0; }
          .brutti-quick-kicker { margin:0 42px 16px 0; color:#617c69; font:650 10px/1.4 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; text-transform:uppercase; letter-spacing:.14em; }
          .brutti-quick-category { color:#947456; font:600 12px/1.5 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; margin:0 0 6px; }
          html body dialog.brutti-quick-view .brutti-quick-info h2#brutti-quick-view-title { color:#244634 !important; font:650 27px/1.25 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif !important; letter-spacing:-.017em !important; margin:0 0 10px !important; padding:0 !important; overflow-wrap:anywhere; text-transform:none !important; }
          html body .brutti-quick-view .brutti-preview-availability { margin:0 0 12px; font:500 12px/1.5 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif !important; min-height:24px; padding:2px 0; gap:6px; }
          .brutti-quick-view .brutti-preview-availability[data-availability="made-to-order"] { color:#315d92; }
          .brutti-quick-description { margin:0 0 16px !important; color:#62756a; font:450 13px/1.6 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif !important; overflow-wrap:anywhere; }
          .brutti-quick-materials { box-sizing:border-box; width:100%; padding:14px 16px; border-radius:12px; background:rgba(225,237,227,.63); margin:0 0 16px; }
          .brutti-quick-section-label { display:block; color:#345541; margin-bottom:7px; font:650 13px/1.45 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
          .brutti-quick-material-content { color:#485d50; font:450 13px/1.6 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; overflow-wrap:anywhere; }
          html body .brutti-quick-material-content :is(p,li,h4) { font:inherit !important; color:inherit !important; margin:0 0 6px !important; white-space:normal; }
          .brutti-quick-material-content strong { color:#294c38; font-weight:700; }
          .brutti-quick-material-content :is(ul,ol) { margin:0 0 6px; padding-left:18px; list-style-position:outside; }
          .brutti-quick-material-content ul { list-style-type:disc; }
          .brutti-quick-material-content ol { list-style-type:decimal; }
          .brutti-quick-material-content li { display:list-item; }
          html body .brutti-quick-material-content > :last-child { margin-bottom:0 !important; }
          .brutti-quick-price { display:flex; flex-direction:column; gap:5px; width:100%; border-top:1px solid rgba(65,101,79,.13); padding-top:12px; margin-top:4px; }
          .brutti-quick-price-line { display:flex; align-items:baseline; flex-wrap:wrap; gap:7px; }
          .brutti-quick-current { display:flex; flex-direction:column; gap:3px; color:#244d38; }
          .brutti-quick-current > span { font:500 11px/1.5 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; color:#62796a; }
          .brutti-quick-current > strong { color:#244d38; font:650 22px/1.35 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif !important; letter-spacing:-.017em; font-variant-numeric:lining-nums tabular-nums; }
          .brutti-quick-current[data-enquiry="true"] > strong { font-size:17px !important; font-weight:600 !important; }
          .brutti-quick-price del { font-size:12px; color:#687970; }
          .brutti-quick-discount { color:#a13732; font-size:12px; font-weight:650; }
          .brutti-quick-details { box-sizing:border-box; width:100%; min-height:44px; display:flex; align-items:center; justify-content:space-between; margin-top:12px; padding:10px 16px; border-radius:10px; background:linear-gradient(125deg,rgba(255,255,255,.12),rgba(255,255,255,.025)),rgba(30,78,53,.88); border:1px solid rgba(62,113,84,.24); color:white !important; font:600 13px/1.4 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; text-decoration:none; box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 4px 12px rgba(30,70,48,.10); backdrop-filter:blur(14px) saturate(115%); transition:background .2s,box-shadow .2s; }
          .brutti-quick-details:hover { background:linear-gradient(125deg,rgba(255,255,255,.19),rgba(255,255,255,.06)),rgba(30,78,53,.94); }
          .brutti-quick-close:focus-visible,.brutti-quick-details:focus-visible { outline:2px solid #578c67; outline-offset:3px; }
          @media(max-width:700px) { html body dialog.brutti-quick-view { width:calc(100vw - 24px) !important; max-height:calc(100dvh - 24px) !important; border-radius:15px; } .brutti-quick-panel { grid-template-columns:minmax(0,1fr); min-height:0; } .brutti-quick-photo { height:clamp(220px,64vw,350px); } .brutti-quick-info { padding:24px; } html body dialog.brutti-quick-view .brutti-quick-info h2#brutti-quick-view-title { font-size:24px !important; } .brutti-quick-materials { margin-bottom:14px; padding:14px; } .brutti-quick-price { margin-top:0; } }
          @media(prefers-reduced-motion:reduce) { .brutti-quick-view[open] { animation:none; } .brutti-quick-details { transition:none; } }
          .brutti-preview-message { padding:24px; border:1px solid rgba(24,61,45,.12); border-radius:14px; color:#4b514c; font-size:14px; background:rgba(255,255,255,.6); }
          .brutti-preview-message button { background:none; color:#183d2d; border:0; padding:0; text-decoration:underline; font:inherit; cursor:pointer; }
          .brutti-preview-skeleton { color:#676e64 !important; font-size:12px; }
          @media(max-width:740px) { .brutti-preview-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; } .brutti-preview-card { border-radius:15px; } .brutti-preview-info { padding:11px 10px 13px; gap:11px; } .brutti-preview-product-heading { gap:6px; } .brutti-preview-product-heading h4 { font-size:12px; } .brutti-preview-price { padding-top:6px; } .brutti-preview-price strong { font-size:12px; } .brutti-preview-category,.brutti-preview-availability,.brutti-preview-price-label { font-size:9px; } .brutti-preview-eye { width:29px; height:29px; } .brutti-preview-link { padding:9px 11px; font-size:11px; } .brutti-preview-heading { gap:8px; margin-bottom:18px; } }
          @media(max-width:380px) { .brutti-preview-product-heading { grid-template-columns:1fr; } .brutti-preview-price { max-width:none; text-align:right; } }
          /* Larger, readable two-card collection preview on phones. */
          @media(max-width:740px) {
            .brutti-live-catalog .catalogue-coming__shell { width:calc(100% - 28px) !important; max-width:none; }
            .brutti-live-catalog .brutti-preview-wrap { width:100%; }
            .brutti-live-catalog .brutti-preview-card { border-radius:17px; }
            .brutti-live-catalog .brutti-preview-photo { aspect-ratio:1/1; }
            .brutti-live-catalog .brutti-preview-arrow { top:calc((100cqw - 10px) * .25 + 3px); width:36px; height:36px; }
            .brutti-live-catalog .brutti-preview-eye { width:36px; height:36px; }
            .brutti-live-catalog .brutti-preview-info { padding:12px 11px 14px; gap:10px; }
            .brutti-live-catalog .brutti-preview-meta { flex-wrap:wrap; justify-content:flex-start; gap:4px 8px; }
            .brutti-live-catalog .brutti-preview-category { max-width:100%; font-size:11px; }
            .brutti-live-catalog .brutti-preview-availability { font-size:11px; }
            .brutti-live-catalog .brutti-preview-product-heading { grid-template-columns:minmax(0,1fr); gap:8px; flex:1; }
            .brutti-live-catalog .brutti-preview-product-heading h4 { font-size:15px; line-height:1.3; }
            .brutti-live-catalog .brutti-preview-price { max-width:none; align-self:end; padding-top:8px; text-align:right; }
            .brutti-live-catalog .brutti-preview-price strong { font-size:15px; }
            .brutti-live-catalog .brutti-preview-price-label { font-size:11px; }
            .brutti-live-catalog .brutti-preview-heading h3 { font-size:17px; }
            .brutti-live-catalog .brutti-preview-link { min-height:40px; font-size:12px; padding:9px 12px; }
          }
          @media(max-width:360px) {
            .brutti-live-catalog .brutti-preview-heading { flex-wrap:wrap; }
          }
          /* Balanced desktop composition; retain the existing mobile and quick-view layout. */
          @media(min-width:901px) {
            .brutti-live-catalog .catalogue-coming__shell { width:min(1120px,calc(100% - 80px)) !important; }
            .brutti-live-catalog .catalogue-coming__intro,
            .brutti-live-catalog .brutti-preview-wrap { width:100%; max-width:1120px; }
            .brutti-live-catalog .catalogue-coming__intro h2 { font-size:clamp(42px,4vw,52px) !important; max-width:100% !important; }
            .brutti-live-catalog .catalogue-coming__lead { font-size:15px; }
            .brutti-live-catalog .brutti-preview-heading h3 { font-size:22px; }
            .brutti-live-catalog .brutti-preview-card .brutti-preview-info { padding:16px 14px 17px; gap:13px; }
            .brutti-live-catalog .brutti-preview-card .brutti-preview-product-heading h4,
            .brutti-live-catalog .brutti-preview-card .brutti-preview-price strong { font-size:15px; }
            .brutti-live-catalog .brutti-preview-card .brutti-preview-category,
            .brutti-live-catalog .brutti-preview-card .brutti-preview-availability,
            .brutti-live-catalog .brutti-preview-card .brutti-preview-price-label { font-size:11px; }
            .brutti-live-catalog .brutti-preview-card:hover { transform:none; }
          }
          @media(prefers-reduced-motion:reduce) { .brutti-preview-card,.brutti-preview-photo img,.brutti-preview-eye { transition:none; } .brutti-preview-card:hover,.brutti-preview-card:hover .brutti-preview-photo img { transform:none; } }
        `}</style>
      </section>
      {includeTeasers && <>
        <ImpactReportTeaser />
        <CareerTeaser />
      </>}
    </>
  )
}
