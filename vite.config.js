import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdir, readFile, writeFile, readdir, copyFile } from 'node:fs/promises'
import sharp from 'sharp'
import { join } from 'node:path'

const sitePages = [
  ['About Brutti', '/about/'],
  ['Our Journey', '/journey/'],
  ['What We Build', '/what-we-build/'],
  ['Impact Report', '/impact/'],
  ['Career', '/career/'],
  ['Catalogue', '/catalogue/'],
  ['Contact', '/contact/'],
  ['Project portfolio', '/projects/'],
  ['FAQ', '/faq/'],
]

function bruttiStructuredData() {
  return {
    name: 'brutti-structured-data',
    transformIndexHtml(html) {
      const structuredData = {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Brutti™',
        alternateName: 'Brutti™ Sdn Bhd',
        url: 'https://brutti.my/',
        hasPart: sitePages.map(([name, path]) => ({
          '@type': 'WebPage',
          name,
          url: `https://brutti.my${path}`,
        })),
        mainEntity: {
          '@type': 'ItemList',
          name: 'Brutti main pages',
          itemListElement: sitePages.map(([name, path], index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name,
            url: `https://brutti.my${path}`,
          })),
        },
      }

      const cleanedHtml = html
        .replace(/\s*<link rel="icon"[^>]*>\s*/gi, '\n')
        .replace(/\s*<link rel="shortcut icon"[^>]*>\s*/gi, '\n')
        .replace(/\s*<link rel="apple-touch-icon"[^>]*>\s*/gi, '\n')

      return {
        html: cleanedHtml,
        tags: [
          {
            tag: 'link',
            attrs: { rel: 'stylesheet', href: '/collaborators-mobile-lightbox-fix.css?v=20260917-2' },
            injectTo: 'head',
          },
          {
            tag: 'link',
            attrs: {
              rel: 'icon',
              type: 'image/svg+xml',
              sizes: 'any',
              href: '/favicon.svg?v=20261008',
            },
            injectTo: 'head',
          },
          {
            tag: 'link',
            attrs: {
              rel: 'apple-touch-icon',
              href: '/assets/logo%20brutti.jpg?favicon=actual-logo-20260917-7',
            },
            injectTo: 'head',
          },
          {
            tag: 'script',
            attrs: { type: 'application/ld+json' },
            children: JSON.stringify(structuredData),
            injectTo: 'head',
          },
        ],
      }
    },
  }
}


/*
 * Give each React-driven public page its own index.html in dist.
 * Google can then read a distinct title, description and canonical URL
 * without relying on JavaScript navigation. The same app bundle and
 * existing page layout are used for all of them.
 */
const appPages = [
  {
    slug: "about",
    title: "About Brutti | Brutti™ Sdn Bhd",
    description: "Discover Brutti’s vision, mission and values as a Sabah-based custom furniture maker, creating functional pieces from recovered materials.",
    name: "About Brutti",
    schemaType: "AboutPage",
  },
  {
    slug: "what-we-build",
    title: "What We Build | Brutti™ Sdn Bhd",
    description: "Explore Brutti’s furniture, signage, commercial builds, creative work and digital products in Kota Kinabalu, Sabah.",
    name: "What We Build",
    schemaType: "CollectionPage",
  },
  {
    slug: "catalogue",
    title: "Brutti Catalogue | Custom Furniture in Sabah",
    description: "Explore Brutti’s live collection of thoughtfully crafted furniture, browse products and visit the full Brutti catalogue.",
    name: "Catalogue",
    schemaType: "CollectionPage",
  },
  {
    slug: "contact",
    title: "Contact Brutti | Brutti™ Sdn Bhd",
    description: "Contact Brutti in Kota Kinabalu, Sabah, via WhatsApp or email, and find directions to our KKIP workshop and shared showroom.",
    name: "Contact Brutti",
    schemaType: "ContactPage",
  },
  {
    slug: 'journey',
    title: 'Our Journey | Brutti™ Sdn Bhd',
    description: 'Follow the story of Brutti™ Sdn Bhd, from a backyard DIY idea in Sabah to a team creating custom furniture and giving pallet wood a second life.',
    name: 'Our Journey',
  },
  {
    slug: 'impact',
    title: 'Impact Report 2026 | Brutti™ Sdn Bhd',
    description: 'Explore the Brutti™ Sdn Bhd Impact Report 2026, featuring our work, people and progress in giving recovered pallet wood a second life in Sabah.',
    name: 'Impact Report',
  },
  {
    slug: 'career',
    title: 'Careers at Brutti | Jobs & Internship in Sabah',
    description: 'Explore career and internship opportunities at Brutti™ Sdn Bhd in Kota Kinabalu, Sabah, including workshop, production, artisan and operator roles.',
    name: 'Career',
  },
]

function bruttiAppPageSeo() {
  return {
    name: 'brutti-app-page-seo',
    apply: 'build',
    async closeBundle() {
      const distDir = join(process.cwd(), 'dist')
      const template = await readFile(join(distDir, 'index.html'), 'utf8')

      for (const page of appPages) {
        const url = `https://brutti.my/${page.slug}/`
        const replace = (html, pattern, replacement) => {
          if (!pattern.test(html)) throw new Error(`Missing SEO tag for ${page.slug}: ${pattern}`)
          return html.replace(pattern, replacement)
        }

        let html = template
        html = replace(html, /<title>[\s\S]*?<\/title>/i, `<title>${page.title}</title>`)
        html = replace(html, /<meta name="description" content="[^"]*"\s*\/>/i,
          `<meta name="description" content="${page.description}" />`)
        html = replace(html, /<link rel="canonical" href="[^"]*"\s*\/>/i,
          `<link rel="canonical" href="${url}" />`)
        html = replace(html, /<meta property="og:title" content="[^"]*"\s*\/>/i,
          `<meta property="og:title" content="${page.title}" />`)
        html = replace(html, /<meta property="og:description" content="[^"]*"\s*\/>/i,
          `<meta property="og:description" content="${page.description}" />`)
        html = replace(html, /<meta property="og:url" content="[^"]*"\s*\/>/i,
          `<meta property="og:url" content="${url}" />`)
        html = replace(html, /<meta name="twitter:title" content="[^"]*"\s*\/>/i,
          `<meta name="twitter:title" content="${page.title}" />`)
        html = replace(html, /<meta name="twitter:description" content="[^"]*"\s*\/>/i,
          `<meta name="twitter:description" content="${page.description}" />`)

        // Reuse the site/organization graph but describe this actual page,
        // not the homepage duplicated under a different canonical URL.
        html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi, (tag, raw) => {
          let data
          try { data = JSON.parse(raw) } catch { return tag }
          if (!Array.isArray(data['@graph'])) return tag
          data['@graph'] = data['@graph'].map(node => node['@id'] === 'https://brutti.my/#webpage'
            ? { ...node, '@type': page.schemaType || 'WebPage', '@id': url + '#webpage', url, name: page.title, description: page.description }
            : node)
          return '<script type="application/ld+json">' + JSON.stringify(data) + '</script>'
        })

        const breadcrumb = {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://brutti.my/' },
            { '@type': 'ListItem', position: 2, name: page.name, item: url },
          ],
        }
        html = replace(html, /<\/head>/i,
          `  <script type="application/ld+json">${JSON.stringify(breadcrumb)}</script>\n  </head>`)

        const outputFolder = join(distDir, page.slug)
        await mkdir(outputFolder, { recursive: true })
        await writeFile(join(outputFolder, 'index.html'), html, 'utf8')
      }
    },
  }
}

// Generate lightweight card images at build time; full-size artwork stays intact.
function bruttiWorkThumbnails() {
  return {
    name: 'brutti-work-thumbnails',
    apply: 'build',
    async closeBundle() {
      const source = join(process.cwd(), 'public', 'assets', 'what-we-build')
      const destination = join(process.cwd(), 'dist', 'assets', 'what-we-build', 'thumbs')
      await mkdir(destination, { recursive: true })
      const files = (await readdir(source)).filter((file) => /\.webp$/i.test(file))
      for (const file of files) {
        for (const width of [360, 480, 800]) {
          const output = join(destination, file.replace(/\.webp$/i, '-' + width + '.webp'))
          try {
            await sharp(join(source, file))
              .rotate()
              .resize({ width, withoutEnlargement: true })
              .webp({ quality: width === 360 ? 76 : 80 })
              .toFile(output)
          } catch (error) {
            console.warn('Thumbnail fallback for ' + file + ': ' + error.message)
            await copyFile(join(source, file), output)
          }
        }
      }
    },
  }
}

// Responsive home hero: retain the original asset and generate smaller delivery copies.
function bruttiResponsiveHero() {
  const widths = [480, 640, 768, 1024, 1280, 1536, 1920]
  const srcset = widths.map(width => '/assets/brutti-hero-' + width + '.webp ' + width + 'w').join(', ')
  return {
    name: 'brutti-responsive-hero',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace("const homeHeroSrcset = ''", 'const homeHeroSrcset = ' + JSON.stringify(srcset))
    },
    async closeBundle() {
      const source = join(process.cwd(), 'public', 'assets', 'brutti team.webp')
      const output = join(process.cwd(), 'dist', 'assets')
      await mkdir(output, { recursive: true })
      for (const width of widths) {
        await sharp(source).rotate().resize({ width, withoutEnlargement: true })
          .webp({ quality: 69, effort: 5 }).toFile(join(output, 'brutti-hero-' + width + '.webp'))
      }
    },
  }
}

// Restore the narrow Machinist photo once before serving/building the site.
// Use the existing Sharp dependency, preserve the source and original framing.
function bruttiMachinistPhoto() {
  return {
    name: 'brutti-machinist-photo',
    async configResolved(config) {
      const folder = join(config.publicDir, 'assets', 'career-roles')
      const source = join(folder, 'machinist-work.webp')
      const output = join(folder, 'machinist-work-restored.webp')
      try {
        await sharp(source)
          .resize({ width: 654, kernel: sharp.kernel.lanczos3 })
          .sharpen({ sigma: 1.4, m1: 0.6, m2: 3.2, x1: 2, y2: 15, y3: 15 })
          .webp({ quality: 95 })
          .toFile(output)
      } catch (error) {
        console.warn('Machinist image restoration fallback: ' + error.message)
        await copyFile(source, output)
      }
    },
  }
}

// Optimize only delivery copies; keep the original photographs in public/ unchanged.
function bruttiImageDelivery() {
  return {
    name: 'brutti-image-delivery',
    apply: 'build',
    async closeBundle() {
      const root = join(process.cwd(), 'dist', 'assets')
      const career = [
        'artisan-work.webp', 'machinist-work.webp', 'operator-work.webp',
        'operator-new.webp', 'internship-work.webp', 'internship-card-new.webp',
      ].map(name => ['career-roles/' + name, 640, 900])
      const images = [...career,
        ['our-journey-web.jpg', 1600, 1200],
        ['founders.jpg', 1200, 1200],
        ['showroom-web.jpg', 1400, 1000],
        ['belakang rumah.webp', 1100, 1100],
        ['karya anak bangsa.webp', 1100, 1100],
        ['kilang jalan ramayah.webp', 960, 1200],
        ['kilang kinarut.webp', 960, 1200],
        ['kilang kkip.webp', 960, 1200],
        ['pallet.webp', 800, 600],
        ['tree.webp', 800, 600],
        ['racks.webp', 1080, 1440],
        ['visi.jpeg', 900, 1200],
        ['malaysia.jpg', 900, 600],
        ['career-roles/machinist-work-restored.webp', 640, 1200],
      ]
      const logoFolder = join(root, 'collabolator brutti')
      const logoThumbs = join(logoFolder, 'thumbs')
      await mkdir(logoThumbs, { recursive: true })
      for (const file of await readdir(logoFolder, { withFileTypes: true })) {
        if (!file.isFile()) continue
        try {
          await sharp(join(logoFolder, file.name)).resize({ width: 256, height: 180, fit: 'inside', withoutEnlargement: true })
            .webp({ quality: 88 }).toFile(join(logoThumbs, file.name + '.webp'))
        } catch (error) {
          console.warn('[image delivery] Logo thumbnail skipped: ' + file.name + ': ' + error.message)
        }
      }
      // The homepage book is small. Keep full pages for the reader and zoom.
      for (const page of ['01', '02']) {
        const folder = join(root, 'impact-report')
        await sharp(join(folder, 'page-' + page + '.webp'))
          .resize({ width: 720, withoutEnlargement: true })
          .webp({ quality: 82 }).toFile(join(folder, 'preview-' + page + '.webp'))
      }
      for (const [name, width, height] of images) {
        const file = join(root, name)
        try {
          const original = await readFile(file)
          const resized = sharp(original).rotate()
            .resize({ width, height, fit: 'inside', withoutEnlargement: true })
          const optimized = await (/\.jpe?g$/i.test(name)
            ? resized.jpeg({ quality: 79, mozjpeg: true })
            : resized.webp({ quality: 78, effort: 5 })).toBuffer()
          if (optimized.length < original.length) {
            await writeFile(file, optimized)
            console.info('[image delivery] ' + name + ': ' + original.length + ' -> ' + optimized.length + ' bytes')
          }
        } catch (error) {
          console.warn('[image delivery] Kept original ' + name + ': ' + error.message)
        }
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), bruttiStructuredData(), bruttiAppPageSeo(), bruttiWorkThumbnails(), bruttiResponsiveHero(), bruttiMachinistPhoto(), bruttiImageDelivery()],
  base: '/',
  build: { manifest: true },
})
