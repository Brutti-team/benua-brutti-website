import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { hosts, inspectPage, mapLimit, publicGet, sitemapUrls } from './aeo-audit.mjs';
export function validateRelease(entry){
 if(!hosts.includes(entry.host)||!/^([a-zA-Z0-9-]{8,128})$/.test(entry.key)||!Array.isArray(entry.urls)||entry.urls.length>100)throw Error('Invalid IndexNow host, public key or batch');
 const valid=[...new Set(entry.urls)];
 if(!valid.length||!valid.every(raw=>{try{const u=new URL(raw);return u.origin==='https://'+entry.host&&!u.username&&!u.password&&!u.search&&!u.hash;}catch{return false;}}))throw Error('Release has off-host URLs');
 return valid;
}
export async function submitRelease(entry,{fetcher=fetch,submit=false}={}){
 const urls=validateRelease(entry), base='https://'+entry.host;
 const keyLocation=base+'/'+entry.key+'.txt';
 const [keyFile,sitemap]=await Promise.all([publicGet(keyLocation,fetcher),publicGet(base+'/sitemap.xml',fetcher)]);
 const ready=keyFile.ok&&keyFile.text.trim()===entry.key;
 const result={host:entry.host,keyVerified:ready,sitemapStatus:sitemap.status,planned:urls.length,ready:[],skipped:[],status:'not_sent',httpStatus:null};
 if(!ready||!sitemap.ok){result.skipped=urls.map(url=>({url,reason:!ready?'Public key file not verified':'Sitemap unavailable'}));return result;}
 const listed=new Set(sitemapUrls(sitemap.text,entry.host));
 const checks=await mapLimit(urls,4,async url=>{
  if(!listed.has(url))return {url,reason:'Not in live sitemap'};
  const p=await publicGet(url,fetcher);
  const meta=p.ok?inspectPage(p.text,url,p.robots):null;
  const marker=entry.perPageMarkers?.[new URL(url).pathname]||entry.requiredMarker;
  if(!p.ok||!meta?.canonical||meta.noindex||!marker||!p.text.includes(marker))return {url,reason:'New indexable production page not verified'};
  return {url};
 });
 result.ready=checks.filter(x=>!x.reason).map(x=>x.url);result.skipped=checks.filter(x=>x.reason);
 if(!submit||!result.ready.length){result.status=submit?'not_ready':'dry_run';return result;}
 try{
  const response=await fetcher('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host:entry.host,key:entry.key,keyLocation,urlList:result.ready}),signal:AbortSignal.timeout(15000),redirect:'error'});
  result.httpStatus=response.status;result.status=response.status===200?'submitted':response.status===202?'pending_key_validation':'rejected';
 }catch{result.status='request_failed';}
 return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const release=JSON.parse(await readFile(new URL('../content/indexnow-release.json',import.meta.url),'utf8'));
 const submit=process.argv.includes('--submit');
 const results=await Promise.all(release.hosts.map(entry=>submitRelease(entry,{submit})));
 await mkdir('aeo-indexnow',{recursive:true});await writeFile('aeo-indexnow/result.json',JSON.stringify({release:release.release,generatedAt:new Date().toISOString(),results},null,2));
 console.log(JSON.stringify(results.map(r=>({host:r.host,keyVerified:r.keyVerified,planned:r.planned,ready:r.ready.length,skipped:r.skipped.length,status:r.status,httpStatus:r.httpStatus}))));
}
