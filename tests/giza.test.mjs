import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/research/giza.v1.json" with {type:"json"};
import {renderGiza} from "../src/lib/giza-view.mjs";
import {bisector,depth,spread,sunsets,surveys} from "../src/lib/giza-tools.mjs";
import {buildSiteSearchIndex} from "../src/lib/site-search-index.mjs";

test("Radar uses round trips. Both section 7 depths need a different assumption",()=>{
  for(const [ns,first,second] of [[7.4,.45,.74],[15.6,.96,1.56]]){
    assert.ok(Math.abs(depth(ns,6)-first)<.006);
    assert.ok(Math.abs(depth(ns,2.25)-second)<.002);
    assert.ok(depth(ns,6)<depth(ns,2.25));
  }
  for(let n=200;n<=1000;n+=5)assert.ok(depth(15.6,n/100)<1.8);
});
test("The survey synthesis and the note added in proof give different offsets",()=>{
  assert.deepEqual(surveys.map(([a,b])=>spread(a,b).toFixed(2)),["3.35","8.70","10.70"]);
  assert.equal(spread(-4.1,-4.1),0);
  assert.deepEqual(sunsets.map(x=>(x-bisector).toFixed(1)),["0.2","0.8"]);
});
test("Stable, sourced records in both languages and direct links from the site search",()=>{
  const {cases,access,groups}=catalogue, ids=new Set(cases.map(c=>c.id));
  assert.equal(ids.size,cases.length);
  assert.ok(cases.length>=26);
  for(const [i,lang] of ["de","en"].entries()){
    const out=renderGiza(i,"/Vera/");
    const {entries}=buildSiteSearchIndex(lang);
    assert.ok(out.includes('href="/Vera/research/giza.v1.json"'));
    for(const c of cases){
      assert.match(c.id,/^[a-z0-9-]+$/);
      assert.ok(ids.has(c.see) && c.see!==c.id);
      assert.ok(access[c.access][i] && groups[c.group][i]);
      for(const field of [c.q,c.fact,c.limit,c.test])assert.ok(field[i]?.trim() && out.includes(field[i]));
      assert.ok(c.sources.length);
      for(const s of c.sources){
        assert.equal(new URL(s.url).protocol,"https:");
        assert.ok(s.ref && out.includes(s.url.replaceAll("&","&amp;")));
      }
      assert.ok(out.includes('<section id="gz-'+c.id+'"'));
      assert.ok(!entries.some(e=>e.href.endsWith("/"+lang+"/open-source-forschung/archaeologie/#gz-"+c.id)));
    }
  }
});
