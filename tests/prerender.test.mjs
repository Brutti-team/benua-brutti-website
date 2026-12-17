import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'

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
      assert.match(html, /src="\/assets\/career-impact-poster.webp"/)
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
    assert.ok(preview[1].length < 120_000, 'Preview CSS must stay small: ' + file)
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
