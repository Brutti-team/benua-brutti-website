import { mkdir, writeFile, copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
export const hosts=['brutti.my','catalog.brutti.my'];
export const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const unescape=x=>x.replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&#39;',"'");
export function sitemapUrls(xml,host){
 return [...new Set([...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map(m=>unescape(m[1].trim())).filter(raw=>{
  try {const url=new URL(raw);return url.protocol==='https:'&&url.hostname===host&&!url.username&&!url.password&&!url.search&&!url.hash;}catch{return false;}
 }))];
}
export async function publicGet(url,fetcher=fetch) {
 try {
  const r=await fetcher(url,{redirect:'follow',signal:AbortSignal.timeout(12000),headers:{'User-Agent':'Brutti-AEO-Health/1.0'}});
  if(r.url&&new URL(r.url).hostname!==new URL(url).hostname)return {ok:false,status:r.status,error:'Cross-host redirect',text:''};
  return {ok:r.ok,status:r.status,text:await r.text(),robots:r.headers.get('x-robots-tag')||''};
 } catch(e){return {ok:false,status:null,error:'Could not fetch public URL',text:''};}
}
const attr=(tag,name)=>tag?.match(new RegExp('\\b'+name+'\\s*=\\s*["\\\']([^"\\\']*)["\\\']','i'))?.[1];
export function inspectPage(text,url,robots=''){
 const tags=[...text.matchAll(/<(?:link|meta)\b[^>]*>/gi)].map(m=>m[0]);
 const canonical=unescape(attr(tags.find(tag=>attr(tag,'rel')==='canonical'),'href')||'');
 const description=attr(tags.find(tag=>attr(tag,'name')==='description'),'content')||'';
 const noindex=/\bnoindex\b/i.test(robots)||tags.some(tag=>attr(tag,'name')?.toLowerCase()==='robots'&&/\bnoindex\b/i.test(attr(tag,'content')||''));
 const types=[],schemaIssues=[];
 const graphNodes=[];
 function collect(value){if(Array.isArray(value)){value.forEach(collect);return;}if(!value||typeof value!=='object')return;graphNodes.push(value);const t=value['@type'];if(Array.isArray(t))types.push(...t);else if(typeof t==='string')types.push(t);if(value['@graph'])collect(value['@graph']);}
 for(const match of text.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){try{collect(JSON.parse(match[1]))}catch{schemaIssues.push('Invalid JSON-LD')}}
 const parsed=new URL(url);
 if(parsed.hostname==='catalog.brutti.my'){
  const expected=parsed.pathname.startsWith('/product/')?'Product':parsed.pathname.startsWith('/category/')||parsed.pathname==='/'?'CollectionPage':null;
  if(expected&&!types.includes(expected))schemaIssues.push('Missing '+expected);
  if(expected==='Product'){
   for(const product of graphNodes.filter(node=>node['@type']==='Product')){
    const offers=Array.isArray(product.offers)?product.offers:[product.offers].filter(Boolean);
    // A Catalog quotation is always displayed as a starting price.
    for(const offer of offers){
     if(offer.price!==undefined)schemaIssues.push('Fixed-price offer conflicts with public starting price');
     if(offer.priceSpecification?.minPrice===undefined)schemaIssues.push('Starting price missing minPrice');
    }
   }
  }
 }
 return {canonical:canonical===url,description:Boolean(description.trim()),schema:[...new Set(types)],schemaIssues:[...new Set(schemaIssues)],noindex,h1:/<h1\b/i.test(text)};
}
export async function mapLimit(items,limit,fn){const result=new Array(items.length);let next=0;await Promise.all(Array.from({length:Math.min(items.length,limit)},async()=>{for(;;){const i=next++;if(i>=items.length)return;result[i]=await fn(items[i]);}}));return result;}
export async function auditSite(host,fetcher=fetch){
 if(!hosts.includes(host))throw new Error('Unknown public host');
 const [sitemap,robots]=await Promise.all([publicGet('https://'+host+'/sitemap.xml',fetcher),publicGet('https://'+host+'/robots.txt',fetcher)]);
 const urls=sitemap.ok?sitemapUrls(sitemap.text,host):[];
 const rows=await mapLimit(urls.slice(0,200),4,async url=>{
  const p=await publicGet(url,fetcher);return {url,status:p.status,ok:p.ok,...(p.ok?inspectPage(p.text,url,p.robots):{error:p.error||'HTTP error'})};
 });
 const paths=urls.map(url=>new URL(url).pathname);
 const productUrls=paths.filter(path=>path.startsWith('/product/')).length;
 const categoryUrls=paths.filter(path=>path.startsWith('/category/')).length;
 const sitemapWarnings=[];
 if(sitemap.ok&&!urls.length)sitemapWarnings.push('No valid public URLs in sitemap');
 if(host==='catalog.brutti.my'&&sitemap.ok&&(!productUrls||!categoryUrls))sitemapWarnings.push('Catalog sitemap has no product or category URLs; check whether static fallback is being served or catalog is empty.');
 if(urls.length>rows.length)sitemapWarnings.push('Only the first '+rows.length+' URLs were checked.');
 return {host,sitemapStatus:sitemap.status,listed:urls.length,checked:rows.length,productUrls,categoryUrls,sitemapWarnings,robotsStatus:robots.status,explicitOaiRule:robots.ok&&/User-agent:\s*OAI-SearchBot/i.test(robots.text),rows};
}
export const prompts=[
 'Where can I order custom furniture in Kota Kinabalu, Sabah?',
 'Custom bunk bed makers in Sabah',
 'Custom display racks and shelves in Kota Kinabalu',
 'Custom commercial kiosks and reception counters in Sabah',
 'Furniture made from recovered pallet wood in Sabah',
 'How do I request a quotation for Brutti furniture?',
 'Di mana boleh tempah perabot custom di Sabah?'
];
export function dashboard(report){
 const siteHtml=report.sites.map(s=>{
  const reachable=s.rows.filter(p=>p.ok).length,canonical=s.rows.filter(p=>p.canonical).length,schema=s.rows.filter(p=>p.schema?.length).length;
  const cell=(p,v)=>'<td>'+esc(p.ok?v?'Pass':'Review':'Not checked')+'</td>';
  return '<section><h2>'+esc(s.host)+'</h2><div class="cards"><article><small>Sitemap URLs</small><strong>'+s.listed+'</strong><span>HTTP '+esc(s.sitemapStatus??'unavailable')+'</span></article><article><small>Reachable</small><strong>'+reachable+' / '+s.checked+'</strong></article><article><small>Canonical matches</small><strong>'+canonical+' / '+s.checked+'</strong></article><article><small>Schema present</small><strong>'+schema+' / '+s.checked+'</strong></article></div><p>robots.txt: HTTP '+esc(s.robotsStatus??'unavailable')+' · OAI-SearchBot explicit rule: '+(s.explicitOaiRule?'Present (not a WAF/crawler access test)':'Not verified')+'</p>'+((s.sitemapWarnings||[]).map(warning=>'<p class="note">'+esc(warning)+'</p>').join(''))+(s.host==='catalog.brutti.my'?'<p>Product URLs: '+esc(s.productUrls)+' · Category URLs: '+esc(s.categoryUrls)+'</p>':'')+'<div class="scroll"><table><thead><tr><th>Page</th><th>HTTP</th><th>Canonical</th><th>Description</th><th>H1</th><th>Schema types</th><th>Schema issues</th><th>Index directive</th></tr></thead><tbody>'+s.rows.map(p=>'<tr><td><a href="'+esc(p.url)+'">'+esc(p.url)+'</a></td><td>'+esc(p.status??'Unavailable')+'</td>'+cell(p,p.canonical)+cell(p,p.description)+cell(p,p.h1)+'<td>'+esc(p.schema?.join(', ')||'Not verified')+'</td><td>'+esc(p.ok?(p.schemaIssues?.join('; ')||'None detected'):'Not checked')+'</td><td>'+esc(p.ok?(p.noindex?'noindex':'No noindex detected'):'Not checked')+'</td></tr>').join('')+'</tbody></table></div></section>';
 }).join('');
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Brutti AEO Visibility Dashboard</title><style>*{box-sizing:border-box}body{margin:0;background:#f4f3ee;color:#183d2d;font:15px/1.55 system-ui,sans-serif}main{max-width:1240px;margin:auto;padding:28px}h1{font-size:clamp(29px,5vw,48px);margin:0}h2{font-weight:600}section{margin-top:25px;background:white;border:1px solid #dce3dc;border-radius:15px;padding:20px}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px}article{border:1px solid #dce3dc;background:#f7f9f5;border-radius:10px;padding:14px}small,span{display:block;color:#53695c}strong{font-size:25px;display:block}.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:13px}td,th{padding:10px;text-align:left;border-bottom:1px solid #e1e7e0}td:first-child{overflow-wrap:anywhere;min-width:200px}a{color:#175747}p{max-width:900px}.note{background:#e9eee5;padding:12px;border-radius:8px}@media(max-width:600px){main{padding:14px}section{padding:14px}}</style></head><body><main><h1>Brutti AEO visibility</h1><p>Live technical audit · '+esc(report.generatedAt)+' UTC</p><p class="note">Technical readiness is measured from public HTTP responses, not search-engine indexing or AI citations. Unavailable responses are marked as unknown, not counted as passes.</p>'+siteHtml+'<section><h2>AI assistant referrals</h2><div class="cards">'+['ChatGPT','Perplexity','Gemini','Copilot','Claude'].map(name=>'<article data-assistant="'+esc(name)+'"><small>'+name+'</small><strong>—</strong><span>Not connected</span></article>').join('')+'</div><p>No GA4 property access was supplied to this report. An em dash means no data, not zero. Google AI search may be reported with other organic search traffic.</p><p>Open <a href="https://analytics.google.com/">Google Analytics</a> · <a href="https://search.google.com/search-console">Search Console</a> · <a href="https://www.bing.com/webmasters/">Bing Webmaster Tools</a></p></section><section><h2>AI citation monitoring</h2><p><label for="observation-file">Load recorded GA4 and prompt observations (JSON)</label> <input id="observation-file" type="file" accept=".json,application/json"></p><p id="observation-status" role="status"><a href="observations-template.json" download>Get empty observation template</a>. Import runs locally; no data is sent.</p><p>Manual test prompts for recurring review; results are not fabricated. Record the platform, date, whether Brutti is mentioned, and any cited URL.</p><div class="scroll"><table><thead><tr><th>Prompt</th><th>ChatGPT</th><th>Gemini</th><th>Copilot</th><th>Perplexity</th></tr></thead><tbody>'+prompts.map(prompt=>'<tr><td>'+esc(prompt)+'</td>'+['ChatGPT','Gemini','Copilot','Perplexity'].map(platform=>'<td data-prompt="'+esc(prompt)+'" data-observation="'+esc(platform)+'">Not measured</td>').join('')+'</tr>').join('')+'</tbody></table></div></section></main><script src="observations.js" defer></script></body></html>';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const sites=await Promise.all(hosts.map(host=>auditSite(host)));
 const report={generatedAt:new Date().toISOString(),sites};
 await mkdir('aeo-report',{recursive:true});await writeFile('aeo-report/index.html',dashboard(report));await writeFile('aeo-report/technical-audit.json',JSON.stringify(report,null,2));await copyFile(new URL('./aeo-observations.js',import.meta.url),'aeo-report/observations.js');await writeFile('aeo-report/observations-template.json',JSON.stringify({range:{start:null,end:null},assistantSessions:{ChatGPT:null,Perplexity:null,Gemini:null,Copilot:null,Claude:null},observations:[]},null,2));console.log(JSON.stringify(sites.map(s=>({host:s.host,listed:s.listed,checked:s.checked,reachable:s.rows.filter(r=>r.ok).length}))));
}
