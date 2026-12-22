import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { readFile, writeFile, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'

const temp = '.prerender-temp'
const routes = {
  home: ['dist/index.html', 'src/App.jsx'],
  about: ['dist/about/index.html', 'src/App.jsx'],
  'what-we-build': ['dist/what-we-build/index.html', 'src/App.jsx'],
  catalogue: ['dist/catalogue/index.html', 'src/App.jsx'],
  contact: ['dist/contact/index.html', 'src/App.jsx'],
  career: ['dist/career/index.html', 'src/components/CareerPage.jsx'],
  journey: ['dist/journey/index.html', 'src/components/JourneyPage.jsx'],
  impact: ['dist/impact/index.html', 'src/components/ImpactReportPage.jsx'],
}

// Embed small, real-photo previews in the first HTML response. Keep the normal
// responsive image request: it replaces the preview once the pixels arrive.
// Never include remote photos, or the original full-resolution artwork here.
async function imagePreviewStyles(content) {
  const sources = new Set([...content.matchAll(/<img\b[^>]*\ssrc="([^"]+)"/g)].map(match =>
    match[1].replaceAll('&amp;', '&').replaceAll('&#x27;', "'").replaceAll('&quot;', '"')
  ))
  const rules = []
  for (const src of sources) {
    if (!src.startsWith('/assets/')) continue
    try {
      const file = resolve('dist', '.' + decodeURIComponent(new URL(src, 'https://brutti.my').pathname))
      const image = sharp(file)
      const meta = await image.metadata()
      // Icons and transparent logos are tiny already and must retain their original alpha.
      if (meta.hasAlpha || meta.width < 140 || !meta.height) continue
      const hero = /brutti-hero-|career-impact-poster|our-journey-web/.test(src)
      const portfolio = src.includes('/what-we-build/thumbs/')
      // Text-heavy portfolio collages need a near-display-size thumbnail:
      // tiny 72px placeholders make labels illegible on refresh. Keep more
      // modest previews for the other images to bound the HTML payload.
      const preview = await image.rotate().resize({
        width: portfolio ? 320 : hero ? 224 : 96,
        height: portfolio ? 480 : hero ? 224 : 96,
        fit: 'inside',
        withoutEnlargement: true,
      }).webp({ quality: portfolio ? 66 : 54 }).toBuffer()
      const selector = JSON.stringify(src)
      const fit = portfolio || /collabolator brutti|impact-report|logo|selesaai/i.test(src) ? 'contain' : 'cover'
      rules.push('img[src=' + selector + '],video[poster=' + selector + ']{background-image:url(data:image/webp;base64,' +
        preview.toString('base64') + ')!important;background-repeat:no-repeat!important;background-size:' + fit + '!important;background-position:center!important}')
    } catch (error) {
      console.warn('[prerender] Preview skipped for ' + src + ': ' + error.message)
    }
  }
  return '<style id="brutti-image-previews">' + rules.join('\n') + '</style>'
}

try {
  // Build the same page components for server-side HTML generation. The
  // browser still receives the normal, independently split Vite bundles.
  await build({
    configFile: false,
    plugins: [react()],
    publicDir: false,
    build: { ssr: 'src/prerender.jsx', outDir: temp, emptyOutDir: true },
  })
  const { renderPage } = await import(pathToFileURL(resolve(temp, 'prerender.js')).href)
  const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'))

  for (const [route, [filename, entry]] of Object.entries(routes)) {
    let html = await readFile(filename, 'utf8')
    if (!html.includes('<!--BRUTTI_PRERENDER-->')) throw new Error('Missing prerender marker in ' + filename)
    const css = new Set()
    const modules = new Set()
    const seen = new Set()
    const collect = key => {
      if (seen.has(key)) return
      seen.add(key)
      const chunk = manifest[key]
      if (!chunk) throw new Error('Route chunk missing: ' + key)
      for (const dependency of chunk.imports || []) collect(dependency)
      for (const file of chunk.css || []) css.add(file)
      if (chunk.file.endsWith('.js')) modules.add(chunk.file)
    }
    collect(entry)
    const tags = [
      ...[...css].filter(file => !html.includes('/' + file)).map(file => '<link rel="stylesheet" crossorigin href="/' + file + '">'),
      ...[...modules].filter(file => !html.includes('/' + file)).map(file => '<link rel="modulepreload" crossorigin href="/' + file + '">'),
    ].join('\n')
    // Reveal SSR motion content without changing client-side scrolling or its
    // below-the-fold animations once React is interactive.
    const styles = '<style>#root[data-prerendered] [style^="opacity:0;"],#root[data-prerendered] [style="opacity:0"],#root[data-prerendered] [style*=";opacity:0;"],#root[data-prerendered] [style$=";opacity:0"]{opacity:1!important;transform:none!important;filter:none!important}#root[data-prerendered] [style*="clip-path:inset(100%"]{clip-path:none!important}</style>'
    const content = renderPage(route)
    const previews = await imagePreviewStyles(content)
    html = html.replace('</head>', tags + '\n' + styles + '\n' + previews + '\n</head>')
      .replace('<div id="root"><!--BRUTTI_PRERENDER--></div>', () => '<div id="root" data-prerendered="' + route + '">' + content + '</div>')
    await writeFile(filename, html)
    console.info('[prerender] ' + filename + ': ' + content.length + ' characters of page content')
  }
} finally {
  await rm(temp, { recursive: true, force: true })
}
