import test from 'node:test';
import assert from 'node:assert/strict';
import {experimentTopic} from '../src/lib/lab-routes.mjs';
import {research, researchSlug, researchTitle, issueDate} from '../src/lib/open-research.mjs';
import {buildSiteSearchIndex} from '../src/lib/site-search-index.mjs';
import {ui} from '../src/lib/ui.mjs';
test('The bilingual research journal has stable anchors and dated, traceable entries',()=>{
  const seen=new Set();
  assert.ok(research.length>=4);
  for(const [i,entry] of research.entries()){
    assert.match(entry.id,/^[a-z][a-z0-9-]+$/);
    assert.ok(!seen.has(entry.id));
    seen.add(entry.id);
    assert.equal(new Date(entry.date).toISOString().slice(0,10),entry.date);
    if(i) assert.ok(entry.date<=research[i-1].date);
    assert.equal(new URL(entry.url).protocol,'https:');
    assert.ok(entry.cite.trim());
  }
  for(const lang of ['de','en']){
    assert.equal(ui[lang].titles[researchSlug],researchTitle[lang]);
    const pages=buildSiteSearchIndex(lang).entries;
    for(const entry of research){
      assert.ok(issueDate(entry.date,lang).length);
      for(const field of ['title','field','kind','intro','finding','use','next']) assert.ok(entry[field][lang].trim());
      assert.ok(pages.some(page=>page.href.endsWith('/'+researchSlug+'/'+experimentTopic(entry)+'/#'+entry.id) && page.title===entry.title[lang]));
    }
  }
});
