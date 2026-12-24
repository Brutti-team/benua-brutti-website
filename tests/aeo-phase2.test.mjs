import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {jobPosting,rolePage} from '../scripts/generate-career-roles.mjs';
import {auditSite,dashboard,inspectPage,sitemapUrls} from '../scripts/aeo-audit.mjs';
import {submitRelease,validateRelease} from '../scripts/indexnow.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const manifest=JSON.parse(read('content/indexnow-release.json'));
const roles=JSON.parse(read('content/career-roles.json'));
const domain='https://brutti.my';
const now=new Date('2026-12-23T05:00:00Z');
function sample(url,marker='phase2'){return '<html><head><link rel="canonical" href="'+url+'"><meta name="description" content="Description"><script type="application/ld+json">{"@type":"WebPage"}</script></head><body><h1>'+marker+'</h1></body></html>';}
test('new guide, local, video and all role pages use canonical URL, visible HTML and sitemap',()=>{
 for(const path of ['guides','custom-furniture-sabah','workshop','career/roles',...roles.map(r=>'career/roles/'+r.slug)]){
  const url=domain+'/'+path+'/';const html=read('public/'+path+'/index.html');const report=inspectPage(html,url);
  assert.ok(report.h1&&report.description&&report.canonical&&!report.noindex,path);assert.ok(report.schema.length>0,path);
  assert.ok(sitemapUrls(read('public/sitemap.xml'),'brutti.my').includes(url));
 }
 const video=read('public/workshop/index.html');
 assert.match(video,/VideoObject/);assert.match(video,/career-welding-smooth.mp4/);assert.match(video,/"uploadDate":"2026-12-17"/);assert.match(video,/<video[^>]+controls/);
});
test('only confirmed active non-expired single-role pages have JobPosting schema',()=>{
 for(const role of roles){assert.equal(jobPosting(role,now),null);assert.doesNotMatch(rolePage(role,now),/"@type":"JobPosting"/);}
 const active={...roles[0],active:true,datePosted:'2026-12-20',validThrough:'2026-12-31'};
 assert.equal(jobPosting(active,now)['@type'],'JobPosting');assert.match(rolePage(active,now),/"@type":"JobPosting"/);
 assert.equal(jobPosting({...active,validThrough:'2026-12-22'},now),null);
 assert.equal(jobPosting({...active,datePosted:'2026-12-32'},now),null);
 assert.equal(jobPosting({...active,datePosted:null},now),null);
 assert.doesNotMatch(read('public/career/roles/index.html'),/"@type":"JobPosting"/);
});
test('IndexNow manifest covers only 64 approved changed public URLs and host-specific key files',()=>{
 assert.equal(manifest.hosts.reduce((s,e)=>s+validateRelease(e).length,0),64);
 const site=manifest.hosts[0];assert.equal(read('public/'+site.key+'.txt'),site.key);
 assert.throws(()=>validateRelease({...site,urls:['https://admincatalog.brutti.my/admin']}));
});
test('IndexNow sends only verified canonical live pages with correct key and release marker',async()=>{
 const entry={host:'brutti.my',key:'12345678abcdef09',urls:[domain+'/new/',domain+'/old/',domain+'/draft/'],requiredMarker:'phase2'};
 const calls=[];
 const fetcher=async (url,opts)=>{
  if(url==='https://api.indexnow.org/indexnow'){calls.push(JSON.parse(opts.body));return new Response(null,{status:202});}
  if(url.endsWith('.txt'))return new Response(entry.key);
  if(url.endsWith('/sitemap.xml'))return new Response('<urlset>'+entry.urls.slice(0,2).map(u=>'<loc>'+u+'</loc>').join('')+'</urlset>');
  return new Response(sample(url,url.endsWith('/new/')?'phase2':'old'));
 };
 const r=await submitRelease(entry,{fetcher,submit:true});
 assert.equal(r.status,'pending_key_validation');assert.equal(r.ready.length,1);assert.equal(r.skipped.length,2);assert.deepEqual(calls[0].urlList,[domain+'/new/']);
 const notReady=await submitRelease(entry,{fetcher:async()=>new Response('<html>old</html>'),submit:true});assert.equal(notReady.keyVerified,false);assert.equal(notReady.status,'not_sent');
});
test('dashboard measures public checks; unknown AI metrics are never shown as zero',async()=>{
 const url=domain+'/guides/';
 const fetcher=async input=>input.endsWith('/sitemap.xml')?new Response('<urlset><loc>'+url+'</loc></urlset>'):input.endsWith('/robots.txt')?new Response('User-agent: OAI-SearchBot\nAllow: /'):new Response(sample(url));
 const site=await auditSite('brutti.my',fetcher);assert.equal(site.listed,1);assert.equal(site.rows[0].canonical,true);assert.equal(site.rows[0].schema[0],'WebPage');
 const html=dashboard({generatedAt:'2026-12-23T05:00:00Z',sites:[site]});assert.match(html,/Not connected/);assert.match(html,/Not measured/);assert.match(html,/no data, not zero/);
});

test('catalog audit flags fallback sitemap and missing or conflicting product schema',async()=>{
 const root='https://catalog.brutti.my/';
 const product=root+'product/example';
 const old=sample(product).replace('{"@type":"WebPage"}','{"@type":"Product","offers":{"@type":"Offer","price":797}}');
 const fixed=inspectPage(old,product);
 assert.match(fixed.schemaIssues.join(' '),/Fixed-price offer/);
 assert.match(fixed.schemaIssues.join(' '),/minPrice/);
 const corrected=old.replace('"price":797','"priceSpecification":{"minPrice":797,"priceCurrency":"MYR"}');
 assert.deepEqual(inspectPage(corrected,product).schemaIssues,[]);
 assert.deepEqual(inspectPage(sample(root),root).schemaIssues,['Missing CollectionPage']);
 const fetcher=async url=>new Response(url.endsWith('sitemap.xml')?'<urlset><loc>'+root+'</loc></urlset>':url.endsWith('robots.txt')?'User-agent: OAI-SearchBot\nAllow: /':sample(root));
 const site=await auditSite('catalog.brutti.my',fetcher);
 assert.equal(site.productUrls,0);assert.equal(site.categoryUrls,0);
 assert.match(site.sitemapWarnings.join(' '),/static fallback/);
 assert.match(dashboard({sites:[site],generatedAt:'2026-12-24'}),/Missing CollectionPage/);
});
