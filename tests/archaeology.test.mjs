import test from "node:test";
import assert from "node:assert/strict";
import {bridges,finds,matchingPairs,seked,weights,corridor} from "../src/lib/archaeology.mjs";
import {renderArchaeology} from "../src/lib/archaeology-view.mjs";
import {categories,anchor,runs,topicOf} from "../src/lib/research-lab.mjs";
import {labTargets,experimentTopic,topicSlug} from "../src/lib/lab-routes.mjs";
import {research} from "../src/lib/open-research.mjs";

test("Seven static topic slugs and stable run and journal fragments",()=>{
 const slugs=categories.map(g=>topicSlug(g.id));
 assert.equal(new Set(slugs).size,7);
 for(const r of runs)assert.equal(topicSlug(labTargets[anchor(r.id)]),topicSlug(topicOf(r)[0]));
 for(const r of research)assert.equal(labTargets[r.id],experimentTopic(r));
 assert.equal(labTargets["run-r19"],"lab-klima");
 assert.equal(labTargets.iris,"klima");
 assert.equal(labTargets.zusage,"logik");
});
test("The two Giza ratios are coupled across all slider settings",()=>{
 for(let n=16;n<=32;n++){
   const k=seked(n);
   assert.ok(Math.abs(k.g**2-1-(4/k.p)**2)<1e-12);
   assert.equal(Math.max(Math.abs(k.ep),Math.abs(k.eg))<.05,n===22);
   assert.equal(Math.min(Math.abs(k.ep),Math.abs(k.eg))<.05,n===22);
 }
 assert.equal(seked().a,220);
 assert.equal(seked().p,22/7);
 assert.ok(Math.abs(seked().angle-51.8427734)<1e-6);
});
test("Closed reported ranges include zero and preserve asymmetric limits",()=>{
 for(const a of [-1.8,0,1.2]) assert.deepEqual(corridor(a),[true,true]);
 for(const a of [-6.6,5,5.3]) assert.deepEqual(corridor(a),[false,true]);
 for(const a of [-6.7,5.4,10]) assert.deepEqual(corridor(a),[false,false]);
});
test("Held-out means use only the four lighter Harappa classes",()=>{
 const w=weights();
 assert.equal(w.unit,.87);
 assert.equal(w.target,55.68);
 assert.deepEqual(w.series.map(s=>s.observed),[51.97,54.36]);
 assert.deepEqual(w.series.map(s=>s.count),[3,23]);
 assert.ok(weights(16).series[0].error<0);
});
test("Traceable comparisons with distinct features and one bridge per topic",()=>{
 const pairs=matchingPairs();
 assert.equal(new Set(finds.map(f=>f.id)).size,finds.length);
 assert.equal(new Set(bridges.map(b=>b.topic)).size,6);
 for(const f of finds){
   assert.match(f.url,/^https:\/\//);
   assert.equal(new Set(f.tags).size,f.tags.length);
   for(const a of [f.text,f.name,f.date,f.kind])assert.ok(a.length===2 && a.every(Boolean));
 }
 for(const b of bridges){
   assert.ok(categories.some(g=>g.id==="lab-"+b.topic));
   assert.ok(pairs.some(p=>p.ids.includes(b.left)&&p.ids.includes(b.right)));
 }
 assert.ok(matchingPairs(finds,3).length<pairs.length);
 assert.equal(matchingPairs([{id:"a",tags:["a","a"]},{id:"b",tags:["a"]}]).length,0);
});
test("Both server-rendered exhibits have complete links before JavaScript",()=>{
 for(const lang of ["de","en"]){
   const html=renderArchaeology(lang,(t,k)=>"/"+lang+"/"+topicSlug(t)+"/#"+k);
   const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
   assert.equal(ids.length,new Set(ids).size);
   for(const f of finds)assert.ok(html.includes('id="find-'+f.id+'"'));
   for(const b of bridges){
     assert.ok(html.includes('id="pair-'+b.topic+'"'));
     assert.ok(html.includes('/'+lang+'/'+topicSlug(b.topic)+'/#querfrage'));
   }
   for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(m[1])||m[1]==="fragen");
   assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
 }
});
