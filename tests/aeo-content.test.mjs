import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('main site identifies Brutti as a local business using its existing organization ID',()=>{
 const html=read('index.html');const graph=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(x=>JSON.parse(x[1])).find(s=>s['@graph'])['@graph'];
 const org=graph.find(node=>node['@id']==='https://brutti.my/#organization');
 assert.ok(org['@type'].includes('LocalBusiness'));assert.equal(org.address.addressLocality,'Kota Kinabalu');assert.equal(org.hasOfferCatalog.url,'https://catalog.brutti.my/');
});
test('new portfolio is linked and discoverable without JavaScript',()=>{
 const html=read('public/projects/index.html');assert.match(html,/rel="canonical" href="https:\/\/brutti.my\/projects\/"/);assert.match(html,/<h1>Projects by Brutti\./);assert.match(html,/catalog\.brutti\.my\/category\//);assert.match(read('public/sitemap.xml'),/https:\/\/brutti.my\/projects\//);assert.match(read('src/components/WhatWeBuild.jsx'),/href="\/projects\/"/);
});
test('FAQ retains its question count and has links to exact public category IDs',()=>{
 const html=read('public/faq/index.html');const faq=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);assert.equal(faq['@type'],'FAQPage');assert.ok(faq.mainEntity.length>=67);assert.match(html,/https:\/\/catalog\.brutti\.my\/category\/30000000-0000-4000-8000-000000000004/);
});
