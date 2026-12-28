import test from "node:test";
import assert from "node:assert/strict";
import {aspect,compare,plans,groups,terrain,widthGapMM,data} from "../src/lib/fractal-tests.mjs";
import {renderArchaeology} from "../src/lib/archaeology-view.mjs";
import {buildSiteSearchIndex} from "../src/lib/site-search-index.mjs";
const near=(x,y,tol=1e-6)=>assert.ok(Math.abs(x-y)<tol, x+" vs "+y);

test("Chambers: similar widths do not imply similar plans",()=>{
  near(widthGapMM,11.303);
  near(aspect("king"),2.000315);
  near(aspect("queen"),1.100170);
  near(aspect("casing"),1.000143);
  assert.ok(compare("queen") < -44);
});
test("A two-rank coincidence fails on the full sets and depends on the survey",()=>{
  const a=groups(),b=groups(true);
  near(a.picked,.016830);
  near(b.picked,.993271);
  near(a.main[2],45.800988);
  near(a.small[2],93.434343);
  near(b.small[2],94.444444);
  for(const g of [a,b]){
    assert.equal(g.gap[0],0);
    assert.ok(g.gap[2]>47 && g.gap[1]>5);
  }
});
test("Coffer spans, centre bounds and independently sourced vat dimensions",()=>{
  assert.deepEqual(plans.field,[29102,22616]);
  near(aspect("field"),1.286788);
  near(compare("outer"),16.371277);
  near(compare("inner"),45.557076);
  near(compare("vat"),-.958999);
  near(compare("block"),-29.065229);
  assert.ok(compare("rim")<0 && compare("floor")>0);
});
test("Correlations retain signs and all three windows matter",()=>{
  assert.deepEqual(data.dahshur.r[3],[.28,.30,-.15]);
  assert.deepEqual(terrain(),{scores:[.60,.81,.94,.30,.95],domain:4});
  assert.deepEqual(terrain(2),{scores:[.6,.74,.63,.15,.1],domain:5});
  assert.equal(terrain(0).domain,4);
  assert.equal(terrain(1).domain,2);
});
test("Each test has a static figure, a permanent link and a search entry in both languages",()=>{
  for(const lang of ["de","en"]){
    const html=renderArchaeology(lang,()=>"/","/Vera/");
    assert.ok(html.indexOf('id="fraktale"')<html.indexOf('id="sternhimmel"'));
    const chapter=html.split('id="fraktale"')[1].split("</section>")[0];
    assert.equal((chapter.match(/<article /g)||[]).length,5);
    assert.equal((chapter.match(/<figcaption>/g)||[]).length,5);
    assert.ok(chapter.includes('/Vera/research/giza-scales.v1.json'));
    assert.ok(chapter.includes(lang==="de"?"47,63":"47.63"));
    for(const url of Object.values(data.sources))assert.ok(chapter.includes(url));
    assert.doesNotMatch(JSON.stringify(buildSiteSearchIndex(lang)),/archaeologie\/#fraktale"/);
  }
});
