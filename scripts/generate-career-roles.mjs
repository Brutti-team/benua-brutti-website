import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const origin='https://brutti.my';
const organization={'@type':'Organization','@id':origin+'/#organization',name:'Brutti™ Sdn Bhd',sameAs:origin+'/',logo:origin+'/assets/logo%20brutti.jpg'};
const location={'@type':'Place',address:{'@type':'PostalAddress',streetAddress:'Kilang 5, Taman Industri Perabot, Kota Kinabalu Industrial Park (KKIP)',addressLocality:'Kota Kinabalu',addressRegion:'Sabah',postalCode:'88450',addressCountry:'MY'}};
const escape = x=>String(x??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const json=x=>JSON.stringify(x).replace(/</g,'\\u003c');
function date(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const time=Date.parse(value+'T00:00:00+08:00');
 if(!Number.isFinite(time)||new Date(time+8*3600*1000).toISOString().slice(0,10)!==value)return null;
 return time;
}
/** Mark up only a specific, currently confirmed opening, never a general expression of interest.
 * HR must supply the original posting date AND closing date before active=true. */
export function jobPosting(role,today=new Date()) {
 const posted=date(role.datePosted),until=date(role.validThrough),now=today.getTime();
 if(!role.active||posted===null||until===null||posted>now||until<posted||now>=until+86400000)return null;
 if(!/^[a-z-]+$/.test(role.slug)||!role.title||!role.description||!role.focus?.length||!role.skills||!['FULL_TIME','INTERN'].includes(role.employmentType))return null;
 return {'@type':'JobPosting','@id':origin+'/career/roles/'+role.slug+'/#job',url:origin+'/career/roles/'+role.slug+'/',title:role.title,description:'<p>'+escape(role.description)+'</p><ul>'+role.focus.map(item=>'<li>'+escape(item)+'</li>').join('')+'</ul><p>'+escape(role.skills)+'</p>',datePosted:role.datePosted,validThrough:role.validThrough+'T23:59:59+08:00',employmentType:role.employmentType,hiringOrganization:organization,jobLocation:location};
}
const nav='<header class="sp-nav"><div class="sp-shell sp-nav__inner"><a class="sp-brand" href="/"><img src="/assets/logo-brutti-white.png" alt="Brutti"></a><nav class="sp-nav__links" aria-label="Main navigation"><a href="/">Home</a><a href="/career/">Careers</a><a href="/career/roles/">Career roles</a><a href="/contact/">Contact</a></nav></div></header>';
function page(path,name,title,description,body,job){
 const url=origin+path;
 const crumbs=[['Home',origin+'/'],['Careers',origin+'/career/'],['Career roles',origin+'/career/roles/'],...(path!='/career/roles/'?[[name,url]]:[])];
 const graph=[{'@type':'WebPage','@id':url+'#webpage',url,name:title,description},{'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))},...(job?[job]:[])];
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(title)+'</title><meta name="description" content="'+escape(description)+'"><meta name="robots" content="index, follow"><link rel="canonical" href="'+url+'"><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/site-page.css"><link rel="stylesheet" href="/aeo-pages.css"><script type="application/ld+json">'+json({'@context':'https://schema.org','@graph':graph})+'</script></head><body class="static-page">'+nav+'<main class="sp-shell aeo-main"><nav class="aeo-crumb" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/career/">Careers</a> / <a href="/career/roles/">Career roles</a>'+ (path!='/career/roles/'?' / '+escape(name):'')+'</nav>'+body+'</main><footer class="sp-footer"><div class="sp-shell sp-footer__inner"><span>Brutti™ Sdn Bhd · Crafted in Sabah</span><a href="/career/">Careers</a></div></footer></body></html>\n';
}
export function rolePage(role,now){
 const job=jobPosting(role,now);
 const apply='mailto:hr@brutti.my?subject='+encodeURIComponent('Career Application - '+role.title);
 const status=job?'Applications for this opening are accepted through '+escape(role.validThrough)+'.':'This page describes the role. Contact HR to confirm whether the vacancy or placement is currently available.';
 const body='<h1>'+escape(role.title)+'</h1><p class="aeo-lead">'+escape(role.description)+'</p><p class="aeo-note">'+status+'</p><p>'+escape(role.type)+' role · KKIP, Kota Kinabalu, Sabah</p><section class="aeo-text"><h2>'+(role.employmentType==='INTERN'?'Learning opportunities':'Areas of work')+'</h2><ul>'+role.focus.map(item=>'<li>'+escape(item)+'</li>').join('')+'</ul><h2>What to include in your application</h2><p>'+escape(role.skills)+' Attach your CV or portfolio if relevant.</p><a class="aeo-button" href="'+apply+'">Apply / enquire by email</a><p>HR: <a href="mailto:hr@brutti.my">hr@brutti.my</a></p><p><a href="/career/">View the Brutti careers page</a></p></section>';
 return page('/career/roles/'+role.slug+'/',role.title,role.title+' | Brutti Careers Sabah',role.description+' Contact HR to confirm opportunities at Brutti in KKIP.',body,job);
}
export async function generateRoles(dir='public',now=new Date()){
 const roles=JSON.parse(await readFile(new URL('../content/career-roles.json',import.meta.url),'utf8'));
 const target=resolve(dir,'career/roles');await mkdir(target,{recursive:true});
 for(const role of roles){if(!/^[a-z-]+$/.test(role.slug))throw new Error('Invalid role slug');await mkdir(resolve(target,role.slug),{recursive:true});await writeFile(resolve(target,role.slug,'index.html'),rolePage(role,now));}
 const body='<h1>Career role information.</h1><p class="aeo-lead">Explore role responsibilities and application guidance from Brutti’s careers page. Confirm current vacancy and placement availability with HR.</p><div class="aeo-grid">'+roles.map(role=>'<article class="aeo-card"><h2>'+escape(role.title)+'</h2><p>'+escape(role.description)+'</p><a href="/career/roles/'+role.slug+'/">Read role information</a></article>').join('')+'</div><p><a href="/career/">Back to Careers</a> · <a href="/faq/">FAQ</a></p>';
 await writeFile(resolve(target,'index.html'),page('/career/roles/','Career roles','Career Role Information | Brutti Sabah','Discover Artisan, Machinist, Operator and internship role information and enquire with Brutti HR.',body,null));
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await generateRoles();
