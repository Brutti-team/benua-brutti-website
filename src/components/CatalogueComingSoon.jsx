import { useEffect, useState } from 'react'
import { ArrowUpRight, Package } from 'lucide-react'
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
const priceLabel = p => p.price == null ? 'On enquiry' : (p.price_basis === 'starting-from' ? 'Starting from ' : '') + 'RM ' + money.format(Number(p.price))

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
  </div>
}

export default function CatalogueComingSoon() {
  const [products, setProducts] = useState([])
  const [state, setState] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const timer = window.setTimeout(() => controller.abort(), 12000)
    setState('loading')
    const url = new URL(apiUrl + '/rest/v1/products')
    url.search = new URLSearchParams({
      select: 'id,name,status,price,price_basis,original_price,availability,images,created_at',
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
        setProducts(rows.filter(p => p.status === 'published').sort((a,b) => priority(a)-priority(b)).slice(0,4))
        setState('ready')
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
            {state === 'ready' && products.length > 0 && <div className="brutti-preview-grid">
              {products.map(product => <a className="brutti-preview-card" key={product.id} href={catalogUrl + '/product/' + encodeURIComponent(product.id)}>
                <ProductPhoto product={product} />
                <div className="brutti-preview-info">
                  <div className="brutti-preview-product-heading"><h4>{product.name}</h4><ArrowUpRight size={16} aria-hidden="true" /></div>
                  <div className="brutti-preview-price">{priceLabel(product)}</div>
                  <span className="brutti-preview-availability">{availabilityLabels[product.availability] || ''}</span>
                </div>
              </a>)}
            </div>}
            {state === 'ready' && products.length === 0 && <p className="brutti-preview-message">Explore our catalog for the latest collection.</p>}
            {state === 'error' && <div className="brutti-preview-message" role="status">The collection could not be loaded right now. <button type="button" onClick={() => setAttempt(n => n + 1)}>Try again</button> or visit the full catalog.</div>}
          </div>
        </div>
        <style>{`
          .brutti-live-catalog .catalogue-coming__intro { width:min(100%, 960px); }
          .brutti-live-catalog .catalogue-coming__intro h2 em { animation:none !important; background:none !important; color:#a8613c !important; }
          .brutti-live-catalog .catalogue-coming__intro h2 em::after { display:none; }
          .brutti-preview-wrap { width:min(100%,960px); margin:0 auto; }
          .brutti-preview-heading { display:flex; align-items:center; justify-content:space-between; gap:16px; margin:0 0 16px; }
          .brutti-preview-heading h3 { margin:0; font-size:clamp(17px,2vw,23px); color:#183d2d; font-weight:600; letter-spacing:-.025em; }
          .brutti-preview-link { display:inline-flex; align-items:center; justify-content:center; gap:6px; border:1px solid #183d2d; border-radius:999px; padding:10px 15px; font-size:12px; font-weight:600; color:#fff !important; background:#183d2d; text-decoration:none; white-space:nowrap; }
          .brutti-preview-link:hover { background:#28543e; }
          .brutti-preview-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:14px; }
          .brutti-preview-card { min-width:0; display:flex; flex-direction:column; overflow:hidden; border-radius:15px; text-decoration:none; color:#192b22 !important; border:1px solid rgba(24,61,45,.10); background:rgba(255,255,255,.76); box-shadow:0 8px 24px rgba(24,61,45,.055); transition:transform .2s,box-shadow .2s; }
          a.brutti-preview-card:hover { transform:translateY(-3px); box-shadow:0 12px 30px rgba(24,61,45,.12); }
          .brutti-preview-card:focus-visible,.brutti-preview-link:focus-visible { outline:2px solid #183d2d; outline-offset:3px; }
          .brutti-preview-photo { aspect-ratio:4/3; position:relative; overflow:hidden; background:#eae7df; }
          .brutti-preview-photo img { width:100%; height:100%; display:block; object-fit:cover; }
          .brutti-preview-placeholder { display:flex; width:100%; height:100%; align-items:center; justify-content:center; flex-direction:column; gap:8px; color:#686e65; font-size:11px; }
          .brutti-preview-sale { position:absolute; top:9px; left:9px; color:#fff; background:#a44d3c; padding:5px 9px; border-radius:999px; font-size:10px; font-weight:650; }
          .brutti-preview-info { padding:13px; flex:1; display:flex; flex-direction:column; gap:5px; }
          .brutti-preview-product-heading { display:flex; align-items:flex-start; justify-content:space-between; gap:5px; }
          .brutti-preview-product-heading h4 { margin:0; font-family:inherit; color:#192b22; font-weight:650; font-size:15px; line-height:1.35; overflow-wrap:anywhere; }
          .brutti-preview-product-heading svg { flex-shrink:0; color:#315846; }
          .brutti-preview-price { color:#314b3d; font-size:12px; font-weight:600; line-height:1.4; }
          .brutti-preview-availability { color:#676e64; font-size:11px; margin-top:auto; }
          .brutti-preview-message { padding:24px; border:1px solid rgba(24,61,45,.12); border-radius:14px; color:#4b514c; font-size:14px; background:rgba(255,255,255,.6); }
          .brutti-preview-message button { background:none; color:#183d2d; border:0; padding:0; text-decoration:underline; font:inherit; cursor:pointer; }
          .brutti-preview-skeleton { color:#676e64 !important; font-size:12px; }
          @media(max-width:740px) { .brutti-preview-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; } .brutti-preview-info { padding:10px; } .brutti-preview-product-heading h4 { font-size:13px; } .brutti-preview-price { font-size:11px; } .brutti-preview-link { padding:9px 11px; font-size:11px; } .brutti-preview-heading { gap:8px; } }
          @media(prefers-reduced-motion:reduce) { .brutti-preview-card { transition:none; } a.brutti-preview-card:hover { transform:none; } }
        `}</style>
      </section>
      <ImpactReportTeaser />
      <CareerTeaser />
    </>
  )
}
