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
      assert.match(html, /poster="\/assets\/career-impact-poster.webp"/)
      assert.doesNotMatch(html, /<video[^>]*\ssrc=/)
      assert.match(html, /href="\/assets\/career-[^"]+\.css"/)
    }
  })
}
