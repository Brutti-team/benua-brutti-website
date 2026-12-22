import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import sharp from 'sharp'

const pages = [
  ['index.html', 'home', /class="hero__content page-shell"/],
  ['career/index.html', 'career', /Build your future/],
  ['journey/index.html', 'journey', /Built one chapter/],
  ['impact/index.html', 'impact', /Our impact,/],
]
for (const [file, route, heading] of pages) {
  test(route + ' displays real content before JavaScript', async () => {
    const html = await readFile('dist/' + file, 'utf8')
    assert.match(html, new RegExp('data-prerendered="' + route + '"'))
    assert.match(html, heading)
    assert.doesNotMatch(html, /BRUTTI_PRERENDER|<p[^>]*>Loading…<\/p>/)
    assert.match(html, /rel="modulepreload"/)
    for (const match of html.matchAll(/(?:href|src)="\/(assets\/[^"]+\.(?:js|css))"/g)) {
      await access('dist/' + match[1])
    }
    if (route === 'career') {
      assert.match(html, /src="\/assets\/career-impact-poster-clean.webp"/)
      await access('dist/assets/career-impact-clean.mp4')
      await access('dist/assets/career-impact-poster-clean.webp')
      assert.doesNotMatch(html, /<video\b/)
      assert.match(html, /href="\/assets\/career-[^"]+\.css"/)
    }
  })
}

test('static website photo sources and lightweight previews are present before scrolling', async () => {
  for (const [file] of pages) {
    const html = await readFile('dist/' + file, 'utf8')
    const preview = html.match(/<style id="brutti-image-previews">([\s\S]*?)<\/style>/)
    assert.ok(preview, file)
    assert.match(preview[1], /data:image\/webp;base64,/)
    assert.ok(gzipSync(html).length < (file === 'index.html' ? 300_000 : 90_000), 'Compressed initial HTML must stay small: ' + file)
    for (const [image] of html.matchAll(/<img\b[^>]*>/g)) {
      assert.match(image, /\ssrc="[^"]+"/, file + ': ' + image)
      assert.doesNotMatch(image, /loading="lazy"/, file)
      const source = image.match(/\ssrc="([^"]+)"/)[1].replaceAll('&amp;', '&')
      if (source.startsWith('/assets/')) {
        await access('dist' + decodeURIComponent(new URL(source, 'https://brutti.my').pathname))
      }
    }
  }
  const home = await readFile('dist/index.html', 'utf8')
  assert.equal((home.match(/<img[^>]+src="\/assets\/what-we-build\/thumbs\//g) || []).length, 11)
  assert.ok((home.match(/<img[^>]+src="\/assets\/collabolator brutti\/thumbs\//g) || []).length >= 30)
  assert.doesNotMatch(home, /data-defer-background/)
})

test('career email buttons prefill only recipient and subject', async () => {
  const html = await readFile('dist/career/index.html', 'utf8')
  const links = [...html.matchAll(/href="(https:\/\/mail\.google\.com\/mail\/\?[^"]+)"/g)]
    .map(([, href]) => new URL(href.replaceAll('&amp;', '&')))
  assert.ok(links.length >= 3, 'Expected Career email actions')
  for (const url of links) {
    assert.equal(url.searchParams.get('to'), 'hr@brutti.my')
    assert.match(url.searchParams.get('su'), /^Career Application - .+/)
    assert.deepEqual([...url.searchParams.keys()].sort(), ['fs', 'su', 'to', 'view'])
  }
})

test('portfolio cards have near-display-size embedded previews and responsive delivery', async () => {
  const html = await readFile('dist/index.html', 'utf8')
  const rules = [...html.matchAll(/img\[src="(\/assets\/what-we-build\/thumbs\/[^"]+)"\],video\[poster="[^"]+"\]\{background-image:url\(data:image\/webp;base64,([A-Za-z0-9+/=]+)\)/g)]
  assert.equal(rules.length, 11)
  for (const [, src, data] of rules) {
    const meta = await sharp(Buffer.from(data, 'base64')).metadata()
    assert.ok(meta.width >= 300 && meta.height >= 380, 'Portfolio preview too small: ' + src)
    assert.ok(data.length < 45_000, 'Portfolio preview too large: ' + src)
    assert.match(src, /-360\.webp$/)
    const image = await sharp('dist' + decodeURIComponent(src)).metadata()
    assert.equal(image.width, 360)
  }
})


const indexedLandingSections = [
  ['about', /id="about" class="vision-mission section-pad"/, /Karya <em>anak bangsa\.<\/em>/, 'AboutPage'],
  ['what-we-build', /id="what-we-build"/, /Built beyond <em>furniture\.<\/em>/, 'CollectionPage'],
  ['catalogue', /id="catalogue-coming-soon"/, /View full catalog/, 'CollectionPage'],
  ['contact', /id="contact" class="contact section-pad"/, /Chat with Brutti™ Sdn Bhd on WhatsApp/, 'ContactPage'],
]

test('indexed landing pages reuse the matching homepage section and shared navigation/footer', async () => {
  const home = await readFile('dist/index.html', 'utf8')
  for (const [slug, section, heading, schemaType] of indexedLandingSections) {
    const html = await readFile('dist/' + slug + '/index.html', 'utf8')
    const url = 'https://brutti.my/' + slug + '/'
    assert.match(home, section)
    assert.match(home, heading)
    assert.match(html, section)
    assert.match(html, heading)
    assert.ok(html.includes('data-prerendered="' + slug + '"'))
    assert.ok(html.includes('class="standalone-section"'))
    assert.ok(html.includes('rel="canonical" href="' + url + '"'))
    assert.match(html, /class="nav(?:\s[^"]*)?"/)
    assert.match(html, /class="footer"/)
    assert.match(html, /href="\/faq\/"/)
    assert.match(html, /rel="modulepreload"/)
    assert.doesNotMatch(html, /class="sp-nav|class="sp-hero|BRUTTI_PRERENDER|id="home" class="hero"|being prepared/)
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]))
    const graph = schemas.find(schema => Array.isArray(schema['@graph']))['@graph']
    assert.ok(graph.some(node => node['@type'] === schemaType && node.url === url && node['@id'] === url + '#webpage'), slug)
    assert.ok(!graph.some(node => node['@id'] === 'https://brutti.my/#webpage'), slug)
    assert.ok(schemas.some(schema => schema['@type'] === 'BreadcrumbList' && schema.itemListElement.at(-1).item === url), slug)
    for (const [otherSlug, otherSection] of indexedLandingSections) {
      if (otherSlug !== slug) assert.doesNotMatch(html, otherSection)
    }
    for (const match of html.matchAll(/(?:href|src)="\/(assets\/[^"]+\.(?:js|css))"/g)) await access('dist/' + match[1])
    for (const [image] of html.matchAll(/<img\b[^>]*>/g)) {
      assert.match(image, /\ssrc="[^"]+"/)
      assert.doesNotMatch(image, /loading="lazy"/)
      const source = image.match(/\ssrc="([^"]+)"/)[1].replaceAll('&amp;', '&')
      if (source.startsWith('/assets/')) await access('dist' + decodeURIComponent(new URL(source, url).pathname))
    }
    assert.ok(gzipSync(html).length < (slug === 'what-we-build' ? 300_000 : 100_000), slug + ' initial HTML is too large')
  }
  const catalogue = await readFile('dist/catalogue/index.html', 'utf8')
  assert.match(catalogue, /href="https:\/\/catalog\.brutti\.my"/)
  assert.doesNotMatch(catalogue, /class="career-teaser|id="impact-report"/)
  const contact = await readFile('dist/contact/index.html', 'utf8')
  assert.match(contact, /https:\/\/wa\.me\/601136043432/)
  assert.match(contact, /to=hi@brutti\.my/)
  assert.match(contact, /to=hr@brutti\.my/)
  assert.equal((contact.match(/class="location-card__map-link"/g) || []).length, 2)
})
