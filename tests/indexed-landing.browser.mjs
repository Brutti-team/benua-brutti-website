import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'

const origin = 'http://127.0.0.1:4173'
const routes = [
  ['about', '#about'],
  ['what-we-build', '#what-we-build > .what-we-build'],
  ['catalogue', '#catalogue-coming-soon > .brutti-live-catalog'],
  ['contact', '#contact'],
]
const fixture = [{id:'route-test-1', name:'QA Furniture', category_id:'qa', status:'published', price:150, availability:'available', images:[], description:'Test fixture', materials:'Wood', specifications:[]}]
await mkdir('qa-screens', {recursive:true})
const browser = await chromium.launch({headless:true})
try {
  for (const [width,height] of [[390,844],[1440,900]]) {
    const context = await browser.newContext({viewport:{width,height}, isMobile:width<500, hasTouch:width<500, reducedMotion:'reduce'})
    await context.route('**/*', async route => {
      const url = new URL(route.request().url())
      if (url.origin === origin) return route.continue()
      if (url.hostname.endsWith('.supabase.co')) {
        const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,OPTIONS'}
        if (route.request().method()==='OPTIONS') return route.fulfill({status:204,headers})
        return route.fulfill({status:200,headers,json:url.pathname.endsWith('/categories')?[{id:'qa',name:'QA Collection'}]:fixture})
      }
      if (url.hostname==='www.google.com' && url.pathname.startsWith('/maps')) return route.fulfill({status:200,contentType:'text/html',body:'<html><body>Map fixture</body></html>'})
      return route.abort()
    })
    const page = await context.newPage(), errors = []
    page.on('pageerror',e=>errors.push(e.message))
    async function ready(url) {
      const res=await page.goto(origin+url,{waitUntil:'domcontentloaded'})
      assert.equal(res.status(),200,url)
      await page.waitForFunction(()=>document.querySelector('#root') && !document.querySelector('#root').hasAttribute('data-prerendered'))
      await page.locator('header.nav').waitFor({state:'visible'})
    }
    const readStyle = selector=>page.locator(selector).evaluate(section=>{
      const h=section.querySelector('h2'), cs=getComputedStyle(section), hs=getComputedStyle(h)
      return {className:section.className, heading:h.textContent.trim(), background:cs.backgroundColor, paddingTop:cs.paddingTop, paddingBottom:cs.paddingBottom, fontFamily:hs.fontFamily, fontSize:hs.fontSize, color:hs.color}
    })
    await ready('/')
    const signatures={}
    for(const [slug,selector] of routes) signatures[slug]=await readStyle(selector)
    // Existing homepage navigation continues to scroll to its current section.
    if(width<500){
      await page.getByRole('button',{name:'Open menu'}).click()
      await page.locator('.mobile-menu a[href="/about/"]').click()
    } else await page.locator('.nav__links a[href="/about/"]').click()
    assert.equal(new URL(page.url()).pathname,'/')
    await page.waitForFunction(()=>scrollY>0)
    for(const [slug,selector] of routes) {
      await ready('/'+slug+'/')
      assert.equal(await page.locator('main.standalone-section').count(),1)
      assert.equal(await page.locator('#home.hero').count(),0)
      assert.equal(await page.locator(selector).count(),1)
      const same=await readStyle(selector)
      // Content, typography, colour and section spacing come from the same components.
      assert.deepEqual({...same,className:same.className.replace(/\s+is-offscreen/g,'')},{...signatures[slug],className:signatures[slug].className.replace(/\s+is-offscreen/g,'')},slug+' '+width)
      await page.waitForFunction(()=> {
        const section=document.querySelector('main.standalone-section')
        const nav=document.querySelector('header.nav')
        return Number.parseFloat(getComputedStyle(section).paddingTop)>=nav.getBoundingClientRect().height-1
      })
      assert.ok(await page.locator(selector+' h2').first().isVisible(),slug)
      const bounds=await page.locator(selector+' h2').first().boundingBox()
      assert.ok(bounds.x>=-1&&bounds.x+bounds.width<=width+1,slug+' heading overflows')
      assert.ok(await page.locator('.footer a[href="/faq/"]').count())
      if(slug==='about'){
        const values=page.locator('.vm-values__toggle')
        assert.equal(await values.getAttribute('aria-expanded'),'false')
        if(width<=720){
          assert.equal(await page.locator('#brutti-values-panel').isVisible(),false)
          await values.click()
          assert.equal(await values.getAttribute('aria-expanded'),'true')
          assert.equal(await page.locator('#brutti-values-panel').isVisible(),true)
          await values.click()
        }else{
          assert.equal(await values.isVisible(),false)
          assert.equal(await page.locator('#brutti-values-panel').isVisible(),true)
        }
      }
      if(slug==='what-we-build'){
        assert.equal(await page.locator('.wwb-service-media').count(),11)
        await page.getByRole('button',{name:'View Bed & Bunkbed image',exact:true}).click()
        await page.getByRole('dialog',{name:'Bed & Bunkbed image viewer'}).waitFor({state:'visible'})
        await page.getByRole('button',{name:'Close image viewer'}).click()
        await page.locator('.wwb-lightbox').waitFor({state:'hidden'})
      }
      if(slug==='catalogue'){
        await page.getByRole('heading',{name:'QA Furniture'}).waitFor({state:'visible'})
        assert.equal(await page.locator('.brutti-preview-link').getAttribute('href'),'https://catalog.brutti.my')
        await page.getByRole('button',{name:'Quick view QA Furniture'}).click()
        await page.locator('dialog.brutti-quick-view[open]').waitFor({state:'visible'})
        await page.getByRole('button',{name:'Close quick view'}).click()
        assert.equal(await page.locator('#career').count(),0)
      }
      if(slug==='contact'){
        assert.match(await page.locator('.contact__phone').getAttribute('href'),/^https:\/\/wa\.me\/601136043432/)
        assert.equal(await page.locator('.location-card__map-link').count(),2)
        assert.equal(await page.locator('.footer__email-link').count(),2)
      }
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
      await page.screenshot({path:'qa-screens/'+slug+'-'+width+'.png',animations:'disabled'})
      await page.locator('.footer__backtop').click()
      await page.waitForFunction(()=>scrollY<=2)
      console.log('PASS',slug,width+'x'+height,'original section styles, navigation and controls')
    }
    // A standalone menu link still takes the visitor to the requested indexed route.
    if(width<500){
      await page.getByRole('button',{name:'Open menu'}).click()
      await page.locator('.mobile-menu a[href="/about/"]').click()
    }else await page.locator('.nav__links a[href="/about/"]').click()
    await page.waitForURL(origin+'/about/')
    await page.waitForFunction(()=>!document.querySelector('#root').hasAttribute('data-prerendered'))
    assert.equal(await page.locator('main.standalone-section #about').count(),1)
    // Existing brand returns to the original website homepage.
    await page.locator('button.brand').click()
    await page.waitForURL(origin+'/')
    assert.deepEqual(errors,[],width+' browser errors')
    await context.close()
  }
} finally { await browser.close() }
