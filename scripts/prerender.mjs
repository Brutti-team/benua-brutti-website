import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { readFile, writeFile, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const temp = '.prerender-temp'
const routes = {
  home: ['dist/index.html', 'src/App.jsx'],
  career: ['dist/career/index.html', 'src/components/CareerPage.jsx'],
  journey: ['dist/journey/index.html', 'src/components/JourneyPage.jsx'],
  impact: ['dist/impact/index.html', 'src/components/ImpactReportPage.jsx'],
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
    html = html.replace('</head>', tags + '\n' + styles + '\n</head>')
      .replace('<div id="root"><!--BRUTTI_PRERENDER--></div>', () => '<div id="root" data-prerendered="' + route + '">' + content + '</div>')
    await writeFile(filename, html)
    console.info('[prerender] ' + filename + ': ' + content.length + ' characters of page content')
  }
} finally {
  await rm(temp, { recursive: true, force: true })
}
